import { Option, Record, Schema } from 'effect'

import {
  Camera,
  GridToggles,
  LatLon,
  MapStyle,
  RangeRings,
  Viewport,
} from '../core/domain'
import { GarsPrecision } from '../core/systems/gars'
import { MgrsPrecision } from '../core/systems/mgrs'
import { ProfileId } from '../core/systems/profiles'
import { TileZoom } from '../core/systems/tile'
import * as CameraRequest from './cameraRequest'

/**
 * The properties of `<coordkit-map>`, declared once. The element's TypeScript type and the
 * Effect UI binding (`Html.customElement` in view.ts) are both derived from this record.
 */
export const mapPropertyFields = {
  profile: ProfileId,
  basemap: MapStyle.Basemap,
  projection: MapStyle.Projection,
  gridToggles: GridToggles.GridToggles,
  isGridLabelsVisible: Schema.Boolean,
  cue: Schema.Option(LatLon.LatLon),
  /** The far end of the range line. */
  cursor: Schema.Option(LatLon.LatLon),
  /** Touch screens cannot hover, so there the cursor is the centre of the map. */
  pointer: Viewport.Pointer,
  isRangeLineVisible: Schema.Boolean,
  mgrsPrecision: MgrsPrecision,
  garsPrecision: GarsPrecision,
  tileZoom: TileZoom,
  isRangeRingsVisible: Schema.Boolean,
  ringSpacing: RangeRings.RingSpacing,
  ringUnit: RangeRings.RingUnit,
  camera: Schema.Option(Camera.Camera),
  cameraRequest: Schema.Option(CameraRequest.CameraRequest),
}

export const MapProperties = Schema.Struct(mapPropertyFields)
export type MapProperties = typeof MapProperties.Type

export const mapPropertyNames = Record.keys(mapPropertyFields)

/** The CustomEvents `<coordkit-map>` dispatches, with the detail each carries. */
export const mapEventFields = {
  'map-ready': Schema.Struct({}),
  'map-failed': Schema.Struct({ reason: Schema.String }),
  'map-moved': Camera.Camera,
  'cursor-moved': LatLon.LatLon,
  'cursor-left': Schema.Struct({}),
  'map-clicked': LatLon.LatLon,
}

/**
 * What the element shows before the view first sets its properties. The view sets every
 * property on the first render, so these only matter for a bare element, as in tests.
 */
export const initialMapProperties: MapProperties = {
  profile: 'Land',
  basemap: 'Satellite',
  projection: 'Mercator',
  gridToggles: {},
  isGridLabelsVisible: true,
  cue: Option.none(),
  cursor: Option.none(),
  pointer: 'Hover',
  isRangeLineVisible: true,
  mgrsPrecision: 0,
  garsPrecision: 30,
  tileZoom: 12,
  isRangeRingsVisible: true,
  ringSpacing: 'Auto',
  ringUnit: 'NauticalMiles',
  camera: Option.none(),
  cameraRequest: Option.none(),
}
