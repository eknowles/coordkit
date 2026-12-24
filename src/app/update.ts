import { Option } from 'effect'
import { UiStruct } from 'effect/ui'

import { type Camera, LatLon } from '../core/domain'
import { GoToStatus } from '../goTo/model'
import { type Destination, search } from '../goTo/search'
import * as CameraRequest from '../map/cameraRequest'
import { applyChange } from '../settings/change'
import { GetCurrentPosition, ReplaceUrl, SaveSettings } from './command'
import { AppDef } from './definition'
import { type AppModel, CursorState, MapState } from './model'

// CHANGES TO THE MODEL

const setStatus = (model: AppModel, status: GoToStatus): AppModel =>
  UiStruct.evolve(model, { goTo: UiStruct.evolve({ status }) })

/** The cue moved some other way than search, so the last search status no longer applies. */
const setCueByHand = (
  model: AppModel,
  maybePoint: Option.Option<LatLon.LatLon>,
): AppModel =>
  UiStruct.evolve(setStatus(model, GoToStatus.Idle()), {
    maybeCue: Option.map(maybePoint, LatLon.clampToWorld),
  })

const setCamera = (model: AppModel, camera: Camera.Camera): AppModel =>
  UiStruct.evolve(model, { maybeCamera: Option.some(camera) })

const cameraTarget = ({
  point,
  maybeBox,
}: Destination): CameraRequest.CameraTarget =>
  Option.match(maybeBox, {
    onNone: () => CameraRequest.CameraTarget.FlyTo({ point }),
    onSome: box => CameraRequest.CameraTarget.FitBox({ box }),
  })

/** Set the cue and ask the map for one animated move. Each request gets the next id, so the map can tell it is new. */
const goTo = (model: AppModel, destination: Destination): AppModel =>
  UiStruct.evolve(model, {
    maybeCue: Option.some(LatLon.clampToWorld(destination.point)),
    maybeCameraRequest: maybeRequest =>
      Option.some({
        id: Option.match(maybeRequest, {
          onNone: () => 0,
          onSome: ({ id }) => id + 1,
        }),
        target: cameraTarget(destination),
      }),
  })

// COMMANDS

/** Write the cue and camera as this Model has them, so pass the Model after the change. */
const replaceUrl = ({ maybeCue, maybeCamera }: AppModel) =>
  ReplaceUrl.make({ maybeCue, maybeCamera })

const isLocating = (model: AppModel): boolean =>
  model.goTo.status._tag === 'Locating'

// UPDATE

export const update = AppDef.update({
  LoadedMap: $ => $.evolve({ mapState: MapState.Ready() }),

  FailedLoadMap: ($, { reason }) =>
    $.evolve({ mapState: MapState.Failed({ reason }) }),

  MovedMap: ($, { camera }) => {
    const next = setCamera($.model, camera)
    return $.set(next).run(replaceUrl(next))
  },

  MovedCursor: ($, { point }) =>
    $.evolve({
      cursor: CursorState.OnMap({ point: LatLon.clampToWorld(point) }),
    }),

  LeftMap: $ =>
    $.evolve({
      cursor: cursor =>
        cursor._tag === 'OnMap'
          ? CursorState.OffMap({ point: cursor.point })
          : cursor,
    }),

  ClickedMap: ($, { point }) => {
    const next = setCueByHand($.model, Option.some(point))
    return $.set(next).run(replaceUrl(next))
  },

  ClickedClearCue: $ => {
    const next = setCueByHand($.model, Option.none())
    return $.set(next).run(replaceUrl(next))
  },

  UpdatedLayout: ($, { layout }) => $.evolve({ layout }),

  UpdatedPointer: ($, { pointer }) => $.evolve({ pointer }),

  ChangedSettings: ($, { change }) => {
    const settings = applyChange($.model.settings, change)
    return $.evolve({ settings }).run(SaveSettings.make({ values: settings }))
  },

  UpdatedQuery: ($, { value }) =>
    $.evolve({ goTo: { query: value, status: GoToStatus.Idle() } }),

  SubmittedSearch: $ => {
    const { status, maybeDestination } = search($.model.goTo.query)
    const reported = setStatus($.model, status)
    return Option.match(maybeDestination, {
      onNone: () => $.set(reported),
      onSome: destination => {
        const next = goTo(reported, destination)
        return $.set(next).run(replaceUrl(next))
      },
    })
  },

  ClickedFindMyLocation: $ =>
    isLocating($.model)
      ? $.model
      : $.set(setStatus($.model, GoToStatus.Locating())).run(
          GetCurrentPosition.make(),
        ),

  // NOTE: typing, a search or a map click ends the wait, so an answer after that is ignored.
  SucceededGetCurrentPosition: ($, { point }) => {
    if (!isLocating($.model)) {
      return $.model
    }
    const next = goTo(setStatus($.model, GoToStatus.Idle()), {
      point,
      maybeBox: Option.none(),
    })
    return $.set(next).run(replaceUrl(next))
  },

  FailedGetCurrentPosition: ($, { reason }) =>
    isLocating($.model)
      ? $.set(setStatus($.model, GoToStatus.LocateFailed({ reason })))
      : $.model,
})
