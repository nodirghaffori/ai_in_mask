export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

declare module 'claude-code' {
  interface PluginState {
    'limits-band': {
      limits: Limit[]
      now: number
      // Окна, о которых уже предупредили: `${kind}@${resetsAt}`.
      warned: string[]
    }
  }
}
