import clsx from 'clsx'
import { Array } from 'effect'
import { makeRadioGroup } from 'effect/ui/kit'

import type { H } from '@/definition'
import { AppMessage } from '@/message'

import { MapStyle, type RangeRings } from '../core/domain'
import type { GarsPrecision } from '../core/systems/gars'
import type { MgrsPrecision } from '../core/systems/mgrs'
import { ProfileId, gridSwitchesFor, profiles } from '../core/systems/profiles'
import { isGridEnabled } from '../core/systems/registry'
import { TileZoom } from '../core/systems/tile'
import { Select, type SelectOption } from '../views/ui/select'
import { Swatch } from '../views/ui/swatch'
import { Toggle } from '../views/ui/toggle'
import { SettingsChange } from './change'
import type { Values } from './values'

const changed = (change: SettingsChange): AppMessage =>
  AppMessage.ChangedSettings({ change })

// TOGGLES

const ringsSwatch = (h: H, isOn: boolean) =>
  h.span
    .class(
      clsx('inline-block h-2 w-2 shrink-0 rounded-full border-2 border-cue', {
        'opacity-30': !isOn,
      }),
    )
    .attr('aria-hidden', 'true')

const rangeLineSwatch = (h: H, isOn: boolean) =>
  h.span
    .class(
      clsx('inline-block h-0.5 w-3 shrink-0 rounded-full bg-cue', {
        'opacity-30': !isOn,
      }),
    )
    .attr('aria-hidden', 'true')

/** The overlay switches shown in the toolbar: each grid, its labels, the range rings and the range line. */
export const togglesView = (h: H, values: Values) =>
  h.div
    .attrs({ role: 'group', 'aria-label': 'Overlays' })
    .class('flex shrink-0 items-center gap-1')
    .children(
      Array.map(gridSwitchesFor(values.profile), grid => {
        const isOn = isGridEnabled(values.grids, grid)
        return h.div
          .key(grid.id)
          .class('contents')
          .children(
            Toggle(h, {
              id: `grid-${grid.id}`,
              label: grid.label,
              description: grid.description,
              isOn,
              onToggle: changed(
                SettingsChange.ToggledGrid({ gridId: grid.id }),
              ),
              swatch: Swatch(h, grid, !isOn),
            }),
          )
      }),
      Toggle(h, {
        id: 'grid-labels',
        label: 'Labels',
        description: 'Grid labels on the map',
        isOn: values.isGridLabelsVisible,
        onToggle: changed(SettingsChange.ToggledGridLabels()),
      }),
      h.span
        .class('mx-1 h-5 w-px shrink-0 bg-line')
        .attr('aria-hidden', 'true'),
      Toggle(h, {
        id: 'range-rings',
        label: 'Rings',
        description:
          'Range rings around the cue; set their spacing and unit in Map settings',
        isOn: values.isRangeRingsVisible,
        onToggle: changed(SettingsChange.ToggledRangeRings()),
        swatch: ringsSwatch(h, values.isRangeRingsVisible),
      }),
      Toggle(h, {
        id: 'range-line',
        label: 'Range line',
        description:
          'A line from the cue to the cursor, with range and bearing',
        isOn: values.isRangeLineVisible,
        onToggle: changed(SettingsChange.ToggledRangeLine()),
        swatch: rangeLineSwatch(h, values.isRangeLineVisible),
      }),
    )

// MENU

const profileOptions: ReadonlyArray<ProfileId> = ['Land', 'Maritime', 'Air']

const basemapOptions: ReadonlyArray<MapStyle.Basemap> = [
  'Dark',
  'Light',
  'Satellite',
]
const projectionOptions: ReadonlyArray<MapStyle.Projection> = [
  'Globe',
  'Mercator',
]

const mgrsPrecisionOptions: Array.NonEmptyReadonlyArray<
  SelectOption<MgrsPrecision>
> = [
  { value: 5, label: '1 m' },
  { value: 4, label: '10 m' },
  { value: 3, label: '100 m' },
  { value: 2, label: '1 km' },
  { value: 1, label: '10 km' },
  { value: 0, label: '100 km' },
]

