import { Option } from 'effect'
import { describe, expect, test } from 'vitest'

import { destination } from '../geo/geodesic'
import {
  compassPoint,
  degreesText,
  distanceText,
  milsText,
  rangeBearing,
} from './rangeBearing'
import { gridConvergence, toUps, toUtm } from './utm/utm'

/** Grid convergence measured from the projection itself: step due north and see how the grid leans. */
const measuredConvergence = (lat: number, lon: number): number => {
  const step = 1e-5
  const isUtm = lat >= -80 && lat <= 84
  const { zone } = isUtm ? toUtm({ lat, lon }) : { zone: 0 }
  const project = (atLat: number) =>
    isUtm ? toUtm({ lat: atLat, lon }, zone) : toUps({ lat: atLat, lon })
  const south = project(lat - step)
  const north = project(lat + step)
  const gridBearing = Math.atan2(
    north.easting - south.easting,
    north.northing - south.northing,
  )
  return (-gridBearing * 180) / Math.PI
}

describe('gridConvergence', () => {
  test.each([
    [51.5, -0.1],
    [51.5, 0.1],
    [-33.9, 151.2],
    [60, 3.5],
    [78, 20.5],
    [10, 179.9],
    [86, 40],
    [-85, 120],
  ])('agrees with the projection at %d, %d', (lat, lon) => {
    expect(gridConvergence({ lat, lon })).toBeCloseTo(
      measuredConvergence(lat, lon),
      3,
    )
  })
})

describe('text', () => {
  test('a bearing that rounds up to a full circle reads as north', () => {
    expect(degreesText(359.96)).toBe('000.0°')
    expect(milsText(359.99)).toBe('0000 mil')
    expect(compassPoint(350)).toBe('N')
  })

  test('pads degrees and mils, and takes negative angles', () => {
    expect(degreesText(47.12)).toBe('047.1°')
    expect(milsText(45)).toBe('0800 mil')
    expect(degreesText(-1.5)).toBe('358.5°')
    expect(compassPoint(225)).toBe('SW')
  })

  test('gives metres below a kilometre, and fewer decimals far away', () => {
    expect(distanceText(432.4, 'Kilometres')).toBe('432 m')
    expect(distanceText(999.7, 'Kilometres')).toBe('1.00 km')
    expect(distanceText(4320, 'Kilometres')).toBe('4.32 km')
    expect(distanceText(5_585_234, 'Kilometres')).toBe('5585.2 km')
    expect(distanceText(926, 'NauticalMiles')).toBe('0.500 NM')
    expect(distanceText(18_520, 'NauticalMiles')).toBe('10.00 NM')
    expect(distanceText(1_852_000, 'NauticalMiles')).toBe('1000.0 NM')
  })
})

describe('rangeBearing', () => {
  const cue = { lat: 51.5, lon: 0 }
  const target = destination(cue, 45, 4320)

  test('gives true bearings in degrees, with the way back', () => {
    const reading = Option.getOrThrow(
      rangeBearing(cue, target, 'NauticalMiles', 'TrueDegrees'),
    )
    expect(reading).toEqual({
      lines: ['2.33 NM · 045.0° T', 'NE · back 225.0° T'],
      copyText: '2.33 NM, 045.0° T',
    })
  })

  test('gives grid bearings in mils, corrected for convergence', () => {
    // 0° E is 3° west of its central meridian, so grid north is 2.35° west of true north.
    const reading = Option.getOrThrow(
      rangeBearing(cue, target, 'Kilometres', 'GridMils'),
    )
    expect(reading).toEqual({
      lines: ['4.32 km · 0842 mil G', '047.3° G · NE · back 4042 mil'],
      copyText: '4.32 km, 0842 mil G (047.3° G)',
    })
  })

  test('gives no bearing at the cue itself', () => {
    const reading = Option.getOrThrow(
      rangeBearing(cue, cue, 'Kilometres', 'GridMils'),
    )
    expect(reading).toEqual({ lines: ['0 m', 'At the cue'], copyText: '0 m' })
  })

  test('has no reading for the opposite side of the globe', () => {
    expect(
      rangeBearing(
        { lat: 0, lon: 0 },
        { lat: 0, lon: 180 },
        'Kilometres',
        'TrueDegrees',
      ),
    ).toEqual(Option.none())
  })
})
