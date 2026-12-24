import { Option } from 'effect'
import { describe, expect, test } from 'vitest'

import { GoToStatus } from './model'
import { search } from './search'

describe('search', () => {
  test('a recognised coordinate reports its format and where to go', () => {
    expect(search('  51.5, -0.12  ')).toEqual({
      status: GoToStatus.Found({ kind: 'DD', maybeCaution: Option.none() }),
      maybeDestination: Option.some({
        point: { lat: 51.5, lon: -0.12 },
        maybeBox: Option.none(),
      }),
    })
  })

  test('a cell reference passes its area so the map can fit it', () => {
    const { status, maybeDestination } = search('361HN37')
    expect(status).toEqual(
      GoToStatus.Found({
        kind: 'GARS',
        maybeCaution: Option.some('an area, not a position'),
      }),
    )
    expect(Option.isSome(Option.getOrThrow(maybeDestination).maybeBox)).toBe(
      true,
    )
  })

  test('an empty query asks for a coordinate', () => {
    expect(search('  ')).toEqual({
      status: GoToStatus.SearchFailed({ reason: 'Enter a coordinate' }),
      maybeDestination: Option.none(),
    })
  })

  test('text that no parser accepts says so', () => {
    expect(search('not a place!')).toEqual({
      status: GoToStatus.SearchFailed({
        reason: 'Could not recognise "not a place!"',
      }),
      maybeDestination: Option.none(),
    })
  })
})
