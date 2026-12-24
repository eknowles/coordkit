import { Layer } from 'effect'
import { Component } from 'effect/ui'
import { HtmlSubscription } from 'effect/ui/html'

import { CopyText } from '../components/copyCell'
import { Viewport } from '../core/domain'
import { GetCurrentPosition, ReplaceUrl, SaveSettings } from './command'
import { AppDef } from './definition'
import { AppMessage } from './message'
import { initialModel } from './model'
import { update } from './update'
import { view } from './view'

/** The app without its Commands' implementations, so a test can provide its own. */
export const AppNoDeps = AppDef.make({
  init: ({ props }) => initialModel(props),
  update,
  view,
  subscriptions: () => [
    HtmlSubscription.onMediaQuery(Viewport.COMPACT_QUERY, isCompact =>
      AppMessage.UpdatedLayout({ layout: Viewport.toLayout(isCompact) }),
    ),
    HtmlSubscription.onMediaQuery(Viewport.HOVER_QUERY, canHover =>
      AppMessage.UpdatedPointer({ pointer: Viewport.toPointer(canHover) }),
    ),
  ],
})

/** The app as it runs in the browser. Only the key-value store is left for entry.ts. */
export const App = AppNoDeps.pipe(
  Component.provide(
    Layer.mergeAll(
      ReplaceUrl.layer,
      SaveSettings.layer,
      GetCurrentPosition.layer,
      CopyText.layer,
    ),
  ),
)
