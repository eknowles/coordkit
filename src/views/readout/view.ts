import clsx from 'clsx'
import { Array, Option } from 'effect'

import type { H } from '@/definition'
import type { AppModel } from '@/model'

import { DATUM_LABEL } from '../../core/geo/ellipsoid'
import * as Cell from './cell'
import { type ReadoutColumn, columnsFor } from './columns'
import * as FromCue from './fromCue'
import { positionLabelView, systemLabelView } from './header'
import { type ReadoutRow, availableRows } from './rows'

const CAPTION = 'The cursor and cue positions in each coordinate system'
const stickyLeft = 'sticky left-0 z-10 bg-panel'
const headingText = 'font-sans text-[11px] font-medium text-muted'

/** Every reading is on one datum, so the readout names it once. */
const datumView = (h: H) =>
  h.span
    .class(headingText)
    .attr('title', `All positions are on the ${DATUM_LABEL} datum`)
    .children(DATUM_LABEL)

// WIDE: positions down, systems across

const headRowView = (
  h: H,
  columns: ReadonlyArray<ReadoutColumn>,
  model: AppModel,
) =>
  h.tr(
    h.th
      .attr('scope', 'col')
      .class(stickyLeft, 'w-28 px-3 pb-1 pt-2 text-left')
      .children(h.span.class('sr-only').children('Position. '), datumView(h)),
    FromCue.isShown(model) &&
      h.th
        .key(FromCue.KEY)
        .attr('scope', 'col')
        .class(
          'min-w-64 border-l border-line px-3 pb-1 pt-2 text-left',
          headingText,
        )
        .children(FromCue.LABEL),
    Array.map(columns, column =>
      h.th
        .key(column.formatter.id)
        .attr('scope', 'col')
        .class(
          'min-w-36 border-l border-line px-3 pb-1 pt-2 text-left',
          headingText,
        )
        .children(systemLabelView(h, column, model)),
    ),
  )

const bodyRowView = (
  h: H,
  row: ReadoutRow,
  columns: ReadonlyArray<ReadoutColumn>,
  model: AppModel,
  divider: string | false,
) =>
  h.tr.key(row.id).children(
    h.th
      .attr('scope', 'row')
      .class(
        stickyLeft,
        divider,
        'px-3 text-left font-sans text-xs font-medium',
      )
      .children(positionLabelView(h, row, model)),
    FromCue.isShown(model) &&
      h.td
        .key(FromCue.KEY)
        .class('p-0 border-l border-line', divider)
        .children(FromCue.view(h, row, model)),
    Array.map(columns, column =>
      h.td
        .key(column.formatter.id)
        .class('p-0 border-l border-line', divider)
        .children(Cell.view(h, row, column, model)),
    ),
  )

/**
 * The readout shows positions (rows.ts) in each coordinate system (columns.ts). Wide screens
 * get this table under the map.
 */
export const tableView = (h: H, model: AppModel) => {
  const columns = columnsFor(model.settings.profile)
  return h.section
    .attr('aria-label', 'Coordinate readout')
    .class('shrink-0 overflow-x-auto border-t border-line bg-panel')
    .children(
      h.table
        .class('w-full border-separate border-spacing-0 font-mono text-xs')
        .children(
          h.caption.class('sr-only').children(CAPTION),
          h.thead(headRowView(h, columns, model)),
          h.tbody(
            Array.map(availableRows(model), (row, index) =>
              bodyRowView(
                h,
                row,
                columns,
                model,
                index > 0 && 'border-t border-line-soft',
              ),
            ),
          ),
        ),
    )
}

// COMPACT: a sheet of system cards that scrolls sideways

const cardView = (
  h: H,
  column: ReadoutColumn,
  rows: ReadonlyArray<ReadoutRow>,
  model: AppModel,
) =>
  h.li
    .key(column.formatter.id)
    .class(
      'w-44 shrink-0 snap-start overflow-hidden rounded-lg border border-line bg-surface',
    )
    .children(
      h.div
        .class('px-3 pb-0.5 pt-2', headingText)
        .children(systemLabelView(h, column, model)),
      Array.map(rows, row =>
        h.div
          .key(row.id)
          .class('pb-1 font-mono text-xs')
          .children(Cell.view(h, row, column, model)),
      ),
    )

/** The range and bearing card comes first, and is wider than the others. */
const fromCueCardView = (
  h: H,
  rows: ReadonlyArray<ReadoutRow>,
  model: AppModel,
) =>
  h.li
    .key(FromCue.KEY)
    .class(
      'w-64 shrink-0 snap-start overflow-hidden rounded-lg border border-line bg-surface',
    )
    .children(
      h.div.class('px-3 pb-0.5 pt-2', headingText).children(FromCue.LABEL),
      Array.map(rows, row =>
        h.div
          .key(row.id)
          .class('pb-1 font-mono text-xs')
          .children(FromCue.view(h, row, model)),
      ),
    )

/** Compact screens get a sheet over the map, one card per system, which slides up while there is a position to show. */
export const sheetView = (h: H, model: AppModel) => {
  const rows = availableRows(model)
  const isOpen = Array.some(rows, row => Option.isSome(row.point(model)))
  return h.section
    .attrs({
      'aria-label': 'Coordinate readout',
      'aria-hidden': isOpen ? 'false' : 'true',
      inert: isOpen ? undefined : '',
    })
    .class(
      clsx(
        'absolute inset-x-0 bottom-0 z-10 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)]',
        'shadow-[0_-8px_24px_rgba(0,0,0,0.35)] transition-transform duration-200 ease-out motion-reduce:transition-none',
        isOpen ? 'translate-y-0' : 'pointer-events-none translate-y-full',
      ),
    )
    .children(
      h.div
        .class('flex items-center gap-4 px-3 pb-1 pt-2 text-xs font-medium')
        .children(
          Array.map(rows, row =>
            h.div
              .key(row.id)
              .class('flex flex-1 items-center')
              .children(positionLabelView(h, row, model)),
          ),
          datumView(h),
        ),
      h.ul
        .attr('aria-label', 'Coordinate systems')
        .class(
          'flex snap-x snap-mandatory scroll-px-3 gap-2 overflow-x-auto px-3 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        )
        .children(
          FromCue.isShown(model) && fromCueCardView(h, rows, model),
          Array.map(columnsFor(model.settings.profile), column =>
            cardView(h, column, rows, model),
          ),
        ),
    )
}