const garsPrecisionOptions: Array.NonEmptyReadonlyArray<
  SelectOption<GarsPrecision>
> = [
  { value: 5, label: '5′ keypad' },
  { value: 15, label: '15′ quadrant' },
  { value: 30, label: '30′ cell' },
]

const tileZoomOptions: Array.NonEmptyReadonlyArray<SelectOption<TileZoom>> =
  Array.map(TileZoom.literals, zoom => ({
    value: zoom,
    label: `Zoom ${zoom}`,
  }))

const ringSpacingOptions: Array.NonEmptyReadonlyArray<
  SelectOption<RangeRings.RingSpacing>
> = [
  { value: 'Auto', label: 'Auto (by zoom)' },
  { value: '0.25', label: '0.25' },
  { value: '0.5', label: '0.5' },
  { value: '1', label: '1' },
  { value: '2', label: '2' },
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '25', label: '25' },
  { value: '50', label: '50' },
  { value: '100', label: '100' },
]

const ringUnitOptions: Array.NonEmptyReadonlyArray<
  SelectOption<RangeRings.RingUnit>
> = [
  { value: 'NauticalMiles', label: 'Nautical miles' },
  { value: 'Kilometres', label: 'Kilometres' },
]

/** Every setting is a field with its label on top. The panel sets the width: one column beside the map, a wrapping grid on phones. */
const FIELD_CLASS = 'grid min-w-0 gap-1'
const FIELD_LABEL_CLASS = 'text-[11px] font-medium text-faint'
const PILLS_CLASS = 'flex rounded-md border border-line bg-surface p-0.5'
const PILL_CLASS =
  'flex-1 cursor-pointer rounded px-1 py-0.5 text-center text-xs text-muted outline-hidden hover:text-ink focus-visible:ring-2 focus-visible:ring-focus data-[checked]:bg-ink/15 data-[checked]:text-ink [@media(hover:none)]:py-1.5'

const ProfileRadioGroup = makeRadioGroup({ value: ProfileId })
const BasemapRadioGroup = makeRadioGroup({ value: MapStyle.Basemap })
const ProjectionRadioGroup = makeRadioGroup({ value: MapStyle.Projection })

const toItems = <V extends string>(values: ReadonlyArray<V>) =>
  Array.map(values, value => ({ value }))

/** A row of radio pills goes under its label: one choice from a short list, with arrow-key movement. */
const pillsField = (h: H, label: string) =>
  h.div
    .class(FIELD_CLASS)
    .children(
      h.span
        .class(FIELD_LABEL_CLASS)
        .attr('aria-hidden', 'true')
        .children(label),
    )

const profileField = (h: H, values: Values) =>
  ProfileRadioGroup(h, {
    key: 'profile',
    props: { value: values.profile, items: toItems(profileOptions) },
    onEmit: {
      Picked: ({ value }) =>
        changed(SettingsChange.PickedProfile({ profile: value })),
    },
    view: group =>
      pillsField(h, 'Profile').children(
        group
          .root(h.div.class(PILLS_CLASS).attr('aria-label', 'Profile'))
          .children(
            Array.map(profileOptions, value =>
              group
                .radio({
                  element: h.button
                    .key(value)
                    .class(PILL_CLASS)
                    // A profile's pill shows its description on hover.
                    .attr('title', profiles[value].description),
                  value,
                })
                .children(value),
            ),
          ),
      ),
  })

const basemapField = (h: H, values: Values) =>
  BasemapRadioGroup(h, {
    key: 'basemap',
    props: { value: values.basemap, items: toItems(basemapOptions) },
    onEmit: {
      Picked: ({ value }) =>
        changed(SettingsChange.PickedBasemap({ basemap: value })),
    },
    view: group =>
      pillsField(h, 'Base map').children(
        group
          .root(h.div.class(PILLS_CLASS).attr('aria-label', 'Base map'))
          .children(
            Array.map(basemapOptions, value =>
              group
                .radio({
                  element: h.button.key(value).class(PILL_CLASS),
                  value,
                })
                .children(value),
            ),
          ),
      ),
  })

