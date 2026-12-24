import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'

import { Camera, LatLon, Viewport } from '../core/domain'
import { SettingsChange } from '../settings/change'

export const AppMessage = UiSchema.TaggedEnum({
  LoadedMap: {},
  FailedLoadMap: { reason: Schema.String },
  MovedMap: { camera: Camera.Camera },
  MovedCursor: { point: LatLon.LatLon },
  LeftMap: {},
  ClickedMap: { point: LatLon.LatLon },
  ClickedClearCue: {},
  UpdatedLayout: { layout: Viewport.Layout },
  UpdatedPointer: { pointer: Viewport.Pointer },
  ChangedSettings: { change: SettingsChange },
  UpdatedQuery: { value: Schema.String },
  SubmittedSearch: {},
  ClickedFindMyLocation: {},
  SucceededGetCurrentPosition: { point: LatLon.LatLon },
  FailedGetCurrentPosition: { reason: Schema.String },
})
export type AppMessage = typeof AppMessage.Type
