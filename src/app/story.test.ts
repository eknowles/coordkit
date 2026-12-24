import { Effect, Option } from 'effect'
import { Component, UiStruct } from 'effect/ui'
import { Story } from 'effect/ui/testing'
import { describe, expect, test } from 'vitest'

import { GoToStatus } from '../goTo/model'
import { CameraTarget } from '../map/cameraRequest'
import { SettingsChange } from '../settings/change'
import {
  london,
  londonCamera,
  newYork,
  readyModel,
  wideProps,
} from '../test/fixture'
import { run } from '../test/run'
import { AppNoDeps } from './app'
import { GetCurrentPosition, ReplaceUrl, SaveSettings } from './command'
import { AppMessage } from './message'
import { type AppModel, CursorState, MapState } from './model'

type AppStory = Story.Steps<typeof AppNoDeps>

/** One story from a given Model. The end of the Scope fails the test if a Command is left pending. */
const story = (model: AppModel, steps: (story: AppStory) => void) =>
  run(
    Effect.map(Story.make(AppNoDeps, wideProps), start =>
      steps(start.given(model)),
    ),
  )

describe('map lifecycle', () => {
  const loadingModel = UiStruct.evolve(readyModel, {
    mapState: MapState.Loading(),
  })

  test('LoadedMap marks the map ready without Commands', () =>
    story(loadingModel, s => {
      s.send(AppMessage.LoadedMap())
      expect(s.model.mapState).toEqual(MapState.Ready())
      expect(s.pending).toEqual([])
    }))

  test('FailedLoadMap records the reason', () =>
    story(loadingModel, s => {
      s.send(AppMessage.FailedLoadMap({ reason: 'No WebGL' }))
      expect(s.model.mapState).toEqual(MapState.Failed({ reason: 'No WebGL' }))
    }))

  test('MovedMap keeps the camera and writes it to the URL', () =>
    story(readyModel, s => {
      const moved = { ...londonCamera, zoom: 11, bearing: 15 }
      s.send(AppMessage.MovedMap({ camera: moved }))
        .expectExact(
          ReplaceUrl.make({
            maybeCue: Option.none(),
            maybeCamera: Option.some(moved),
          }),
        )
        .resolve(ReplaceUrl, Component.noop)
      expect(s.model.maybeCamera).toEqual(Option.some(moved))
    }))
})

describe('cursor', () => {
  test('MovedCursor tracks the cursor and LeftMap keeps its last position', () =>
    story(readyModel, s => {
      s.send(AppMessage.MovedCursor({ point: london }))
      expect(s.model.cursor).toEqual(CursorState.OnMap({ point: london }))
      s.send(AppMessage.LeftMap())
      expect(s.model.cursor).toEqual(CursorState.OffMap({ point: london }))
      s.send(AppMessage.LeftMap())
      expect(s.model.cursor).toEqual(CursorState.OffMap({ point: london }))
    }))

  test('LeftMap before any movement stays idle', () =>
    story(readyModel, s => {
      s.send(AppMessage.LeftMap())
      expect(s.model.cursor).toEqual(CursorState.Idle())
    }))

  test('MovedCursor wraps the longitude', () =>
    story(readyModel, s => {
      s.send(AppMessage.MovedCursor({ point: { lat: 10, lon: 190 } }))
      expect(s.model.cursor).toEqual(
        CursorState.OnMap({ point: { lat: 10, lon: -170 } }),
      )
    }))
})

describe('cue', () => {
  test('ClickedMap sets the cue and writes it to the URL with the camera', () =>
    story(readyModel, s => {
      s.send(AppMessage.ClickedMap({ point: london }))
        .expectExact(
          ReplaceUrl.make({
            maybeCue: Option.some(london),
            maybeCamera: Option.some(londonCamera),
          }),
        )
        .resolve(ReplaceUrl, Component.noop)
      expect(s.model.maybeCue).toEqual(Option.some(london))
    }))

  test('ClickedMap clears a stale search status', () =>
    story(readyModel, s => {
      s.send(AppMessage.UpdatedQuery({ value: 'nowhere' }))
      s.send(AppMessage.SubmittedSearch())
      expect(s.model.goTo.status._tag).toBe('SearchFailed')
      s.send(AppMessage.ClickedMap({ point: london })).resolve(
        ReplaceUrl,
        Component.noop,
      )
      expect(s.model.goTo.status).toEqual(GoToStatus.Idle())
    }))

  test('ClickedClearCue removes the cue from the Model and the URL', () =>
    story(UiStruct.evolve(readyModel, { maybeCue: Option.some(london) }), s => {
      s.send(AppMessage.ClickedClearCue())
        .expectExact(
          ReplaceUrl.make({
            maybeCue: Option.none(),
            maybeCamera: Option.some(londonCamera),
          }),
        )
        .resolve(ReplaceUrl, Component.noop)
      expect(s.model.maybeCue).toEqual(Option.none())
    }))
})

