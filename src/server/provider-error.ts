export class ProviderRateLimitError extends Error {
  readonly retryAfterMs: number;
  constructor(retryAfterMs = 60000) {
    super("rate_limited");
    this.retryAfterMs = Math.max(1000, Math.min(86400000, retryAfterMs));
  }
}
export class ProviderRequestError extends Error {
  readonly httpStatus: number;
  readonly providerCode: string | null;
  constructor(httpStatus: number, providerCode: string | null = null) {
    super("provider_error");
    this.httpStatus = httpStatus;
    this.providerCode =
      providerCode && /^[a-zA-Z0-9_-]{1,80}$/.test(providerCode)
        ? providerCode
        : null;
  }
}

export class ProviderSchemaError extends Error {
  constructor() {
    super("bad_schema");
  }
}
