export function assertNonNull<T>(
  arg: T | null | undefined
): asserts arg is T {
  if (arg == null) {
    throw new Error("Found nothing when calling assertSome");
  }
}
