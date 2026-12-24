import { Data, Duration, Effect, Schema } from 'effect'
import { KeyValueStore } from 'effect/persistence'
import { Command } from 'effect/ui'

import { Camera, LatLon } from '../core/domain'
import { STORAGE_KEY, Values, ValuesJsonString } from '../settings/values'
import { AppMessage } from './message'
import { withState } from './url'

/**
 * Keep the cue and camera in the URL without adding history entries, so the link can be shared.
 * A URL that cannot be replaced only loses the shareable link, so a failure sends nothing.
 */
export class ReplaceUrl extends Command.Service<ReplaceUrl>()(
  'coordkit/ReplaceUrl',
  {
    args: {
      maybeCue: Schema.Option(LatLon.LatLon),
      maybeCamera: Schema.Option(Camera.Camera),
    },
  },
) {
  static readonly layer = this.toLayer(({ maybeCue, maybeCamera }) =>
    Effect.try(() => {
      const url = withState(window.location.href, maybeCue, maybeCamera)
      window.history.replaceState(window.history.state, '', url)
    }).pipe(Effect.ignore),
  )
}

/** Keep the settings for the next visit. A failed save only loses that; they still apply for this visit. */
export class SaveSettings extends Command.Service<SaveSettings>()(
  'coordkit/SaveSettings',
  { args: { values: Values }, mode: 'queue' },
) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      // NOTE: KeyValueStore is marked unstable in Effect 4.
      // @effect-diagnostics-next-line unstableApiUsage:off
      const store = yield* KeyValueStore.KeyValueStore
      return ({ values }) =>
        Schema.encodeEffect(ValuesJsonString)(values).pipe(
          Effect.flatMap(encoded => store.set(STORAGE_KEY, encoded)),
          Effect.ignore,
        )
    }),
  )
}

class GeolocationError extends Data.TaggedError('GeolocationError')<{
  readonly reason: string
}> {}

const LOCATION_TIMEOUT = Duration.seconds(10)
const LOCATION_MAX_AGE = Duration.seconds(30)

const locationErrorText = (error: GeolocationPositionError): string => {
  if (error.code === error.PERMISSION_DENIED) {
    return 'Location permission denied.'
  }
  if (error.code === error.TIMEOUT) {
    return 'Location timed out.'
  }
  return 'Location unavailable.'
}

const currentPosition = Effect.callback<GeolocationPosition, GeolocationError>(
  resume => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resume(
        Effect.fail(
          new GeolocationError({
            reason: 'This browser cannot share its location.',
          }),
        ),
      )
      return
    }
    navigator.geolocation.getCurrentPosition(
      position => resume(Effect.succeed(position)),
      error =>
        resume(
          Effect.fail(
            new GeolocationError({ reason: locationErrorText(error) }),
          ),
        ),
      {
        enableHighAccuracy: true,
        timeout: Duration.toMillis(LOCATION_TIMEOUT),
        maximumAge: Duration.toMillis(LOCATION_MAX_AGE),
      },
    )
  },
)

/**
 * Ask the browser for the device position. The browser asks the user for permission the first time.
 * `switch` interrupts an earlier request, so its late answer is never taken for the newer one.
 */
export class GetCurrentPosition extends Command.Service<GetCurrentPosition>()(
  'coordkit/GetCurrentPosition',
  { success: AppMessage, mode: 'switch' },
) {
  static readonly layer = this.toLayer(() =>
    currentPosition.pipe(
      Effect.match({
        onSuccess: ({ coords }) =>
          AppMessage.SucceededGetCurrentPosition({
            point: { lat: coords.latitude, lon: coords.longitude },
          }),
        onFailure: ({ reason }) =>
          AppMessage.FailedGetCurrentPosition({ reason }),
      }),
    ),
  )
}
