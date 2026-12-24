import { Option } from 'effect'
import type { View } from 'effect/ui'
import { Button } from 'effect/ui/kit'

import type { H } from '@/definition'
import { AppMessage } from '@/message'
import { type AppModel, CursorState } from '@/model'

import type { LatLon } from '../../core/domain'
import * as Icon from '../ui/icon'

export type CellTone = 'Live' | 'Stale' | 'Cue'

/**
 * One position the readout reports. Each row says where its position comes from and how its
 * cells look; the columns (one per coordinate system) are in columns.ts.
 */
export type ReadoutRow = Readonly<{
  id: 'Cursor' | 'Cue'
  label: string
  iconView: (h: H) => View.Input<AppMessage>
  /** Whether the row applies at all; a touch screen's cursor only measures from the cue. */
  isAvailable: (model: AppModel) => boolean
  point: (model: AppModel) => Option.Option<LatLon.LatLon>
  tone: (model: AppModel) => CellTone
  actionView: (h: H, model: AppModel) => View.Input<AppMessage>
}>

const cursorRow: ReadoutRow = {
  id: 'Cursor',
  label: 'Cursor',
  iconView: Icon.cross,
  isAvailable: model =>
    model.pointer === 'Hover' || Option.isSome(model.maybeCue),
  point: model =>
    CursorState.match(model.cursor, {
      Idle: () => Option.none(),
      OnMap: ({ point }) => Option.some(point),
      OffMap: ({ point }) => Option.some(point),
    }),
  tone: model => (model.cursor._tag === 'OnMap' ? 'Live' : 'Stale'),
  actionView: () => undefined,
}

const cueRow: ReadoutRow = {
  id: 'Cue',
  label: 'Cue',
  iconView: Icon.cue,
  isAvailable: () => true,
  point: model => model.maybeCue,
  tone: () => 'Cue',
  actionView: (h, model) =>
    Option.isSome(model.maybeCue) &&
    Button(h, { onPress: AppMessage.ClickedClearCue() })
      .attrs({ 'aria-label': 'Clear the cue', title: 'Clear the cue' })
      .class(
        'ml-auto min-h-6 min-w-6 rounded px-1 text-faint outline-hidden hover:text-ink focus-visible:ring-2 focus-visible:ring-focus',
      )
      .children('×'),
}

export const rows: ReadonlyArray<ReadoutRow> = [cursorRow, cueRow]

export const availableRows = (model: AppModel): ReadonlyArray<ReadoutRow> =>
  rows.filter(row => row.isAvailable(model))
