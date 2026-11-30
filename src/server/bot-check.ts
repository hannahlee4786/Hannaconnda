import { checkBotId } from "botid/server";
export function validHumanVerdict(value: unknown): boolean {
  return (
    !!value &&
    typeof value === "object" &&
    "isHuman" in value &&
    "isBot" in value &&
    value.isHuman === true &&
    value.isBot === false
  );
}
export async function humanBrowser(): Promise<boolean> {
  try {
    const result = await checkBotId({
      developmentOptions: { isDevelopment: false },
      advancedOptions: { checkLevel: "basic" },
    });
    return validHumanVerdict(result);
  } catch {
    return false;
  }
}
