import { Option } from 'effect'

import type { H } from '@/definition'
import type { AppModel } from '@/model'

import { CopyCell } from '../../components/copyCell'
import { profiles } from '../../core/systems/profiles'
import { rangeBearing } from '../../core/systems/rangeBearing'
import * as Cell from './cell'
import type { ReadoutRow } from './rows'

/**
 * The first readout column: range and bearing from the cue. It is not a coordinate system,
 * because it needs two positions, so it is not in the registry. It shows only with a cue.
 */
export const KEY = 'from-cue'
export const LABEL = 'From cue'

export const isShown = ({ maybeCue }: AppModel): boolean =>
  Option.isSome(maybeCue)

const referenceView = (h: H) =>
  h.span
    .class('block px-3 py-1 leading-5 text-faint')
    .children('Reference', h.br, ' ')

const measuredView = (h: H, row: ReadoutRow, model: AppModel) => {
  const { profile, ringUnit } = model.settings
  const maybeReading = Option.gen(function* () {
    const cue = yield* model.maybeCue
    const point = yield* row.point(model)
    return yield* rangeBearing(
      cue,
      point,
      ringUnit,
      profiles[profile].bearingStyle,
    )
  })
  return Option.match(maybeReading, {
    onNone: () => Cell.emptyView(h),
    onSome: ({ lines, copyText }) =>
      CopyCell(h, {
        key: `${row.id}-${KEY}`,
        props: {
          text: copyText,
          ariaLabel: `${row.label} from cue: ${copyText}. Copy`,
          lines,
          toneClass: Cell.toneClass[row.tone(model)],
        },
      }),
  })
}

export const view = (h: H, row: ReadoutRow, model: AppModel) =>
  row.id === 'Cue' ? referenceView(h) : measuredView(h, row, model)
