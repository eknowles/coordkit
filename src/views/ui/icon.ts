import type { Html } from 'effect/ui/html'

/** The cross used for the map cursor, matching the CSS cursor in styles.css. */
export const cross = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-4 w-4 shrink-0 text-ink')
    .attrs({
      viewBox: '0 0 24 24',

      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    })
    .children(
      h.line.attrs({ x1: '12', y1: '2', x2: '12', y2: '9' }),
      h.line.attrs({ x1: '12', y1: '15', x2: '12', y2: '22' }),
      h.line.attrs({ x1: '2', y1: '12', x2: '9', y2: '12' }),
      h.line.attrs({ x1: '15', y1: '12', x2: '22', y2: '12' }),
    )

/** The ring used for the cue, matching the cue marker on the map. */
export const cue = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-4 w-4 shrink-0 text-cue')
    .attrs({
      viewBox: '0 0 24 24',

      'aria-hidden': 'true',
    })
    .children(
      h.circle.attrs({
        cx: '12',
        cy: '12',
        r: '7',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '3',
      }),
      h.circle.attrs({ cx: '12', cy: '12', r: '2', fill: 'currentColor' }),
    )

/** The GitHub mark (Octicons, MIT). */
export const github = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-4 w-4')
    .attrs({
      viewBox: '0 0 16 16',

      fill: 'currentColor',
      'aria-hidden': 'true',
    })
    .children(
      h.path.attrs({
        d: 'M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z',
      }),
    )

/** Three sliders, for the map settings menu. */
export const settings = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-4 w-4')
    .attrs({
      viewBox: '0 0 16 16',

      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    })
    .children(
      h.path.attrs({ d: 'M2 4h12M2 8h12M2 12h12' }),
      h.circle.attrs({ cx: '5', cy: '4', r: '1.6', fill: '#18181b' }),
      h.circle.attrs({ cx: '11', cy: '8', r: '1.6', fill: '#18181b' }),
      h.circle.attrs({ cx: '7', cy: '12', r: '1.6', fill: '#18181b' }),
    )

/** The CoordKit mark, matching public/logo.svg. */
export const logo = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-7 w-7 shrink-0')
    .attrs({ viewBox: '0 0 512 512', 'aria-hidden': 'true' })
    .children(
      h.rect.attrs({
        width: '512',
        height: '512',
        rx: '112',
        fill: '#111113',
      }),
      h.path.attrs({
        d: 'M128 64v384M384 64v384M64 128h384M64 384h384',
        stroke: '#2f2f35',
        'stroke-width': '10',
      }),
      h.path.attrs({
        d: 'M256 72v108M256 332v108M72 256h108M332 256h108',
        stroke: '#ededed',
        'stroke-width': '28',
        'stroke-linecap': 'round',
      }),
      h.circle.attrs({
        cx: '256',
        cy: '256',
        r: '52',
        fill: 'none',
        stroke: '#f5a623',
        'stroke-width': '28',
      }),
    )

/** A location target, for "Find my location". */
export const locate = <M>(h: Html.H<M>) =>
  h.svg
    .class('h-4 w-4')
    .attrs({
      viewBox: '0 0 16 16',

      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'aria-hidden': 'true',
    })
    .children(
      h.circle.attrs({ cx: '8', cy: '8', r: '4.5' }),
      h.circle.attrs({ cx: '8', cy: '8', r: '1.5', fill: 'currentColor' }),
      h.path.attrs({ d: 'M8 1v2M8 13v2M1 8h2M13 8h2' }),
    )
