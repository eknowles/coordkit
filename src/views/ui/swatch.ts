import { Array, pipe } from 'effect'
import type { Html } from 'effect/ui/html'

import type { Grid } from '../../core/systems/types'

/** The interface is always dark, so swatches use each grid's on-dark colour at full strength. */
const swatchColor = (grid: Grid): string =>
  `rgb(${pipe(grid.colors.onDark, Array.take(3), Array.map(String), Array.join(' '))})`

/** A grid's colour key, beside its toggle and its readout column name; faded when the grid is off. */
export const Swatch = <M>(h: Html.H<M>, grid: Grid, isDimmed: boolean) =>
  h.span
    .class('inline-block h-2 w-2 shrink-0 rounded-[2px]')
    .style({
      backgroundColor: swatchColor(grid),
      opacity: isDimmed ? '0.3' : '1',
    })
    .attr('aria-hidden', 'true')