const projectionField = (h: H, values: Values) =>
  ProjectionRadioGroup(h, {
    key: 'projection',
    props: { value: values.projection, items: toItems(projectionOptions) },
    onEmit: {
      Picked: ({ value }) =>
        changed(SettingsChange.PickedProjection({ projection: value })),
    },
    view: group =>
      pillsField(h, 'Projection').children(
        group
          .root(h.div.class(PILLS_CLASS).attr('aria-label', 'Projection'))
          .children(
            Array.map(projectionOptions, value =>
              group
                .radio({
                  element: h.button.key(value).class(PILL_CLASS),
                  value,
                })
                .children(value),
            ),
          ),
      ),
  })

/** Every setting, in order. Land, Maritime or Air (AGeoP-21 Table B-1) comes first, as it changes the most. */
const fieldsView = (h: H, values: Values) => [
  profileField(h, values),
  basemapField(h, values),
  projectionField(h, values),
  Select(h, {
    id: 'mgrs-precision',
    label: 'MGRS precision',
    current: values.mgrsPrecision,
    options: mgrsPrecisionOptions,
    onSelect: precision =>
      changed(SettingsChange.SelectedMgrsPrecision({ precision })),
  }),
  Select(h, {
    id: 'gars-precision',
    label: 'GARS precision',
    current: values.garsPrecision,
    options: garsPrecisionOptions,
    onSelect: precision =>
      changed(SettingsChange.SelectedGarsPrecision({ precision })),
  }),
  Select(h, {
    id: 'tile-zoom',
    label: 'Map tile zoom',
    current: values.tileZoom,
    options: tileZoomOptions,
    onSelect: zoom => changed(SettingsChange.SelectedTileZoom({ zoom })),
  }),
  Select(h, {
    id: 'ring-spacing',
    label: 'Ring spacing',
    current: values.ringSpacing,
    options: ringSpacingOptions,
    onSelect: spacing =>
      changed(SettingsChange.SelectedRingSpacing({ spacing })),
  }),
  Select(h, {
    id: 'ring-unit',
    label: 'Distance unit',
    current: values.ringUnit,
    options: ringUnitOptions,
    onSelect: unit => changed(SettingsChange.SelectedRingUnit({ unit })),
  }),
]

const PANEL_LABEL = 'Map settings'

/** Wide screens: the settings sit in a narrow column beside the map, one field under another. */
export const sidePanelView = (h: H, values: Values) =>
  h.aside
    .attr('aria-label', PANEL_LABEL)
    .class(
      'flex w-52 shrink-0 flex-col gap-3 overflow-y-auto border-l border-line bg-panel p-3 text-ink',
    )
    .children(fieldsView(h, values))

export const toggledPanel = (isOpen: boolean): AppMessage =>
  changed(SettingsChange.ToggledPanel({ isOpen }))

/** Compact screens: the toolbar button that opens and closes the settings strip. */
export const panelButton = (h: H) =>
  h.button
    .attrs({ title: PANEL_LABEL, 'aria-label': PANEL_LABEL })
    .class(
      'shrink-0 rounded-md p-1.5 text-muted outline-hidden hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-focus data-[panel-open]:bg-ink/15 data-[panel-open]:text-ink',
    )

/** Compact screens: the strip under the toolbar. It animates its height as it opens and closes. */
export const compactPanel = (h: H) =>
  h.section
    .attr('aria-label', PANEL_LABEL)
    .class(
      'h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0 motion-reduce:transition-none',
    )

/**
 * The strip's content: the fields wrap in columns at least 10rem wide, two to a row on most
 * phones, and scroll if they are taller than the space allows.
 */
export const compactFieldsView = (h: H, values: Values) =>
  h.div
    .class(
      'grid max-h-[40vh] grid-cols-[repeat(auto-fill,minmax(10rem,1fr))] gap-x-3 gap-y-2 overflow-y-auto pb-1 pt-1 text-ink',
    )
    .children(fieldsView(h, values))
