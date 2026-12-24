import { describe, expect, test } from 'vitest'

import { destination, inverse } from './geodesic'

const dms = (d: number, m: number, s: number) =>
  Math.sign(d) * (Math.abs(d) + m / 60 + s / 3600)

describe('destination', () => {
  test("matches Vincenty's Flinders Peak to Buninyong reference", () => {
    const flindersPeak = {
      lat: dms(-37, 57, 3.7203),
      lon: dms(144, 25, 29.5244),
    }
    const result = destination(flindersPeak, dms(306, 52, 5.37), 54972.271)
    expect(result.lat).toBeCloseTo(dms(-37, 39, 10.1561), 7)
    expect(result.lon).toBeCloseTo(dms(143, 55, 35.3839), 7)
  })

  test('one nautical mile north along a meridian is about one minute of latitude', () => {
    const result = destination({ lat: 45, lon: 0 }, 0, 1852)
    expect((result.lat - 45) * 60).toBeCloseTo(1, 2)
    expect(result.lon).toBeCloseTo(0, 9)
  })

  test('wraps across the antimeridian', () => {
    const result = destination({ lat: 0, lon: 179.99 }, 90, 5000)
    expect(result.lon).toBeLessThan(-179.9)
  })
})

describe('inverse', () => {
  test("matches Vincenty's Flinders Peak to Buninyong reference", () => {
    const result = inverse(
      { lat: dms(-37, 57, 3.7203), lon: dms(144, 25, 29.5244) },
      { lat: dms(-37, 39, 10.1561), lon: dms(143, 55, 35.3839) },
    )!
    expect(result.distance).toBeCloseTo(54972.271, 2)
    expect(result.bearing).toBeCloseTo(dms(306, 52, 5.37), 5)
    expect(result.backBearing).toBeCloseTo(dms(127, 10, 25.07), 5)
  })

  test('undoes destination, near and far, across the antimeridian and near the poles', () => {
    for (const start of [
      { lat: 0, lon: 0 },
      { lat: 51.5, lon: -0.1 },
      { lat: -33.9, lon: 179.9 },
      { lat: 89.5, lon: 40 },
    ]) {
      for (const bearing of [0, 47, 90, 180, 271, 359]) {
        for (const distance of [1, 4320, 500_000, 15_000_000]) {
          const end = destination(start, bearing, distance)
          const result = inverse(start, end)!
          expect(result.distance).toBeCloseTo(distance, 2)
          const again = destination(end, result.backBearing, distance)
          expect(again.lat).toBeCloseTo(start.lat, 6)
          const turn = Math.abs(result.bearing - bearing)
          expect(Math.min(turn, 360 - turn)).toBeLessThan(1e-3)
        }
      }
    }
  })

  test('the same point is no distance away', () => {
    const point = { lat: 51.5, lon: -0.1 }
    expect(inverse(point, point)?.distance).toBe(0)
  })

  test('has no answer for points opposite each other', () => {
    expect(inverse({ lat: 0, lon: 0 }, { lat: 0, lon: 180 })).toBeNull()
    expect(inverse({ lat: 0, lon: 0 }, { lat: 0.5, lon: 179.7 })).toBeNull()
  })
})
