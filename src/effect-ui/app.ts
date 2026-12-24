// @effect-diagnostics experimentalApiUsage:off
import { Effect, Option, Schema } from 'effect'
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Button } from 'effect/ui/kit'

import { withState } from '@/url'

import { Camera, LatLon, MapStyle } from '../core/domain'
import { formatters } from '../core/systems/registry'
import type { SystemOptions } from '../core/systems/types'
import {
  initialMapProperties,
  mapEventFields,
  mapPropertyFields,
} from '../map/properties'
import { CopyCell } from './copyCell'

/** The same `<coordkit-map>` and the same Schemas as the Foldkit app, bound to Effect UI. */
export const CoordkitMap = Html.customElement({
  tag: 'coordkit-map',
  properties: mapPropertyFields,
  events: mapEventFields,
})

export const MapState = UiSchema.TaggedEnum({
  Loading: {},
  Ready: {},
  Failed: { reason: Schema.String },
})

export const AppProps = Schema.Struct({
  maybeCue: Schema.Option(LatLon.LatLon),
  maybeCamera: Schema.Option(Camera.Camera),
})

export const AppModel = Schema.Struct({
  mapState: MapState,
  maybeCamera: Schema.Option(Camera.Camera),
  maybeCursor: Schema.Option(LatLon.LatLon),
  maybeCue: Schema.Option(LatLon.LatLon),
  basemap: MapStyle.Basemap,
})

export const AppMessage = UiSchema.TaggedEnum({
  LoadedMap: {},
  FailedLoadMap: { reason: Schema.String },
  MovedMap: { camera: Camera.Camera },
  MovedCursor: { point: LatLon.LatLon },
  LeftMap: {},
  ClickedMap: { point: LatLon.LatLon },
  ClickedClearCue: {},
  ClickedNextBasemap: {},
})

/** Keep the cue and camera in the URL. A URL that cannot be replaced only loses the link. */
export const ReplaceUrl = Command.make(
  'ReplaceUrl',
  {
    args: {
      maybeCue: Schema.Option(LatLon.LatLon),
      maybeCamera: Schema.Option(Camera.Camera),
    },
  },
  ({ maybeCue, maybeCamera }) =>
    Effect.try(() => {
      const url = withState(window.location.href, maybeCue, maybeCamera)
      window.history.replaceState(window.history.state, '', url)
    }).pipe(Effect.ignore, Effect.as(Component.noop)),
)

const nextBasemap: Record<MapStyle.Basemap, MapStyle.Basemap> = {
  Satellite: 'Dark',
  Dark: 'Light',
  Light: 'Satellite',
}

const systemOptions: SystemOptions = {
  mgrsPrecision: initialMapProperties.mgrsPrecision,
  garsPrecision: initialMapProperties.garsPrecision,
  tileZoom: initialMapProperties.tileZoom,
}

const buttonClass = 'rounded border border-ink/20 px-3 py-1 hover:bg-ink/5'

export const App = Html.component({
  name: 'App',
  props: AppProps,
  model: AppModel,
  message: AppMessage,
}).make({
  init: $ => ({
    mapState: MapState.Loading(),
    maybeCamera: $.props.maybeCamera,
    maybeCursor: Option.none(),
    maybeCue: $.props.maybeCue,
    basemap: initialMapProperties.basemap,
  }),
  update: {
    LoadedMap: $ => $.evolve({ mapState: MapState.Ready() }),
    FailedLoadMap: ($, { reason }) =>
      $.evolve({ mapState: MapState.Failed({ reason }) }),
    MovedMap: ($, { camera }) => {
      const maybeCamera = Option.some(camera)
      return $.evolve({ maybeCamera }).run(
        ReplaceUrl.make({ maybeCue: $.model.maybeCue, maybeCamera }),
      )
    },
    MovedCursor: ($, { point }) =>
      $.evolve({ maybeCursor: Option.some(LatLon.clampToWorld(point)) }),
    LeftMap: $ => $.evolve({ maybeCursor: Option.none() }),
    ClickedMap: ($, { point }) => {
      const maybeCue = Option.some(LatLon.clampToWorld(point))
      return $.evolve({ maybeCue }).run(
        ReplaceUrl.make({ maybeCue, maybeCamera: $.model.maybeCamera }),
      )
    },
    ClickedClearCue: $ =>
      $.evolve({ maybeCue: Option.none() }).run(
        ReplaceUrl.make({
          maybeCue: Option.none(),
          maybeCamera: $.model.maybeCamera,
        }),
      ),
    ClickedNextBasemap: $ =>
      $.evolve({ basemap: basemap => nextBasemap[basemap] }),
  },
  view: (h, model) =>
    h.div.class('flex h-dvh w-screen flex-col bg-surface text-ink').children(
      h.header
        .class('flex items-center gap-2 p-2 text-sm')
        .children(
          h.h1.class('mr-auto font-semibold').children('Effect UI trial'),
          Button(h, { onPress: AppMessage.ClickedNextBasemap() })
            .class(buttonClass)
            .children(`Base map: ${model.basemap}`),
          Button(h, { onPress: AppMessage.ClickedClearCue() })
            .class(buttonClass)
            .children('Clear cue'),
        ),
      h.main.class('relative min-h-0 flex-1 overflow-hidden').children(
        CoordkitMap(h)
          .class('ck-map block h-full w-full')
          .attr('role', 'region')
          .attr('aria-label', 'Map. Click to set the cue.')
          .basemap(model.basemap)
          .gridToggles(initialMapProperties.gridToggles)
          .profile(initialMapProperties.profile)
          .projection(initialMapProperties.projection)
          .isGridLabelsVisible(initialMapProperties.isGridLabelsVisible)
          .mgrsPrecision(initialMapProperties.mgrsPrecision)
          .garsPrecision(initialMapProperties.garsPrecision)
          .tileZoom(initialMapProperties.tileZoom)
          .isRangeRingsVisible(initialMapProperties.isRangeRingsVisible)
          .ringSpacing(initialMapProperties.ringSpacing)
          .ringUnit(initialMapProperties.ringUnit)
          .cameraRequest(initialMapProperties.cameraRequest)
          .cue(model.maybeCue)
          .camera(model.maybeCamera)
          .on('map-ready', () => AppMessage.LoadedMap())
          .on('map-failed', ({ reason }) =>
            AppMessage.FailedLoadMap({ reason }),
          )
          .on('map-moved', camera => AppMessage.MovedMap({ camera }))
          .on('cursor-moved', point => AppMessage.MovedCursor({ point }))
          .on('cursor-left', () => AppMessage.LeftMap())
          .on('map-clicked', point => AppMessage.ClickedMap({ point })),
        model.mapState._tag === 'Failed' &&
          h.div
            .attr('role', 'alert')
            .class('absolute left-3 top-3 bg-panel px-4 py-3 text-sm')
            .children(`Could not load the map. ${model.mapState.reason}`),
      ),
      Option.match(model.maybeCue, {
        onNone: () =>
          h.p.class('p-3 text-sm').children('Click the map to set the cue.'),
        onSome: cue =>
          h.div.class('flex overflow-x-auto font-mono text-xs').children(
            formatters.map(formatter => {
              const reading = formatter.format(cue, systemOptions)
              return CopyCell(h, {
                key: formatter.id,
                props: {
                  text: reading.copyText,
                  ariaLabel: `Cue ${formatter.label}: ${reading.copyText}. Copy`,
                  lines: reading.lines,
                  toneClass: 'text-cue',
                },
              })
            }),
          ),
      }),
    ),
})
