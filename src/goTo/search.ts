import { Option, String } from 'effect'

import type { Box, LatLon } from '../core/domain'
import { parseCoordinate } from '../core/systems/registry'
import { GoToStatus } from './model'

/** A place to put the cue and move the map to; the box is the area of a cell reference. */
export type Destination = Readonly<{
  point: LatLon.LatLon
  maybeBox: Option.Option<Box.Box>
}>

const failureReason = (query: string): string =>
  String.isEmpty(query)
    ? 'Enter a coordinate'
    : `Could not recognise "${query}"`

/** Read the query with every registered parser: what to report, and where to go if one reads it. */
export const search = (
  text: string,
): Readonly<{
  status: GoToStatus
  maybeDestination: Option.Option<Destination>
}> => {
  const query = text.trim()
  return Option.match(parseCoordinate(query), {
    onNone: () => ({
      status: GoToStatus.SearchFailed({ reason: failureReason(query) }),
      maybeDestination: Option.none(),
    }),
    onSome: ({ kind, point, maybeBounds, maybeCaution }) => ({
      status: GoToStatus.Found({ kind, maybeCaution }),
      maybeDestination: Option.some({ point, maybeBox: maybeBounds }),
    }),
  })
}
