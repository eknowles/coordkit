import { Effect, type Scope } from 'effect'

/** Run one test's steps, and close its Scope so the end checks of a Story or Play run too. */
export const run = <A, E>(
  effect: Effect.Effect<A, E, Scope.Scope>,
): Promise<A> => Effect.runPromise(Effect.scoped(effect))
