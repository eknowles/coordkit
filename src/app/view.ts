import * as MapView from '../map/view'
import * as Settings from '../settings/view'
import * as Readout from '../views/readout'
import * as Toolbar from '../views/toolbar'
import { AppDef } from './definition'

export const view = AppDef.view((h, model) =>
  h.div
    .class('flex h-dvh w-screen flex-col bg-surface text-ink')
    .children(
      Toolbar.view(h, model),
      h.div
        .class('flex min-h-0 flex-1')
        .children(
          h.main
            .class('relative min-h-0 min-w-0 flex-1 overflow-hidden')
            .children(
              MapView.view(h, model),
              MapView.crosshairView(h, model),
              MapView.errorView(h, model),
              model.layout === 'Compact' && Readout.sheetView(h, model),
            ),
          model.layout === 'Wide' && Settings.sidePanelView(h, model.settings),
        ),
      model.layout === 'Wide' && Readout.tableView(h, model),
    ),
)
