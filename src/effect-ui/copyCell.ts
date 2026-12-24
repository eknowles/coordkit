// NOTE: every effect/ui API is experimental in Effect 4.2; the trial uses them on purpose.
// @effect-diagnostics experimentalApiUsage:off
import clsx from 'clsx'
import { Data, Duration, Effect, Schema } from 'effect'
import { Command, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Button } from 'effect/ui/kit'

export const CopyCellProps = Schema.Struct({
  text: Schema.String,
  ariaLabel: Schema.String,
  lines: Schema.Tuple([Schema.String, Schema.String]),
  toneClass: Schema.String,
})

/** Each cell is its own instance, so its Model is only its own feedback. */
export const Feedback = UiSchema.TaggedEnum({
  Idle: {},
  Copied: {},
  Failed: {},
})
export type Feedback = typeof Feedback.Type

export const CopyCellModel = Schema.Struct({ feedback: Feedback })

export const CopyCellMessage = UiSchema.TaggedEnum({
  ClickedCopy: {},
  SucceededCopyText: {},
  FailedCopyText: {},
  CompletedWaitBeforeHidingFeedback: {},
})

class ClipboardRefusedError extends Data.TaggedError('ClipboardRefusedError')<{
  readonly cause: unknown
}> {}

export const CopyText = Command.make(
  'CopyText',
  { args: { text: Schema.String } },
  ({ text }) =>
    Effect.tryPromise({
      try: () => navigator.clipboard.writeText(text),
      catch: cause => new ClipboardRefusedError({ cause }),
    }).pipe(
      Effect.match({
        onSuccess: () => CopyCellMessage.SucceededCopyText(),
        onFailure: () => CopyCellMessage.FailedCopyText(),
      }),
    ),
)

const FEEDBACK_DURATION = Duration.millis(1200)

/** `switch` interrupts the wait of an earlier copy, so it cannot hide the feedback of a later one. */
export const WaitBeforeHidingFeedback = Command.make(
  'WaitBeforeHidingFeedback',
  { mode: 'switch' },
  () =>
    Effect.sleep(FEEDBACK_DURATION).pipe(
      Effect.as(CopyCellMessage.CompletedWaitBeforeHidingFeedback()),
    ),
)

const feedbackText = Feedback.match({
  Idle: () => '',
  Copied: () => 'Copied',
  Failed: () => 'Copy failed',
})

/** One readout cell: shows a reading, copies it on click, and announces the result. */
export const CopyCell = Html.component({
  name: 'CopyCell',
  props: CopyCellProps,
  model: CopyCellModel,
  message: CopyCellMessage,
}).make({
  init: () => ({ feedback: Feedback.Idle() }),
  update: {
    ClickedCopy: $ => $.run(CopyText.make({ text: $.props.text })),
    SucceededCopyText: $ =>
      $.evolve({ feedback: Feedback.Copied() }).run(
        WaitBeforeHidingFeedback.make(),
      ),
    FailedCopyText: $ =>
      $.evolve({ feedback: Feedback.Failed() }).run(
        WaitBeforeHidingFeedback.make(),
      ),
    CompletedWaitBeforeHidingFeedback: $ =>
      $.evolve({ feedback: Feedback.Idle() }),
  },
  view: (h, { feedback }) => {
    const { props } = h
    const [reading, detail] = props.lines
    return h.span.class('block').children(
      Button(h, { onPress: CopyCellMessage.ClickedCopy() })
        .attr('aria-label', props.ariaLabel)
        .attr('title', `Copy ${props.text}`)
        .class(
          clsx(
            'block w-full whitespace-nowrap px-3 py-1 text-left leading-5 outline-hidden hover:bg-ink/5 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus',
            props.toneClass,
          ),
        )
        .children(
          h.span.class('block').children(reading),
          feedback._tag === 'Idle'
            ? h.span.class('block opacity-80').children(detail)
            : h.span
                .class(
                  clsx(
                    'block',
                    feedback._tag === 'Copied' ? 'text-ok' : 'text-danger',
                  ),
                )
                .children(feedbackText(feedback)),
        ),
      h.span
        .attr('role', 'status')
        .attr('aria-live', 'polite')
        .class('sr-only')
        .children(feedbackText(feedback)),
    )
  },
})
