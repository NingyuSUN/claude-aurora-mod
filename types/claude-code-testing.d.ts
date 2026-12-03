// Minimal testing shim for standalone IDE / CI typechecking.
declare module 'claude-code/testing' {
  export function test(
    name: string,
    fn: ($: any, on: import('claude-code').HookRegistrar) => void | Promise<void>,
  ): void
  export function expect(actual: unknown): {
    toBe(expected: unknown): void
    toEqual(expected: unknown): void
    toContain(expected: unknown): void
    toBeTruthy(): void
    toBeFalsy(): void
    toBeUndefined(): void
    toBeGreaterThan(expected: number): void
    not: {
      toBe(expected: unknown): void
      toEqual(expected: unknown): void
      toContain(expected: unknown): void
      toBeUndefined(): void
    }
  }
}
