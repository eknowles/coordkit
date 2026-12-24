/** The range and bearing from one position to another, as each profile reads them. */
import { Option } from 'effect'

import type { RangeRings } from '../domain'
import type { LatLon } from '../geo/ellipsoid'
import { METRES_PER_NAUTICAL_MILE, inverse } from '../geo/geodesic'
import type { Reading } from './types'
import { gridConvergence } from './utm/utm'

/** Grid north in NATO mils (6400 to a circle) with degrees beside it, or true north in degrees. */
export type BearingStyle = 'GridMils' | 'TrueDegrees'

const MILS_PER_CIRCLE = 6400
const DEGREES_PER_CIRCLE = 360
/** Closer than this the range reads as zero, and a bearing would be noise. */
const MIN_BEARING_METRES = 0.5

const COMPASS_POINTS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'] as const

const wrapDegrees = (degrees: number): number =>
  ((degrees % DEGREES_PER_CIRCLE) + DEGREES_PER_CIRCLE) % DEGREES_PER_CIRCLE

/** Three whole digits and one decimal. Rounding up to a full circle reads as 000.0°. */
export const degreesText = (degrees: number): string => {
  const tenths = Math.round(wrapDegrees(degrees) * 10) % 3600
  return `${(tenths / 10).toFixed(1).padStart(5, '0')}°`
}

/** Four digits, as mils are always given. */
export const milsText = (degrees: number): string => {
  const mils =
    Math.round((wrapDegrees(degrees) * MILS_PER_CIRCLE) / DEGREES_PER_CIRCLE) %
    MILS_PER_CIRCLE
  return `${String(mils).padStart(4, '0')} mil`
}

export const compassPoint = (degrees: number): string =>
  COMPASS_POINTS[Math.round(wrapDegrees(degrees) / 45) % COMPASS_POINTS.length]!

const kilometresText = (metres: number): string => {
  if (metres < 999.5) return `${Math.round(metres)} m`
  const kilometres = metres / 1000
  return `${kilometres.toFixed(kilometres < 100 ? 2 : 1)} km`
}

const nauticalMilesText = (metres: number): string => {
  const miles = metres / METRES_PER_NAUTICAL_MILE
  if (miles < 1) return `${miles.toFixed(3)} NM`
  return `${miles.toFixed(miles < 100 ? 2 : 1)} NM`
}

export const distanceText = (
  metres: number,
  unit: RangeRings.RingUnit,
): string =>
  unit === 'Kilometres' ? kilometresText(metres) : nauticalMilesText(metres)

/**
 * The range and bearing from `from` to `to`. The back bearing is what someone at `to` reads
 * looking back, so a grid back bearing uses the grid at `to`. None when the points are almost
 * opposite each other on the globe, where no one bearing is right.
 */
export const rangeBearing = (
  from: LatLon,
  to: LatLon,
  unit: RangeRings.RingUnit,
  style: BearingStyle,
): Option.Option<Reading> =>
  Option.map(
    Option.fromNullishOr(inverse(from, to)),
    ({ distance, bearing, backBearing }) => {
      const range = distanceText(distance, unit)
      if (distance < MIN_BEARING_METRES) {
        return { lines: [range, 'At the cue'], copyText: range }
      }
      const compass = compassPoint(bearing)
      if (style === 'TrueDegrees') {
        const forward = `${degreesText(bearing)} T`
        return {
          lines: [
            `${range} · ${forward}`,
            `${compass} · back ${degreesText(backBearing)} T`,
          ],
          copyText: `${range}, ${forward}`,
        }
      }
      const grid = bearing - gridConvergence(from)
      const gridBack = backBearing - gridConvergence(to)
      return {
        lines: [
          `${range} · ${milsText(grid)} G`,
          `${degreesText(grid)} G · ${compass} · back ${milsText(gridBack)}`,
        ],
        copyText: `${range}, ${milsText(grid)} G (${degreesText(grid)} G)`,
      }
    },
  )
