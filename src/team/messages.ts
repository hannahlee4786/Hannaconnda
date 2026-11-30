// Finite user-facing failures only. Never display raw provider errors or input.
export function teamFailureMessage(code: string): string {
  if (code === "budget" || code === "rate_limited")
    return "Live AI has reached its current allowance or rate limit. Try again later, or try practice with no AI. Your plan and points are unchanged.";
  if (code === "invalid_response" || code === "invalid_action")
    return "The AI returned a work plan the game couldn't validate. Nothing was submitted or scored. Try live again, or try practice with no AI.";
  if (code === "timeout" || code === "TimeoutError")
    return "The AI took too long to answer. Your plan is still saved and no points changed. Try live again, or try practice with no AI.";
  if (code === "unavailable")
    return "Live AI isn't available in this preview right now. You can still try practice with no AI; it uses a scripted example and the same task checks.";
  if (code === "stale_or_illegal" || code === "invalid_request")
    return "This assignment no longer matches the saved game. Close this window and reload before trying again. No points changed.";
  if (
    ["session_required", "verification_required", "origin_denied"].includes(
      code,
    )
  )
    return "The browser couldn't verify this live request. Reload the page and try again. Practice with no AI is still available.";
  return "The AI service couldn't finish this request. Your plan and points are safe. Try live again, or try practice with no AI.";
}
