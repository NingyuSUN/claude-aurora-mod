// Pure state machine for the Pokémon Aurora reactive theme signal.
//
//   working / tool ──turnEnded / questionOpened────────────▶ waiting(burst)
//   working / tool ──askRaised──▶ asking ──askUnanswered───▶ waiting(burst)
//   working ──toolStarted──▶ tool ──toolRan────────────────▶ working
//   working / tool ──toolFailed / turnAborted──────────────▶ error(burst)
//   asking / waiting / error / tool ──turnStarted / questionAnswered / toolRan──▶ working

import type { Signal } from '../types'

export type SignalEvent =
  | { type: 'turnStarted' }
  | { type: 'turnEnded'; seed: number }
  | { type: 'turnAborted'; seed: number }
  | { type: 'questionOpened'; seed: number }
  | { type: 'questionAnswered' }
  | { type: 'askRaised'; askId: string }
  | { type: 'askUnanswered'; askId: string; seed: number }
  | { type: 'toolStarted'; tool: string }
  | { type: 'toolRan' }
  | { type: 'toolFailed'; seed: number }
  | { type: 'preview'; mode: 'working' | 'tool' | 'waiting' | 'error'; seed: number }

const WORKING: Signal = { mode: 'working' }

export const INITIAL: Signal = WORKING

function light(state: Signal, seed: number): Signal {
  return state.mode === 'waiting' ? state : { mode: 'waiting', burst: seed }
}

export function transition(state: Signal, event: SignalEvent): Signal {
  switch (event.type) {
    case 'turnStarted':
    case 'questionAnswered':
    case 'toolRan':
      return state.mode === 'working' ? state : WORKING
    case 'toolStarted':
      if (state.mode === 'tool' && state.tool === event.tool) return state
      return { mode: 'tool', tool: event.tool }
    case 'toolFailed':
    case 'turnAborted':
      return { mode: 'error', burst: event.seed }
    case 'turnEnded':
    case 'questionOpened':
      return light(state, event.seed)
    case 'askRaised':
      return state.mode === 'working' || state.mode === 'tool'
        ? { mode: 'asking', askId: event.askId }
        : state
    case 'askUnanswered':
      return state.mode === 'asking' && state.askId === event.askId ? light(state, event.seed) : state
    case 'preview':
      if (event.mode === 'working') return WORKING
      if (event.mode === 'tool') return { mode: 'tool', tool: 'Preview' }
      if (event.mode === 'error') return { mode: 'error', burst: event.seed }
      return { mode: 'waiting', burst: event.seed }
  }
}
