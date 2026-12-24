import { Boolean, Schema } from 'effect'
import { UiSchema, UiStruct } from 'effect/ui'

import { GridToggles, MapStyle, RangeRings } from '../core/domain'
import { GarsPrecision } from '../core/systems/gars'
import { MgrsPrecision } from '../core/systems/mgrs'
import { ProfileId, gridTogglesFor, profiles } from '../core/systems/profiles'
import { TileZoom } from '../core/systems/tile'
import type { Values } from './values'

/** One change the user made to the settings. The root's `ChangedSettings` message carries it. */
export const SettingsChange = UiSchema.TaggedEnum({
  ToggledGrid: { gridId: Schema.String },
  ToggledGridLabels: {},
  ToggledRangeRings: {},
  ToggledRangeLine: {},
  PickedProfile: { profile: ProfileId },
  PickedBasemap: { basemap: MapStyle.Basemap },
  PickedProjection: { projection: MapStyle.Projection },
  SelectedMgrsPrecision: { precision: MgrsPrecision },
  SelectedGarsPrecision: { precision: GarsPrecision },
  SelectedTileZoom: { zoom: TileZoom },
  SelectedRingSpacing: { spacing: RangeRings.RingSpacing },
  SelectedRingUnit: { unit: RangeRings.RingUnit },
  ToggledPanel: { isOpen: Schema.Boolean },
})
export type SettingsChange = typeof SettingsChange.Type

export const applyChange = (values: Values, change: SettingsChange): Values =>
  SettingsChange.match(change, {
    ToggledGrid: ({ gridId }) =>
      UiStruct.evolve(values, { grids: GridToggles.toggle(gridId) }),
    ToggledGridLabels: () =>
      UiStruct.evolve(values, { isGridLabelsVisible: Boolean.not }),
    ToggledRangeRings: () =>
      UiStruct.evolve(values, { isRangeRingsVisible: Boolean.not }),
    ToggledRangeLine: () =>
      UiStruct.evolve(values, { isRangeLineVisible: Boolean.not }),
    /** Choosing a profile also sets every grid toggle to that profile's grids, and its distance unit. */
    PickedProfile: ({ profile }) =>
      UiStruct.evolve(values, {
        profile,
        grids: gridTogglesFor(profile),
        ringUnit: profiles[profile].distanceUnit,
      }),
    PickedBasemap: ({ basemap }) => UiStruct.evolve(values, { basemap }),
    PickedProjection: ({ projection }) =>
      UiStruct.evolve(values, { projection }),
    SelectedMgrsPrecision: ({ precision }) =>
      UiStruct.evolve(values, { mgrsPrecision: precision }),
    SelectedGarsPrecision: ({ precision }) =>
      UiStruct.evolve(values, { garsPrecision: precision }),
    SelectedTileZoom: ({ zoom }) => UiStruct.evolve(values, { tileZoom: zoom }),
    SelectedRingSpacing: ({ spacing }) =>
      UiStruct.evolve(values, { ringSpacing: spacing }),
    SelectedRingUnit: ({ unit }) => UiStruct.evolve(values, { ringUnit: unit }),
    ToggledPanel: ({ isOpen }) =>
      UiStruct.evolve(values, { isPanelOpen: isOpen }),
  })
