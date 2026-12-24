import { Option } from 'effect'

import type { H } from '@/definition'
import type { AppModel } from '@/model'

import { isGridEnabled } from '../../core/systems/registry'
import { Swatch } from '../ui/swatch'
import type { ReadoutColumn } from './columns'
import type { ReadoutRow } from './rows'

/** A system's name with its grid colour; dimmed when that grid is off. */
export const systemLabelView = (h: H, column: ReadoutColumn, model: AppModel) =>
  h.span.class('flex items-center gap-1.5').children(
    Option.match(column.maybeGrid, {
      onNone: () =>
        h.span
          .class('inline-block h-2 w-2 shrink-0')
          .attr('aria-hidden', 'true'),
      onSome: grid =>
        Swatch(h, grid, !isGridEnabled(model.settings.grids, grid)),
    }),
    column.formatter.label,
  )

export const positionLabelView = (h: H, row: ReadoutRow, model: AppModel) =>
  h.span
    .class('flex w-full items-center gap-2')
    .children(row.iconView(h), row.label, row.actionView(h, model))
