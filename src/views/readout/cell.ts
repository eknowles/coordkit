import { Option } from 'effect'

import type { H } from '@/definition'
import type { AppModel } from '@/model'

import { CopyCell } from '../../components/copyCell'
import type { SystemOptions } from '../../core/systems/types'
import type { ReadoutColumn } from './columns'
import type { CellTone, ReadoutRow } from './rows'

export const toneClass: Record<CellTone, string> = {
  Live: 'text-ink',
  Stale: 'text-muted',
  Cue: 'text-cue',
}

const systemOptions = ({ settings }: AppModel): SystemOptions => ({
  mgrsPrecision: settings.mgrsPrecision,
  garsPrecision: settings.garsPrecision,
  tileZoom: settings.tileZoom,
})

/** Two lines with no reading, as tall as a cell that has one. */
export const emptyView = (h: H) =>
  h.span
    .class('block px-3 py-1 leading-5 text-faint')
    .children(h.span.attr('aria-hidden', 'true').children('—'), h.br, ' ')

/** The reading for one row in one system. Click to copy. */
export const view = (
  h: H,
  row: ReadoutRow,
  { formatter }: ReadoutColumn,
  model: AppModel,
) =>
  Option.match(row.point(model), {
    onNone: () => emptyView(h),
    onSome: point => {
      const reading = formatter.format(point, systemOptions(model))
      return CopyCell(h, {
        key: `${row.id}-${formatter.id}`,
        props: {
          text: reading.copyText,
          ariaLabel: `${row.label} ${formatter.label}: ${reading.copyText}. Copy`,
          lines: reading.lines,
          toneClass: toneClass[row.tone(model)],
        },
      })
    },
  })
