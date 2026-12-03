// Minimal GPU shader DSL shim for standalone IDE / CI typechecking.
declare module 'claude-code/shader' {
  export type vec2 = any
  export type vec3 = any
  export type vec4 = any

  export function vec2(...args: any[]): vec2
  export function vec3(...args: any[]): vec3
  export function vec4(...args: any[]): vec4

  export interface Buffer {
    at(pos: vec2): vec4
  }

  export interface Table {
    at(index: number): number
  }

  export interface BufferPixel {
    readonly cell: vec2
    readonly point: vec2
    readonly px: number
  }

  export interface PicturePixel {
    readonly point: vec2
    readonly px: number
  }

  export interface Pointer {
    readonly at: vec2
    readonly down: number
    readonly age: number
    readonly gone: number
  }

  export const time: number
  export const dt: number
  export const first: boolean
  export const size: { readonly x: number; readonly y: number }
  export const pointers: readonly Pointer[]
  export const scene: { sample(uv: vec2): vec4 }

  export function abs(x: any): any
  export function clamp(x: any, lo: any, hi: any): any
  export function cos(x: any): any
  export function dot(a: any, b: any): number
  export function exp(x: any): any
  export function floor(x: any): any
  export function length(v: any): number
  export function max(a: any, b: any): any
  export function min(a: any, b: any): any
  export function mix(a: any, b: any, t: any): any
  export function mod(a: any, b: any): any
  export function sin(x: any): any
  export function smoothstep(edge0: any, edge1: any, x: any): any
  export function step(edge: any, x: any): any
  export function table(values: readonly number[]): Table

  export function buffer(
    opts: { size: readonly [number, number]; float?: number; filter?: 'nearest' | 'linear' },
    fn: (p: BufferPixel) => vec4,
  ): Buffer

  export function picture(fn: (p: PicturePixel) => vec4): unknown
  export function shader(spec: { fps?: number; passes: readonly unknown[] }): unknown
}
