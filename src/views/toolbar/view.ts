import { Collapsible } from 'effect/ui/kit'

import type { H } from '@/definition'
import type { AppModel } from '@/model'

import * as GoTo from '../../goTo/view'
import * as Settings from '../../settings/view'
import * as Icon from '../ui/icon'

export const REPOSITORY_URL = 'https://github.com/eknowles/coordkit'

const githubLinkView = (h: H) =>
  h.a
    .attrs({
      href: REPOSITORY_URL,
      target: '_blank',
      rel: 'noopener noreferrer',
      'aria-label': 'CoordKit source on GitHub (opens in a new tab)',
      title: 'Source on GitHub',
    })
    .class(
      'shrink-0 rounded-md p-1.5 text-muted outline-hidden hover:bg-ink/10 hover:text-ink focus-visible:ring-2 focus-visible:ring-focus 2xl:order-last',
    )
    .children(Icon.github(h))

/**
 * Wide screens: one row. Narrower screens: brand, search and the icon buttons on top, then the
 * overlay toggles in a strip that scrolls sideways. The two wrappers dissolve (`2xl:contents`) on
 * wide screens so every control joins the single row. Compact screens add the settings button
 * and, under the toggles, the settings strip; wider layouts show settings beside the map.
 * Collapsible wraps the whole toolbar because it ties that button to that strip.
 */
export const view = (h: H, model: AppModel) => {
  const isCompact = model.layout === 'Compact'
  return Collapsible(h, {
    props: { open: model.settings.isPanelOpen },
    onEmit: {
      Toggled: ({ open }) => Settings.toggledPanel(open),
      Settled: () => undefined,
    },
    view: parts =>
      h.header
        .class(
          'flex shrink-0 flex-col gap-2 border-b border-line bg-panel px-3 py-2 2xl:flex-row 2xl:items-center 2xl:gap-x-3',
        )
        .children(
          h.div
            .class('flex items-center gap-2 2xl:contents')
            .children(
              h.h1
                .class('shrink-0')
                .attr('title', 'CoordKit')
                .children(
                  Icon.logo(h),
                  h.span.class('sr-only').children('CoordKit'),
                ),
              GoTo.searchView(h, model.goTo),
              GoTo.locateButtonView(h, model.goTo),
              isCompact &&
                parts
                  .trigger(Settings.panelButton(h))
                  .children(Icon.settings(h)),
              githubLinkView(h),
            ),
          h.div
            .class(
              '-mx-3 flex items-center gap-3 overflow-x-auto px-3 [scrollbar-width:none] 2xl:contents [&::-webkit-scrollbar]:hidden',
            )
            .children(Settings.togglesView(h, model.settings)),
          // NOTE: a closed panel leaves the page, so this wrapper keeps the header's gap; without it
          // the header would jump by that gap when the closing animation ends.
          isCompact &&
            h.div.children(
              parts
                .panel(Settings.compactPanel(h))
                ?.children(Settings.compactFieldsView(h, model.settings)),
            ),
        ),
  })
}
