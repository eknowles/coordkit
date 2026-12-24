import { Schema } from 'effect'
import { UiSchema } from 'effect/ui'

/**
 * What the last attempt to go somewhere did. Search and "Find my location" share it, because
 * they share one status line and a new attempt of either kind replaces the last one.
 */
export const GoToStatus = UiSchema.TaggedEnum({
  Idle: {},
  Found: { kind: Schema.String, maybeCaution: Schema.Option(Schema.String) },
  SearchFailed: { reason: Schema.String },
  Locating: {},
  LocateFailed: { reason: Schema.String },
})
export type GoToStatus = typeof GoToStatus.Type

export const GoToModel = Schema.Struct({
  query: Schema.String,
  status: GoToStatus,
})
export type GoToModel = typeof GoToModel.Type

export const initialGoTo: GoToModel = { query: '', status: GoToStatus.Idle() }
