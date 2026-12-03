import type { CommandContext } from "gunshi"

/** Rejects an explicit empty path so it cannot be mistaken for an omitted option. */
export function requireNonEmptyPath(value: string): string {
  if (value === "") {
    throw new Error("Expected a non-empty path.")
  }
  return value
}

/** Rejects the arguments after `--`, which no command takes. */
export function rejectRestArguments({
  rest,
  validationError,
}: CommandContext): void {
  // Leave the argument errors to Gunshi, which reports them after this hook.
  if (validationError) {
    return
  }

  // `strictPositionals` leaves the arguments after `--` in `rest`.
  const [extraArgument] = rest
  if (extraArgument !== undefined) {
    throw new Error(`Unexpected argument ${JSON.stringify(extraArgument)}.`)
  }
}
