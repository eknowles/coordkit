import { Effect, Layer } from 'effect'
import { Component } from 'effect/ui'
import { HtmlPlay, TestMediaQueries } from 'effect/ui/html/testing'
import { TestHost } from 'effect/ui/testing'

import { AppNoDeps } from '@/app'
import { GetCurrentPosition, ReplaceUrl, SaveSettings } from '@/command'
import { AppMessage } from '@/message'
import type { AppModel, AppProps } from '@/model'

import { CopyCellMessage, CopyText } from '../components/copyCell'
import { Viewport } from '../core/domain'
import type { Values } from '../settings/values'
import { newYork } from './fixture'

type Url = Pick<AppModel, 'maybeCue' | 'maybeCamera'>

export type Options = Readonly<{
  position?: Effect.Effect<AppMessage>
  copyResult?: typeof CopyCellMessage.Type
}>

/**
 * The whole app on a test page, its cells and controls included, with fakes for the browser.
 * `urls`, `saved` and `copied` list what the app asked the browser to do, oldest first.
 */
export const startApp = (props: AppProps, options: Options = {}) =>
  Effect.gen(function* () {
    const urls: Array<Url> = []
    const saved: Array<Values> = []
    const copied: Array<string> = []

    const fakes = Layer.mergeAll(
      ReplaceUrl.toLayer(url => Effect.sync(() => urls.push(url))),
      SaveSettings.toLayer(({ values }) =>
        Effect.sync(() => saved.push(values)),
      ),
      CopyText.toLayer(({ text }) =>
        Effect.sync(() => {
          copied.push(text)
          return options.copyResult ?? CopyCellMessage.SucceededCopyText()
        }),
      ),
      GetCurrentPosition.toLayer(
        () =>
          options.position ??
          Effect.succeed(
            AppMessage.SucceededGetCurrentPosition({ point: newYork }),
          ),
      ),
    )

    yield* TestMediaQueries.set(
      Viewport.COMPACT_QUERY,
      props.layout === 'Compact',
    )
    yield* TestMediaQueries.set(Viewport.HOVER_QUERY, props.pointer === 'Hover')
    const play = yield* HtmlPlay.make(
      AppNoDeps.pipe(Component.provide(fakes)),
      props,
    )
    return { play, urls, saved, copied }
  })

/** The test page and its media queries, for `Effect.provide`. */
export const testPage = Layer.merge(TestHost.layer(), TestMediaQueries.layer)