describe('search', () => {
  test('a point search sets the cue and flies the map there', () =>
    story(readyModel, s => {
      const point = { lat: 51.5, lon: -0.12 }
      s.send(AppMessage.UpdatedQuery({ value: '51.5, -0.12' }))
      s.send(AppMessage.SubmittedSearch()).resolve(ReplaceUrl, Component.noop)
      expect(s.model.maybeCue).toEqual(Option.some(point))
      expect(s.model.maybeCameraRequest).toEqual(
        Option.some({ id: 0, target: CameraTarget.FlyTo({ point }) }),
      )
      expect(s.model.goTo.status).toEqual(
        GoToStatus.Found({ kind: 'DD', maybeCaution: Option.none() }),
      )
    }))

  test('a cell search fits the map to the cell, and each request gets a new id', () =>
    story(readyModel, s => {
      s.send(AppMessage.UpdatedQuery({ value: '361HN37' }))
      s.send(AppMessage.SubmittedSearch()).resolve(ReplaceUrl, Component.noop)
      s.send(AppMessage.SubmittedSearch()).resolve(ReplaceUrl, Component.noop)
      const request = Option.getOrThrow(s.model.maybeCameraRequest)
      expect(request.id).toBe(1)
      expect(request.target._tag).toBe('FitBox')
    }))

  test('a failed search moves nothing, and typing again clears its status', () =>
    story(readyModel, s => {
      s.send(AppMessage.SubmittedSearch())
      expect(s.pending).toEqual([])
      expect(s.model.maybeCue).toEqual(Option.none())
      expect(s.model.goTo.status).toEqual(
        GoToStatus.SearchFailed({ reason: 'Enter a coordinate' }),
      )
      s.send(AppMessage.UpdatedQuery({ value: '51' }))
      expect(s.model.goTo).toEqual({ query: '51', status: GoToStatus.Idle() })
    }))
})

describe('find my location', () => {
  test('sets the cue at the device position and moves the map there', () =>
    story(readyModel, s => {
      s.send(AppMessage.ClickedFindMyLocation())
      expect(s.model.goTo.status).toEqual(GoToStatus.Locating())
      s.resolve(
        GetCurrentPosition,
        AppMessage.SucceededGetCurrentPosition({ point: newYork }),
      ).resolve(ReplaceUrl, Component.noop)
      expect(s.model.goTo.status).toEqual(GoToStatus.Idle())
      expect(s.model.maybeCue).toEqual(Option.some(newYork))
      expect(Option.isSome(s.model.maybeCameraRequest)).toBe(true)
    }))

  test('reports why the location is unavailable', () =>
    story(readyModel, s => {
      const reason = 'Location permission denied.'
      s.send(AppMessage.ClickedFindMyLocation()).resolve(
        GetCurrentPosition,
        AppMessage.FailedGetCurrentPosition({ reason }),
      )
      expect(s.model.goTo.status).toEqual(GoToStatus.LocateFailed({ reason }))
      expect(s.model.maybeCue).toEqual(Option.none())
    }))

  test('a second click while locating does not ask again', () =>
    story(
      UiStruct.evolve(readyModel, {
        goTo: { query: '', status: GoToStatus.Locating() },
      }),
      s => {
        s.send(AppMessage.ClickedFindMyLocation())
        expect(s.pending).toEqual([])
      },
    ))

  test('an answer that arrives after the user typed is ignored', () =>
    story(readyModel, s => {
      s.send(AppMessage.ClickedFindMyLocation())
      s.send(AppMessage.UpdatedQuery({ value: '5' }))
      const before = s.model
      s.resolve(
        GetCurrentPosition,
        AppMessage.SucceededGetCurrentPosition({ point: newYork }),
      )
      expect(s.model).toEqual(before)
      s.send(AppMessage.FailedGetCurrentPosition({ reason: 'Timed out' }))
      expect(s.model).toEqual(before)
    }))
})

describe('settings', () => {
  test('a change is applied and saved', () =>
    story(readyModel, s => {
      const settings = { ...readyModel.settings, isGridLabelsVisible: false }
      s.send(
        AppMessage.ChangedSettings({
          change: SettingsChange.ToggledGridLabels(),
        }),
      )
        .expectExact(SaveSettings.make({ values: settings }))
        .resolve(SaveSettings, Component.noop)
      expect(s.model.settings).toEqual(settings)
    }))
})

describe('viewport', () => {
  test('layout and pointer follow the media queries', () =>
    story(readyModel, s => {
      s.send(AppMessage.UpdatedLayout({ layout: 'Compact' }))
      s.send(AppMessage.UpdatedPointer({ pointer: 'Touch' }))
      expect(s.model.layout).toBe('Compact')
      expect(s.model.pointer).toBe('Touch')
    }))
})
