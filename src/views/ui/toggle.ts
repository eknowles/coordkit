import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import { Switch } from 'effect/ui/kit'

export type Options<M> = Readonly<{
  id: string
  label: string
  description: string
  isOn: boolean
  onToggle: M
  swatch?: View.Input<M>
}>

const CHIP_CLASS = [
  'flex shrink-0 cursor-pointer select-none items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-xs outline-hidden',
  'transition-colors duration-100 motion-reduce:transition-none',
  'border-transparent text-faint hover:border-line/40 hover:bg-ink/5 hover:text-ink',
  'data-[checked]:border-line data-[checked]:bg-ink/10 data-[checked]:text-ink data-[checked]:hover:bg-ink/20',
  'active:bg-ink/25 data-[checked]:active:bg-ink/25',
  'focus-visible:ring-2 focus-visible:ring-focus',
  '[@media(hover:none)]:py-1.5',
].join(' ')

/**
 * An on/off chip for the toolbar, built on Switch: screen readers announce "MGRS, switch, on".
 * The whole chip is the switch button, so the swatch, the label and the padding all toggle it.
 */
export const Toggle = <M>(
  h: Html.H<M>,
  { id, label, description, isOn, onToggle, swatch }: Options<M>,
) =>
  Switch(h, {
    props: { checked: isOn },
    onToggle: () => onToggle,
    view: parts =>
      h.span.class('flex shrink-0').children(
        parts
          .root(
            h.button.class(CHIP_CLASS).attrs({
              id,
              title: description,
              'aria-describedby': `${id}-description`,
            }),
          )
          .children(swatch, h.span(label)),
        h.span
          .class('sr-only')
          .attr('id', `${id}-description`)
          .children(description),
      ),
  })
