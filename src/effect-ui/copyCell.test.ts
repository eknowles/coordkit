// @effect-diagnostics experimentalApiUsage:off
import { Effect } from 'effect'
import { HtmlLocator, HtmlScene } from 'effect/ui/html/testing'
import { Locator } from 'effect/ui/testing'
import { describe, test } from 'vitest'

import {
  CopyCell,
  CopyCellMessage,
  CopyText,
  WaitBeforeHidingFeedback,
} from './copyCell'

const props = {
  text: '30U XC 99 35',
  ariaLabel: 'Cue MGRS: 30U XC 99 35. Copy',
  lines: ['30U XC', '99 35'] as const,
  toneClass: 'text-cue',
}

const cell = HtmlLocator.role('button', { name: props.ariaLabel })
const status = HtmlLocator.role('status')

const run = <A, E>(effect: Effect.Effect<A, E, never>) =>
  Effect.runPromise(effect)

describe('Effect UI copy cell', () => {
  test('a successful copy shows "Copied" until the wait ends', () =>
    run(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* HtmlScene.make(CopyCell, props)
          scene
            .click(cell)
            .expectExact(CopyText.make({ text: props.text }))
            .resolve(CopyText, CopyCellMessage.SucceededCopyText())
            .expect(status)
            .toHaveText('Copied')
            .resolve(
              WaitBeforeHidingFeedback,
              CopyCellMessage.CompletedWaitBeforeHidingFeedback(),
            )
            .expect(status)
            .toHaveText('')
            .expect(Locator.text('99 35', { exact: true }))
            .toExist()
        }),
      ),
    ))

  test('a refused copy shows "Copy failed"', () =>
    run(
      Effect.scoped(
        Effect.gen(function* () {
          const scene = yield* HtmlScene.make(CopyCell, props)
          scene
            .click(cell)
            .resolve(CopyText, CopyCellMessage.FailedCopyText())
            .expect(status)
            .toHaveText('Copy failed')
            .resolve(
              WaitBeforeHidingFeedback,
              CopyCellMessage.CompletedWaitBeforeHidingFeedback(),
            )
            .expect(status)
            .toHaveText('')
        }),
      ),
    ))
})
