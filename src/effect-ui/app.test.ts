// @effect-diagnostics experimentalApiUsage:off
import { Effect, Option } from 'effect'
import { Component } from 'effect/ui'
import { HtmlLocator, HtmlPlay, HtmlScene } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'
import { describe, expect, test } from 'vitest'

import { london, londonCamera } from '../test/fixture'
import { App, CoordkitMap, ReplaceUrl } from './app'

const map = Locator.tag('coordkit-map')
const props = { maybeCue: Option.none(), maybeCamera: Option.none() }

describe('Effect UI app', () => {
  test('a click on the map sets the cue and the URL', () =>
    Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* HtmlScene.make(App, props)
          scene
            .fireElement(CoordkitMap, map, 'map-clicked', london)
            .expectExact(
              ReplaceUrl.make({
                maybeCue: Option.some(london),
                maybeCamera: Option.none(),
              }),
            )
            .resolve(ReplaceUrl, Component.noop)
          expect(scene.get(map).props?.cue).toEqual(Option.some(london))
        }),
      ),
    ))

  test('a move of the map comes back to it as the same camera object', () =>
    Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* HtmlScene.make(App, props)
          scene
            .fireElement(CoordkitMap, map, 'map-moved', londonCamera)
            .resolve(ReplaceUrl, Component.noop)
          expect(scene.get(map).props?.camera).toEqual(
            Option.some(londonCamera),
          )
        }),
      ),
    ))

  // NOTE: a Scene draws one component and leaves its children out; a Play mounts the whole tree.
  test('the readout shows a cell for the cue', () =>
    Effect.runPromise(
      Effect.scoped(
        Effect.gen(function* () {
          const play = yield* HtmlPlay.make(App, {
            ...props,
            maybeCue: Option.some(london),
          })
          yield* play
            .expect(HtmlLocator.role('button', { name: /^Cue MGRS: 30U XC/ }))
            .toExist()
        }),
      ).pipe(Effect.provide(TestHost.layer())),
    ))
})
