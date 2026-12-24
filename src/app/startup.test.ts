import { Effect, Option } from 'effect'
import { KeyValueStore } from 'effect/persistence'
import { describe, expect, test } from 'vitest'

import { STORAGE_KEY, type Values, defaultValues } from '../settings/values'
import { london, wideProps } from '../test/fixture'
import { MapState, initialModel } from './model'
import { readProps } from './startup'

describe('the first Model', () => {
  test('starts loading the map with the default settings and no cue', () => {
    const model = initialModel(wideProps)
    expect(model.mapState).toEqual(MapState.Loading())
    expect(model.settings).toEqual(defaultValues)
    expect(model.maybeCue).toEqual(Option.none())
  })

  test('reads the cue from the link in any accepted format', () => {
    const model = initialModel({
      ...wideProps,
      maybeCueQuery: Option.some('30UXC9935'),
    })
    expect(Option.isSome(model.maybeCue)).toBe(true)
  })

  test('ignores a cue it cannot read', () => {
    const model = initialModel({
      ...wideProps,
      maybeCueQuery: Option.some('nowhere'),
    })
    expect(model.maybeCue).toEqual(Option.none())
  })

  test('uses the saved settings and the camera from the link', () => {
    const camera = { center: london, zoom: 3, bearing: 0, pitch: 0 }
    const saved: Values = { ...defaultValues, basemap: 'Light' }
    const model = initialModel({
      ...wideProps,
      maybeSavedSettings: Option.some(saved),
      maybeCamera: Option.some(camera),
    })
    expect(model.settings.basemap).toBe('Light')
    expect(model.maybeCamera).toEqual(Option.some(camera))
  })
})

describe('reading the browser', () => {
  const readWithSaved = (maybeJson: Option.Option<string>) =>
    Effect.runPromise(
      Effect.gen(function* () {
        // @effect-diagnostics-next-line unstableApiUsage:off
        const store = yield* KeyValueStore.KeyValueStore
        if (Option.isSome(maybeJson)) {
          yield* store.set(STORAGE_KEY, maybeJson.value)
        }
        return yield* readProps
        // @effect-diagnostics-next-line unstableApiUsage:off
      }).pipe(Effect.provide(KeyValueStore.layerMemory)),
    )

  test('loads the settings of an earlier visit', async () => {
    const saved = { ...defaultValues, basemap: 'Dark' }
    const props = await readWithSaved(Option.some(JSON.stringify(saved)))
    expect(props.maybeSavedSettings).toEqual(Option.some(saved))
  })

  test('starts with no saved settings on a first visit, or when they are damaged', async () => {
    const first = await readWithSaved(Option.none())
    const damaged = await readWithSaved(Option.some('{"basemap":'))
    expect(first.maybeSavedSettings).toEqual(Option.none())
    expect(damaged.maybeSavedSettings).toEqual(Option.none())
  })
})
