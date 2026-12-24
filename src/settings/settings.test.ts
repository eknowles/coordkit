import { Array, Schema } from 'effect'
import { describe, expect, test } from 'vitest'

import { gridTogglesFor } from '../core/systems/profiles'
import { SettingsChange, applyChange } from './change'
import { type Values, ValuesJsonString, defaultValues } from './values'

const applyAll = (...changes: ReadonlyArray<SettingsChange>): Values =>
  Array.reduce(changes, defaultValues, applyChange)

describe('settings', () => {
  test('toggling a grid, labels, rings and the range line changes only those', () => {
    expect(
      applyAll(
        SettingsChange.ToggledGrid({ gridId: 'Gars' }),
        SettingsChange.ToggledGridLabels(),
        SettingsChange.ToggledRangeRings(),
        SettingsChange.ToggledRangeLine(),
      ),
    ).toEqual({
      ...defaultValues,
      grids: { ...defaultValues.grids, Gars: true },
      isGridLabelsVisible: false,
      isRangeRingsVisible: false,
      isRangeLineVisible: false,
    })
  })

  test('an unknown grid id changes nothing', () => {
    expect(applyAll(SettingsChange.ToggledGrid({ gridId: 'Nope' }))).toEqual(
      defaultValues,
    )
  })

  test('the selects set precision and ring options', () => {
    expect(
      applyAll(
        SettingsChange.SelectedMgrsPrecision({ precision: 5 }),
        SettingsChange.SelectedGarsPrecision({ precision: 5 }),
        SettingsChange.SelectedTileZoom({ zoom: 17 }),
        SettingsChange.SelectedRingSpacing({ spacing: '10' }),
        SettingsChange.SelectedRingUnit({ unit: 'NauticalMiles' }),
      ),
    ).toEqual({
      ...defaultValues,
      mgrsPrecision: 5,
      garsPrecision: 5,
      tileZoom: 17,
      ringSpacing: '10',
      ringUnit: 'NauticalMiles',
    })
  })

  test('choosing a base map and projection sets them', () => {
    expect(
      applyAll(
        SettingsChange.PickedBasemap({ basemap: 'Dark' }),
        SettingsChange.PickedProjection({ projection: 'Globe' }),
      ),
    ).toEqual({ ...defaultValues, basemap: 'Dark', projection: 'Globe' })
  })

  test('choosing a profile sets its grid toggles and distance unit', () => {
    expect(
      applyAll(
        SettingsChange.ToggledGrid({ gridId: 'Gars' }),
        SettingsChange.PickedProfile({ profile: 'Maritime' }),
      ),
    ).toEqual({
      ...defaultValues,
      profile: 'Maritime',
      grids: gridTogglesFor('Maritime'),
      ringUnit: 'NauticalMiles',
    })
  })

  test('settings saved before the tile zoom existed load with the default tile zoom', () => {
    const { tileZoom: _tileZoom, ...olderValues } = defaultValues
    const decoded = Schema.decodeSync(ValuesJsonString)(
      JSON.stringify({ ...olderValues, garsPrecision: 15 }),
    )
    expect(decoded.tileZoom).toBe(12)
    expect(decoded.garsPrecision).toBe(15)
  })

  test('settings saved before the range line existed load with it on', () => {
    const { isRangeLineVisible: _isRangeLineVisible, ...olderValues } =
      defaultValues
    const decoded = Schema.decodeSync(ValuesJsonString)(
      JSON.stringify(olderValues),
    )
    expect(decoded.isRangeLineVisible).toBe(true)
  })

  test('settings saved before profiles existed load with the Land profile', () => {
    const { profile: _profile, ...olderValues } = defaultValues
    const decoded = Schema.decodeSync(ValuesJsonString)(
      JSON.stringify({ ...olderValues, basemap: 'Dark' }),
    )
    expect(decoded.profile).toBe('Land')
    expect(decoded.basemap).toBe('Dark')
  })
})
