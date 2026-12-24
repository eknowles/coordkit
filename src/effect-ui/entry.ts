// @effect-diagnostics experimentalApiUsage:off
import { Effect, Layer, Option } from 'effect'
import { BrowserHost } from 'effect/ui/html'

import { readCamera, readCueQuery } from '@/url'
import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import 'maplibre-gl/dist/maplibre-gl.css'

import '../app/styles.css'
import { parseCoordinate } from '../core/systems/registry'
import { defineMapElement } from '../map/element'
import { App } from './app'

defineMapElement()

const Main = Layer.suspend(() => {
  const root = document.getElementById('root')
  if (root === null) {
    return Layer.empty
  }
  const { href } = window.location
  return BrowserHost.mount(
    App,
    {
      maybeCue: Option.map(
        Option.flatMap(readCueQuery(href), parseCoordinate),
        ({ point }) => point,
      ),
      maybeCamera: readCamera(href),
    },
    root,
  )
})

Effect.runFork(Layer.launch(Main))
