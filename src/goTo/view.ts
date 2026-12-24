import clsx from 'clsx'
import { Array, Option, pipe } from 'effect'
import { Button } from 'effect/ui/kit'

import type { H } from '@/definition'
import { AppMessage } from '@/message'

import { parsers } from '../core/systems/registry'
import * as Icon from '../views/ui/icon'
import { type GoToModel, GoToStatus } from './model'

const SEARCH_INPUT_ID = 'coordinate-search'
const DESCRIPTION_ID = `${SEARCH_INPUT_ID}-description`

const acceptedFormats = `Accepts ${pipe(
  parsers,
  Array.map(({ label }) => label),
  Array.join(', '),
)}.`

const statusTextView = (h: H, status: GoToStatus) =>
  GoToStatus.match(status, {
    Idle: () => undefined,
    Found: ({ kind, maybeCaution }) =>
      Option.match(maybeCaution, {
        onNone: () => h.span.class('text-ok').children(`Read as ${kind}`),
        onSome: caution => {
          const text = `${kind}: ${caution}`
          return h.span.class('text-warn').attr('title', text).children(text)
        },
      }),
    SearchFailed: ({ reason }) => h.span.class('text-danger').children(reason),
    Locating: () => h.span.class('text-muted').children('Finding you…'),
    LocateFailed: ({ reason }) => h.span.class('text-danger').children(reason),
  })

/** The search field and its status line; both search and "Find my location" report here. */
export const searchView = (h: H, { query, status }: GoToModel) =>
  h.form
    .on('submit', AppMessage.SubmittedSearch())
    .attr('autocomplete', 'off')
    .class('flex min-w-0 flex-1 items-center gap-1.5 2xl:flex-none')
    .children(
      h.span.class('flex min-w-0 flex-1 2xl:w-64 2xl:flex-none').children(
        h.label
          .class('sr-only')
          .attr('for', SEARCH_INPUT_ID)
          .children('Go to a coordinate (sets the cue)'),
        h.input
          .attrs({
            id: SEARCH_INPUT_ID,
            type: 'search',
            placeholder: 'Go to 51.5074, -0.1278 · 30UXC9935',
            spellcheck: 'false',
            'aria-describedby': DESCRIPTION_ID,
            'aria-invalid': status._tag === 'SearchFailed' ? 'true' : undefined,
          })
          .value(query)
          .on('input', ({ value }) => AppMessage.UpdatedQuery({ value }))
          .class(
            'min-w-0 flex-1 rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-xs text-ink outline-hidden placeholder:text-faint focus-visible:ring-2 focus-visible:ring-focus aria-invalid:border-danger [@media(hover:none)]:text-base',
          ),
        h.span
          .class('sr-only')
          .attr('id', DESCRIPTION_ID)
          .children(acceptedFormats),
      ),
      h.button
        .attr('type', 'submit')
        .class(
          'shrink-0 rounded-md bg-accent px-2.5 py-1 text-xs font-semibold text-white outline-hidden hover:bg-accent/90 focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-panel',
        )
        .children('Go'),
      h.span
        .attrs({ role: 'status', 'aria-live': 'polite' })
        .class('min-w-0 max-w-24 truncate text-xs sm:max-w-48')
        .children(statusTextView(h, status)),
    )

/** The "Find my location" button, shown with the toolbar's other icon buttons. */
export const locateButtonView = (h: H, { status }: GoToModel) =>
  Button(h, { onPress: AppMessage.ClickedFindMyLocation() })
    .attrs({
      'aria-label': 'Find my location',
      title: 'Find my location (sets the cue)',
    })
    .class(
      clsx(
        'ml-auto shrink-0 rounded-md p-1.5 text-muted outline-hidden hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-focus 2xl:order-last',
        { 'animate-pulse text-cue': status._tag === 'Locating' },
      ),
    )
    .children(Icon.locate(h))
