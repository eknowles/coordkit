import { Array, Option } from 'effect'

import type { MapStyle, RangeRings } from '../core/domain'
import type { LatLon } from '../core/geo/ellipsoid'
import { destination, inverse } from '../core/geo/geodesic'
import type { Position } from '../core/geo/geometry'
import { type ProfileId, profiles } from '../core/systems/profiles'
import { rangeBearing } from '../core/systems/rangeBearing'
import { basemapTone } from './basemaps'
import { CUE_COLOR } from './cue'
import { LineRank, labelFeature, lineFeature } from './features'
import { unwrapAround } from './rings'

export type RangeLineInput = Readonly<{
  maybeCue: Option.Option<LatLon>
  maybeCursor: Option.Option<LatLon>
  isVisible: boolean
  unit: RangeRings.RingUnit
  basemap: MapStyle.Basemap
  profile: ProfileId
}>

export type RangeLineFeatures = GeoJSON.FeatureCollection<
  GeoJSON.LineString | GeoJSON.Point
>

const LINE_WIDTH = 2
const LABEL_SIZE = 13
const METRES_PER_SEGMENT = 50_000

/** The geodesic between two points, in enough segments to look curved on Web Mercator. */
export const geodesicPath = (from: LatLon, to: LatLon): Array<Position> => {
  const line = inverse(from, to)
  if (line === null) {
    return []
  }
  const segments = Math.max(1, Math.ceil(line.distance / METRES_PER_SEGMENT))
  return Array.makeBy(segments + 1, index => {
    const point = destination(
      from,
      line.bearing,
      (line.distance * index) / segments,
    )
    return [unwrapAround(from.lon, point.lon), point.lat]
  })
}

/** The line from the cue to the cursor, and its range and bearing beside the cursor. */
export const buildRangeLine = (input: RangeLineInput): RangeLineFeatures => {
  const { bearingStyle } = profiles[input.profile]
  const maybeFeatures = Option.gen(function* () {
    const cue = yield* Option.filter(input.maybeCue, () => input.isVisible)
    const cursor = yield* input.maybeCursor
    const reading = yield* rangeBearing(cue, cursor, input.unit, bearingStyle)
    const label = labelFeature(
      {
        position: [unwrapAround(cue.lon, cursor.lon), cursor.lat],
        text: reading.lines[0],
        size: LABEL_SIZE,
      },
      0,
      CUE_COLOR,
      basemapTone[input.basemap],
    )
    return [
      lineFeature(geodesicPath(cue, cursor), {
        layer: 'range-line',
        color: CUE_COLOR,
        width: LINE_WIDTH,
        rank: LineRank.RangeLine,
      }),
      // The label goes on the side of the cursor away from the line.
      {
        ...label,
        properties: { ...label.properties, isAbove: cursor.lat >= cue.lat },
      },
    ]
  })
  return {
    type: 'FeatureCollection',
    features: Option.getOrElse(maybeFeatures, () => []),
  }
}
