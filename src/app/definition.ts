import { Html } from 'effect/ui/html'

import { AppMessage } from './message'
import { AppModel, AppProps } from './model'

/** The root component's Schemas. update.ts and view.ts are typed against it; app.ts finishes it. */
export const AppDef = Html.component({
  name: 'App',
  props: AppProps,
  model: AppModel,
  message: AppMessage,
})

/** The view helper every view function takes first. */
export type H = Html.H<AppMessage>
