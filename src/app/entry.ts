import { Effect, Layer } from 'effect'
import { BrowserHost } from 'effect/ui/html'

import '@fontsource-variable/inter'
import '@fontsource-variable/jetbrains-mono'
import 'maplibre-gl/dist/maplibre-gl.css'

import './styles.css'
import { BrowserKeyValueStore } from '@effect/platform-browser'

import { defineMapElement } from '../map/element'
import { App } from './app'
import { readProps } from './startup'

defineMapElement()

const mount = (root: HTMLElement) =>
  Layer.unwrap(
    Effect.map(readProps, props => BrowserHost.mount(App, props, root)),
  )

const root = document.getElementById('root')
if (root !== null) {
  mount(root).pipe(
    // NOTE: the key-value store is marked unstable in Effect 4.
    // @effect-diagnostics-next-line unstableApiUsage:off
    Layer.provide(BrowserKeyValueStore.layerLocalStorage),
    Layer.launch,
    Effect.runFork,
  )
}
