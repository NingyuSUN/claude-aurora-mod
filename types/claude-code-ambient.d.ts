// Fallback ambient declarations for standalone IDE / CI typechecking before Claude Desktop
// generates mods/aurora-studio/.claude-plugin/types/claude-code/index.d.ts.
declare module 'claude-code' {
  export interface PluginState {}

  export type ThemeSetArgs = Record<string, any>

  export interface AtomRef<T> {
    readonly plugin: string
    readonly key: string
    readonly initial: T
  }

  export function atom<P extends keyof PluginState, K extends keyof PluginState[P] & string>(
    ref: { readonly plugin: P; readonly key: K },
    initial: PluginState[P][K],
  ): AtomRef<PluginState[P][K]>

  export function read<T>(engine: any, ref: AtomRef<T>): Promise<T>
  export function update<T>(engine: any, ref: AtomRef<T>, updater: (prev: T) => T): Promise<T>

  export type HookRegistrar = {
    (event: string, handler: ($: any, event: any, next: any) => any): void
    (event: string, matcher: Record<string, unknown>, handler: ($: any, event: any, next: any) => any): void
  }

  export type Register = (on: HookRegistrar) => void
}
