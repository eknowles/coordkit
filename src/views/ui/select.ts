import { Array, Option, pipe } from 'effect'
import type { Html } from 'effect/ui/html'

export type SelectOption<A> = Readonly<{ value: A; label: string }>

export type Options<A, M> = Readonly<{
  id: string
  label: string
  current: A
  options: Array.NonEmptyReadonlyArray<SelectOption<A>>
  onSelect: (value: A) => M
}>

const decode = <A extends string | number>(
  options: Array.NonEmptyReadonlyArray<SelectOption<A>>,
  value: string,
): A =>
  pipe(
    options,
    Array.findFirst(option => String(option.value) === value),
    Option.getOrElse(() => Array.headNonEmpty(options)),
  ).value

/** A select with its label on top, and typed option values; the DOM only ever sees their string form. */
export const Select = <A extends string | number, M>(
  h: Html.H<M>,
  { id, label, current, options, onSelect }: Options<A, M>,
) =>
  h.div.class('grid gap-1').children(
    h.label
      .class('text-[11px] font-medium text-faint')
      .attr('for', id)
      .children(label),
    h.select
      .class(
        'ck-select w-full rounded-md border border-line bg-surface py-1 pl-2 text-xs text-ink outline-hidden hover:border-faint focus-visible:ring-2 focus-visible:ring-focus [@media(hover:none)]:text-base',
      )
      .attr('id', id)
      .value(String(current))
      .on('change', ({ value }) => onSelect(decode(options, value)))
      .children(
        Array.map(options, option =>
          h.option.attr('value', String(option.value)).children(option.label),
        ),
      ),
  )
