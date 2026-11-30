import { ResultSchema, type DirectorResult } from "../director/contracts.ts";
export type RedisConfig = { url: string; token: string; namespace: string };
export type Visitor = { session: string; ip: string };
export async function redisCommand(
  config: RedisConfig,
  command: (string | number)[],
  transport: typeof fetch = fetch,
): Promise<unknown> {
  const response = await transport(config.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(command),
    cache: "no-store",
    signal: AbortSignal.timeout(4000),
  });
  if (!response.ok) {
    await response.body?.cancel();
    throw Error("shared_store_unavailable");
  }
  const reader = response.body?.getReader();
  if (!reader) throw Error("shared_store_unavailable");
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 64000) {
      await reader.cancel();
      throw Error("shared_store_unavailable");
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.length;
  }
  const result = JSON.parse(new TextDecoder().decode(bytes));
  if (result.error) throw Error("shared_store_unavailable");
  return result.result;
}
const base = (c: RedisConfig) => `cl:{${c.namespace}}`;
// One Lua execution performs every admission check and reservation atomically.
// Counts never refund failed or interrupted calls. Request IDs are scoped to signed sessions.
export const RESERVE_SCRIPT = `
local nowParts=redis.call('TIME')
local now=tonumber(nowParts[1])*1000+math.floor(tonumber(nowParts[2])/1000)
local prior=redis.call('GET',KEYS[2])
if prior then
  local entry=cjson.decode(prior)
  if entry.hash~=ARGV[1] then return {'denied'} end
  if entry.result then return {'cached',entry.result} end
  return {'denied'}
end
local total=tonumber(redis.call('HGET',KEYS[1],'total') or '0')
local blocked=tonumber(redis.call('HGET',KEYS[1],'blockedUntil') or '0')
if blocked>now or total>=tonumber(ARGV[2]) then return {'denied'} end
for i=3,5 do redis.call('ZREMRANGEBYSCORE',KEYS[i],'-inf',now-86400000) end
redis.call('ZREMRANGEBYSCORE',KEYS[6],'-inf',now-60000)
if redis.call('ZCARD',KEYS[3])*4+4>tonumber(ARGV[3]) or
   redis.call('ZCARD',KEYS[4])>=tonumber(ARGV[4]) or
   redis.call('ZCARD',KEYS[5])>=tonumber(ARGV[5]) or
   redis.call('ZCARD',KEYS[6])>=2 then return {'denied'} end
redis.call('HINCRBY',KEYS[1],'total',1)
redis.call('SET',KEYS[2],cjson.encode({hash=ARGV[1]}),'EX',172800)
for i=3,6 do redis.call('ZADD',KEYS[i],now,ARGV[6]);redis.call('EXPIRE',KEYS[i],172800) end
return {'reserved'}
`;
export async function reserveShared(
  config: RedisConfig,
  id: string,
  hash: string,
  visitor: Visitor,
  limits: { total: number; dailyCalls: number; session: number; ip: number },
  transport: typeof fetch = fetch,
): Promise<
  | { kind: "reserved" }
  | { kind: "denied" }
  | { kind: "cached"; result: DirectorResult }
> {
  if (
    !/^[a-f0-9]{64}$/.test(visitor.ip) ||
    !/^[a-f0-9]{64}$/.test(visitor.session)
  )
    throw Error("invalid_visitor");
  const prefix = base(config),
    member = `${visitor.session}:${id}`;
  const keys = [
    `${prefix}:global`,
    `${prefix}:request:${member}`,
    `${prefix}:day`,
    `${prefix}:session:${visitor.session}`,
    `${prefix}:ip:${visitor.ip}`,
    `${prefix}:minute`,
  ];
  const value = await redisCommand(
    config,
    [
      "EVAL",
      RESERVE_SCRIPT,
      keys.length,
      ...keys,
      hash,
      limits.total,
      limits.dailyCalls,
      limits.session,
      limits.ip,
      member,
    ],
    transport,
  );
  if (!Array.isArray(value)) throw Error("shared_store_unavailable");
  if (value[0] === "cached")
    return { kind: "cached", result: ResultSchema.parse(JSON.parse(value[1])) };
  if (value[0] === "reserved" || value[0] === "denied")
    return { kind: value[0] };
  throw Error("shared_store_unavailable");
}
const COMPLETE_SCRIPT = `
local prior=redis.call('GET',KEYS[2])
if not prior then return 0 end
local entry=cjson.decode(prior)
if entry.result then return 0 end
entry.result=ARGV[1]
redis.call('SET',KEYS[2],cjson.encode(entry),'EX',172800)
local retry=tonumber(ARGV[2])
if retry>0 then
 local t=redis.call('TIME');local untilTime=tonumber(t[1])*1000+math.floor(tonumber(t[2])/1000)+retry
 local priorUntil=tonumber(redis.call('HGET',KEYS[1],'blockedUntil') or '0')
 if untilTime>priorUntil then redis.call('HSET',KEYS[1],'blockedUntil',untilTime) end
end
return 1
`;
export async function completeShared(
  config: RedisConfig,
  id: string,
  result: DirectorResult,
  visitor: Visitor,
  transport: typeof fetch = fetch,
) {
  const valid = ResultSchema.parse(result),
    prefix = base(config);
  const retry = valid.trace.codes.includes("rate_limited")
    ? (valid.trace.retryAfterMs ?? 60000)
    : 0;
  const done = await redisCommand(
    config,
    [
      "EVAL",
      COMPLETE_SCRIPT,
      2,
      `${prefix}:global`,
      `${prefix}:request:${visitor.session}:${id}`,
      JSON.stringify(valid),
      retry,
    ],
    transport,
  );
  if (done !== 1) throw Error("shared_completion_unavailable");
}
export async function allowSessionMint(
  config: RedisConfig,
  ip: string,
  transport: typeof fetch = fetch,
): Promise<boolean> {
  if (!/^[a-f0-9]{64}$/.test(ip)) return false;
  const result = await redisCommand(
    config,
    [
      "EVAL",
      `local n=redis.call('INCR',KEYS[1]);if n==1 then redis.call('EXPIRE',KEYS[1],3600) end;return n`,
      1,
      `${base(config)}:mint:${ip}`,
    ],
    transport,
  );
  return typeof result === "number" && result <= 10;
}
