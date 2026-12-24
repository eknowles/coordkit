import { Option } from 'effect'

import { type AppModel, type AppProps, CursorState, MapState } from '@/model'

import type { Camera } from '../core/domain'
import { initialGoTo } from '../goTo/model'
import { defaultValues } from '../settings/values'

export const london = { lat: 51.5073509, lon: -0.1277583 }
export const newYork = { lat: 40.7128, lon: -74.006 }

export const londonCamera: Camera.Camera = {
  center: { lat: 51.5, lon: 0 },
  zoom: 8,
  bearing: 0,
  pitch: 0,
}

/** A wide screen with a mouse, the map loaded over London, the default settings and no cue. */
export const readyModel: AppModel = {
  mapState: MapState.Ready(),
  maybeCamera: Option.some(londonCamera),
  maybeCameraRequest: Option.none(),
  cursor: CursorState.Idle(),
  maybeCue: Option.none(),
  settings: defaultValues,
  goTo: initialGoTo,
  layout: 'Wide',
  pointer: 'Hover',
}

/** A first visit on a wide screen with a mouse. */
export const wideProps: AppProps = {
  maybeSavedSettings: Option.none(),
  maybeCueQuery: Option.none(),
  maybeCamera: Option.some(londonCamera),
  layout: 'Wide',
  pointer: 'Hover',
}
