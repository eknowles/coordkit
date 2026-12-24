import { Effect, Option, Schema } from 'effect'
import { KeyValueStore } from 'effect/persistence'

import { Viewport } from '../core/domain'
import { STORAGE_KEY, ValuesJsonString } from '../settings/values'
import { readCamera, readCueQuery } from './url'

/** Saved settings that are missing, unreadable or an older shape fall back to the defaults. */
const loadSettings = Effect.gen(function* () {
  // NOTE: KeyValueStore is marked unstable in Effect 4.
  // @effect-diagnostics-next-line unstableApiUsage:off
  const store = yield* KeyValueStore.KeyValueStore
  const json = yield* Effect.fromOption(
    Option.fromNullishOr(yield* store.get(STORAGE_KEY)),
  )
  return yield* Schema.decodeEffect(ValuesJsonString)(json)
}).pipe(Effect.option)

const matches = (query: string) =>
  Effect.sync(() => window.matchMedia(query).matches)

const href = Effect.sync(() => window.location.href)

/** Everything the app reads from the browser before it starts. */
export const readProps = Effect.all({
  maybeSavedSettings: loadSettings,
  maybeCueQuery: Effect.map(href, readCueQuery),
  maybeCamera: Effect.map(href, readCamera),
  layout: Effect.map(matches(Viewport.COMPACT_QUERY), Viewport.toLayout),
  pointer: Effect.map(matches(Viewport.HOVER_QUERY), Viewport.toPointer),
})
