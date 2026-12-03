// Minimal JSX runtime shim for standalone IDE / CI typechecking.
export namespace JSX {
  export type Element = unknown
  export interface IntrinsicElements {
    [elemName: string]: Record<string, unknown>
  }
}

export function jsx(type: unknown, props: Record<string, unknown>, key?: string | number): JSX.Element
export function jsxs(type: unknown, props: Record<string, unknown>, key?: string | number): JSX.Element
export const Fragment: unique symbol
