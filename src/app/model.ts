import { Option, Schema } from 'effect'
import { UiSchema } from 'effect/ui'

import { Camera, LatLon, Viewport } from '../core/domain'
import { parseCoordinate } from '../core/systems/registry'
import { GoToModel, initialGoTo } from '../goTo/model'
import * as CameraRequest from '../map/cameraRequest'
import { Values, defaultValues } from '../settings/values'

/** Whether MapLibre is running. It fails without WebGL, or when the first style cannot load. */
export const MapState = UiSchema.TaggedEnum({
  Loading: {},
  Ready: {},
  Failed: { reason: Schema.String },
})
export type MapState = typeof MapState.Type

/** OffMap keeps the last point, so the readout can show it greyed out after the cursor leaves. */
export const CursorState = UiSchema.TaggedEnum({
  Idle: {},
  OnMap: { point: LatLon.LatLon },
  OffMap: { point: LatLon.LatLon },
})
export type CursorState = typeof CursorState.Type

/** What the browser knows before the app starts (startup.ts). Read once, by `initialModel`. */
export const AppProps = Schema.Struct({
  maybeSavedSettings: Schema.Option(Values),
  maybeCueQuery: Schema.Option(Schema.String),
  maybeCamera: Schema.Option(Camera.Camera),
  layout: Viewport.Layout,
  pointer: Viewport.Pointer,
})
export type AppProps = typeof AppProps.Type

export const AppModel = Schema.Struct({
  mapState: MapState,
  /** Where the map looks. The map reports each move, and time travel paints a map that looks here. */
  maybeCamera: Schema.Option(Camera.Camera),
  /** The last animated move asked of the map: search and "Find my location" fly to the result. */
  maybeCameraRequest: Schema.Option(CameraRequest.CameraRequest),
  cursor: CursorState,
  maybeCue: Schema.Option(LatLon.LatLon),
  settings: Values,
  goTo: GoToModel,
  layout: Viewport.Layout,
  pointer: Viewport.Pointer,
})
export type AppModel = typeof AppModel.Type

/** Where the cursor is, while it is on the map. */
export const cursorOnMap = ({
  cursor,
}: Pick<AppModel, 'cursor'>): Option.Option<LatLon.LatLon> =>
  cursor._tag === 'OnMap' ? Option.some(cursor.point) : Option.none()

/** A cue in the link (`?p=`) takes any format the search box accepts. */
const cueFromQuery = (
  maybeQuery: Option.Option<string>,
): Option.Option<LatLon.LatLon> =>
  Option.map(Option.flatMap(maybeQuery, parseCoordinate), ({ point }) =>
    LatLon.clampToWorld(point),
  )

export const initialModel = (props: AppProps): AppModel => ({
  mapState: MapState.Loading(),
  maybeCamera: props.maybeCamera,
  maybeCameraRequest: Option.none(),
  cursor: CursorState.Idle(),
  maybeCue: cueFromQuery(props.maybeCueQuery),
  settings: Option.getOrElse(props.maybeSavedSettings, () => defaultValues),
  goTo: initialGoTo,
  layout: props.layout,
  pointer: props.pointer,
})
