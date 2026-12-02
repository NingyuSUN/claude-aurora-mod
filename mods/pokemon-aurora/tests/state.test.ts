import { expect, test } from 'claude-code/testing'

import { INITIAL, transition } from '../hooks/state.js'

test('a session starts working so the first prompt never flashes waiting', () => {
  expect(INITIAL).toEqual({ mode: 'working' })
})

test('a completed turn lights the waiting signal with a burst seed', () => {
  const working = transition(INITIAL, { type: 'turnStarted' })
  expect(working).toEqual({ mode: 'working' })
  expect(transition(working, { type: 'turnEnded', seed: 25 })).toEqual({ mode: 'waiting', burst: 25 })
})

test('lighting an already waiting signal preserves its burst seed', () => {
  const lit = { mode: 'waiting', burst: 25 } as const
  expect(transition(lit, { type: 'turnEnded', seed: 99 })).toBe(lit)
  expect(transition(lit, { type: 'questionOpened', seed: 99 })).toBe(lit)
})

test('an unanswered ask lights the signal only for the matching askId', () => {
  const asking = transition({ mode: 'working' }, { type: 'askRaised', askId: 'a1' })
  expect(asking).toEqual({ mode: 'asking', askId: 'a1' })
  expect(transition(asking, { type: 'askUnanswered', askId: 'old', seed: 7 })).toBe(asking)
  expect(transition(asking, { type: 'askUnanswered', askId: 'a1', seed: 7 })).toEqual({ mode: 'waiting', burst: 7 })
})

test('a tool running before the ask timer settles returns to working', () => {
  const asking = transition({ mode: 'working' }, { type: 'askRaised', askId: 'a1' })
  const ran = transition(asking, { type: 'toolRan' })
  expect(ran).toEqual({ mode: 'working' })
  expect(transition(ran, { type: 'askUnanswered', askId: 'a1', seed: 7 })).toBe(ran)
})
