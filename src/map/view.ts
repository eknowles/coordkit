import { Option } from 'effect'
import { Html } from 'effect/ui/html'

import type { H } from '@/definition'
import { AppMessage } from '@/message'
import { type AppModel, cursorOnMap } from '@/model'

import * as Icon from '../views/ui/icon'
import { MAP_TAG } from './element'
import { mapEventFields, mapPropertyFields } from './properties'

/** The typed binding for `<coordkit-map>` (element.ts): properties in, events out. */
export const CoordkitMap = Html.customElement({
  tag: MAP_TAG,
  properties: mapPropertyFields,
  events: mapEventFields,
})

/** Every property comes from the Model, so any render, including a time-travel copy, sets the map. */
export const view = (h: H, { settings, ...model }: AppModel) =>
  CoordkitMap(h)
    .class('ck-map block h-full w-full')
    .attrs({
      role: 'region',
      'aria-label':
        'Map. Click to set the cue, or set it with the search field.',
    })
    .profile(settings.profile)
    .basemap(settings.basemap)
    .projection(settings.projection)
    .gridToggles(settings.grids)
    .isGridLabelsVisible(settings.isGridLabelsVisible)
    .cue(model.maybeCue)
    .cursor(cursorOnMap(model))
    .pointer(model.pointer)
    .isRangeLineVisible(settings.isRangeLineVisible)
    .mgrsPrecision(settings.mgrsPrecision)
    .garsPrecision(settings.garsPrecision)
    .tileZoom(settings.tileZoom)
    .isRangeRingsVisible(settings.isRangeRingsVisible)
    .ringSpacing(settings.ringSpacing)
    .ringUnit(settings.ringUnit)
    .camera(model.maybeCamera)
    .cameraRequest(model.maybeCameraRequest)
    .on('map-ready', () => AppMessage.LoadedMap())
    .on('map-failed', ({ reason }) => AppMessage.FailedLoadMap({ reason }))
    .on('map-moved', camera => AppMessage.MovedMap({ camera }))
    .on('cursor-moved', point => AppMessage.MovedCursor({ point }))
    .on('cursor-left', () => AppMessage.LeftMap())
    .on('map-clicked', point => AppMessage.ClickedMap({ point }))

/** Touch screens measure from the cue to the centre of the map, so mark the centre while there is a cue. */
export const crosshairView = (h: H, { pointer, maybeCue }: AppModel) =>
  pointer === 'Touch' &&
  Option.isSome(maybeCue) &&
  h.div
    .attr('aria-hidden', 'true')
    .class(
      'pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_2px_rgba(0,0,0,0.9)]',
    )
    .children(Icon.cross(h))

/** Shown over the map when MapLibre cannot start, for example without WebGL. */
export const errorView = (h: H, { mapState }: AppModel) =>
  mapState._tag === 'Failed' &&
  h.div
    .attr('role', 'alert')
    .class(
      'absolute left-1/2 top-3 -translate-x-1/2 rounded-md border border-danger/50 bg-panel px-4 py-3 text-sm text-ink',
    )
    .children(
      h.div.class('font-semibold').children('Could not load the map.'),
      h.div.class('text-xs').children(mapState.reason),
    )
