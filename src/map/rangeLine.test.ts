import { Option } from 'effect'
import { describe, expect, test } from 'vitest'

import { type RangeLineInput, buildRangeLine, geodesicPath } from './rangeLine'

const input: RangeLineInput = {
  maybeCue: Option.some({ lat: 51.5, lon: 0 }),
  maybeCursor: Option.some({ lat: 51.6, lon: 0.125 }),
  isVisible: true,
  unit: 'NauticalMiles',
  basemap: 'Dark',
  profile: 'Air',
}

describe('buildRangeLine', () => {
  test('draws a line and a label at the cursor, on the side away from the line', () => {
    const [line, label] = buildRangeLine(input).features
    expect(line!.geometry.type).toBe('LineString')
    expect(label!.geometry).toEqual({
      type: 'Point',
      coordinates: [0.125, 51.6],
    })
    expect(label!.properties!['text']).toMatch(/^7\.\d\d NM · 03\d\.\d° T$/)
    expect(label!.properties!['isAbove']).toBe(true)
  })

  test.each([
    ['there is no cue', { maybeCue: Option.none() }],
    ['the cursor is off the map', { maybeCursor: Option.none() }],
    ['it is switched off', { isVisible: false }],
  ])('draws nothing when %s', (_reason, change) => {
    expect(buildRangeLine({ ...input, ...change }).features).toEqual([])
  })
})

describe('geodesicPath', () => {
  test('bends towards the pole on a long line', () => {
    const path = geodesicPath({ lat: 51.5, lon: 0 }, { lat: 40.7, lon: -74 })
    expect(Math.max(...path.map(([, lat]) => lat))).toBeGreaterThan(52)
    expect(path.at(-1)![0]).toBeCloseTo(-74, 6)
  })

  test('crosses the antimeridian without a jump', () => {
    const path = geodesicPath({ lat: 0, lon: 179 }, { lat: 1, lon: -179 })
    expect(path.at(-1)![0]).toBeCloseTo(181, 6)
  })

  test('is empty between opposite points', () => {
    expect(geodesicPath({ lat: 0, lon: 0 }, { lat: 0, lon: 180 })).toEqual([])
  })
})
