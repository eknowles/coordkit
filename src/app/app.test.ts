import { Effect, Layer, Option } from 'effect'
import { KeyValueStore } from 'effect/persistence'
import { HtmlLocator, HtmlPlay, TestMediaQueries } from 'effect/ui/html/testing'
import { Locator, TestHost } from 'effect/ui/testing'
import { describe, expect, test } from 'vitest'

import { CopyCellMessage } from '../components/copyCell'
import { Viewport } from '../core/domain'
import { formatters, grids } from '../core/systems/registry'
import { CoordkitMap } from '../map/view'
import { STORAGE_KEY } from '../settings/values'
import { type Options, startApp, testPage } from '../test/app'
import { london, londonCamera, newYork, wideProps } from '../test/fixture'
import { run } from '../test/run'
import { App } from './app'
import { AppMessage } from './message'
import type { AppProps } from './model'

const { role, label } = HtmlLocator
const text = (value: string) => Locator.text(value, { exact: true })

const map = Locator.tag('coordkit-map')
const cueMgrsCell = role('button', { name: /^Cue MGRS: 30U XC/ })
const searchField = label('Go to a coordinate (sets the cue)')
const settingsButton = role('button', { name: 'Map settings' })

const cueProps: AppProps = {
  ...wideProps,
  maybeCueQuery: Option.some(`${london.lat}, ${london.lon}`),
}
const compactTouchProps: AppProps = {
  ...cueProps,
  layout: 'Compact',
  pointer: 'Touch',
}

type Started = Effect.Success<ReturnType<typeof startApp>>

/** Mount the whole app and run one test's steps on it. */
const play = <E>(
  props: AppProps,
  steps: (app: Started) => Effect.Effect<void, E, TestPage>,
  options?: Options,
) =>
  run(
    Effect.flatMap(startApp(props, options), steps).pipe(
      Effect.provide(testPage),
    ),
  )

type TestPage = TestHost.TestHost | TestMediaQueries.TestMediaQueries

describe('map', () => {
  test('a click on the map sets the cue and the URL', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play, urls }) {
        yield* play
          .expect(role('region', { name: /^Map\. Click to set the cue/ }))
          .toExist()
        yield* play.fireElement(CoordkitMap, map, 'map-clicked', london)
        yield* play.expect(cueMgrsCell).toExist()
        expect(urls).toEqual([
          {
            maybeCue: Option.some(london),
            maybeCamera: Option.some(londonCamera),
          },
        ])
      }),
    ))

  test('the cursor row follows the pointer over the map, and stays when it leaves', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        const cell = role('button', { name: /^Cursor MGRS: 18T WL/ })
        yield* play.fireElement(CoordkitMap, map, 'cursor-moved', newYork)
        yield* play.expect(cell).toExist()
        yield* play.fireElement(CoordkitMap, map, 'cursor-left', {})
        yield* play.expect(cell).toExist()
      }),
    ))

  test('a map that cannot start shows why', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.fireElement(CoordkitMap, map, 'map-failed', {
          reason: 'WebGL is not supported',
        })
        yield* play.expect(role('alert')).toExist()
        yield* play.expect(text('WebGL is not supported')).toExist()
      }),
    ))
})

describe('readout', () => {
  test('has a column for every registered formatter, and names the datum once', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play }) {
        for (const formatter of formatters) {
          yield* play
            .expect(role('columnheader', { name: formatter.label }))
            .toExist()
        }
        yield* play.expect(text('WGS 84')).toHaveCount(1)
      }),
    ))

  test('copies a reading on click and says so', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play, copied }) {
        yield* play.click(cueMgrsCell)
        yield* play.expect(cueMgrsCell).toHaveText(/Copied/)
        expect(copied).toHaveLength(1)
        expect(copied[0]).toMatch(/^30U XC/)
      }),
    ))

  test('gives the range and bearing from the cue, in the units of the profile', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play, copied }) {
        const range = role('button', { name: /^Cursor from cue/ })
        yield* play.expect(role('columnheader', { name: 'From cue' })).toExist()
        yield* play.expect(range).toBeAbsent()
        yield* play.fireElement(CoordkitMap, map, 'cursor-moved', {
          lat: 51.55,
          lon: -0.05,
        })
        yield* play.expect(range).toHaveText(/km · \d{4} mil G/)
        yield* play.click(role('radio', { name: 'Maritime' }))
        yield* play.expect(range).toHaveText(/NM · \d{3}\.\d° T/)
        yield* play.click(range)
        expect(copied[0]).toMatch(/^\d\.\d\d NM, \d{3}\.\d° T$/)
      }),
    ))

  test('has no range and bearing column without a cue', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.expect(text('From cue')).toBeAbsent()
      }),
    ))

  test('says when the clipboard refuses a copy', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(cueMgrsCell)
        yield* play.expect(cueMgrsCell).toHaveText(/Copy failed/)
      }),
      { copyResult: CopyCellMessage.FailedCopyText() },
    ))

  test('clearing the cue empties the cue row', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(role('button', { name: 'Clear the cue' }))
        yield* play.expect(cueMgrsCell).toBeAbsent()
      }),
    ))
})

describe('overlay toggles', () => {
  test('lists a switch for every registered grid, labels, rings and the range line', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        for (const name of [
          ...grids.map(grid => grid.label),
          'Labels',
          'Rings',
          'Range line',
        ]) {
          yield* play.expect(role('switch', { name })).toExist()
        }
      }),
    ))

  test('turning a grid on shows it on the map and saves the settings', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play, saved }) {
        const gars = role('switch', { name: 'GARS' })
        yield* play.expect(gars).toHaveAttribute('aria-checked', 'false')
        yield* play.click(gars)
        yield* play.expect(gars).toHaveAttribute('aria-checked', 'true')
        expect(saved.map(({ grids }) => grids['Gars'])).toEqual([true])
      }),
    ))
})

describe('settings panel', () => {
  test('wide screens show every option beside the map', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play
          .expect(role('complementary', { name: 'Map settings' }))
          .toExist()
        yield* play.expect(settingsButton).toBeAbsent()
        for (const name of ['Profile', 'Base map', 'Projection']) {
          yield* play.expect(role('radiogroup', { name })).toExist()
        }
        yield* play
          .expect(role('radio', { name: 'Satellite' }))
          .toHaveAttribute('aria-checked', 'true')
        for (const name of [
          'MGRS precision',
          'GARS precision',
          'Map tile zoom',
          'Ring spacing',
          'Distance unit',
        ]) {
          yield* play.expect(role('combobox', { name })).toExist()
        }
      }),
    ))

  test('compact screens show the settings as a strip that the toolbar button closes and opens', () =>
    play(
      compactTouchProps,
      Effect.fnUntraced(function* ({ play, saved }) {
        const profile = role('radiogroup', { name: 'Profile' })
        yield* play
          .expect(role('complementary', { name: 'Map settings' }))
          .toBeAbsent()
        yield* play
          .expect(settingsButton)
          .toHaveAttribute('aria-expanded', 'true')
        yield* play.expect(profile).toExist()
        yield* play.click(settingsButton)
        yield* play
          .expect(settingsButton)
          .toHaveAttribute('aria-expanded', 'false')
        yield* play.click(settingsButton)
        yield* play
          .expect(settingsButton)
          .toHaveAttribute('aria-expanded', 'true')
        expect(saved.map(({ isPanelOpen }) => isPanelOpen)).toEqual([
          false,
          true,
        ])
      }),
    ))

  test('the base map and projection pills change the map and are saved', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play, saved }) {
        yield* play.click(role('radio', { name: 'Dark' }))
        yield* play.click(role('radio', { name: 'Globe' }))
        yield* play
          .expect(role('radio', { name: 'Dark' }))
          .toHaveAttribute('aria-checked', 'true')
        expect(
          saved.map(({ basemap, projection }) => [basemap, projection]),
        ).toEqual([
          ['Dark', 'Mercator'],
          ['Dark', 'Globe'],
        ])
      }),
    ))

  test('choosing the Maritime profile turns on the chart grid and MGRS ticks', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(role('radio', { name: 'Maritime' }))
        for (const [name, isOn] of [
          ['DDM', 'true'],
          ['MGRS ticks', 'true'],
          ['MGRS', 'false'],
          ['UTM zones', 'false'],
        ] as const) {
          yield* play
            .expect(role('switch', { name }))
            .toHaveAttribute('aria-checked', isOn)
        }
      }),
    ))

  test('each select changes its own setting', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play, saved }) {
        yield* play.change(label('MGRS precision'), '5')
        yield* play
          .expect(role('button', { name: /^Cue MGRS: 30U XC \d{5} \d{5}\./ }))
          .toExist()
        yield* play.change(label('GARS precision'), '15')
        yield* play.change(label('Map tile zoom'), '17')
        yield* play.change(label('Ring spacing'), '10')
        yield* play.change(label('Distance unit'), 'NauticalMiles')
        expect(saved).toHaveLength(5)
        expect(saved[4]).toMatchObject({
          mgrsPrecision: 5,
          garsPrecision: 15,
          tileZoom: 17,
          ringSpacing: '10',
          ringUnit: 'NauticalMiles',
        })
      }),
    ))
})

describe('go to', () => {
  test('searching for a GARS cell reports the format, warns that it is an area, and sets the cue', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.type(searchField, '361HN37')
        yield* play.click(role('button', { name: 'Go' }))
        yield* play.expect(text('GARS: an area, not a position')).toExist()
        yield* play
          .expect(role('button', { name: /^Cue GARS: 361HN/ }))
          .toExist()
      }),
    ))

  test('text that is not a coordinate marks the field invalid', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.type(searchField, 'nowhere')
        yield* play.submit(searchField)
        yield* play.expect(text('Could not recognise "nowhere"')).toExist()
        yield* play.expect(searchField).toHaveAttribute('aria-invalid', 'true')
      }),
    ))

  test('find my location says it is looking', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.expect(role('heading', { name: 'CoordKit' })).toExist()
        yield* play.click(role('button', { name: 'Find my location' }))
        yield* play.expect(text('Finding you…')).toExist()
      }),
      { position: Effect.never },
    ))

  test('find my location sets the cue at the device position', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(role('button', { name: 'Find my location' }))
        yield* play
          .expect(role('button', { name: /^Cue MGRS: 18T WL/ }))
          .toExist()
      }),
    ))

  test('reports why the location is unavailable', () =>
    play(
      wideProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(role('button', { name: 'Find my location' }))
        yield* play.expect(text('Location permission denied.')).toExist()
      }),
      {
        position: Effect.succeed(
          AppMessage.FailedGetCurrentPosition({
            reason: 'Location permission denied.',
          }),
        ),
      },
    ))
})

describe('compact layout', () => {
  const sheet = Locator.and(
    Locator.tag('section'),
    Locator.attr('aria-label', 'Coordinate readout'),
  )

  test('shows a sheet of system cards for the cue and the map centre on touch screens', () =>
    play(
      compactTouchProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.expect(sheet).toHaveAttribute('aria-hidden', 'false')
        yield* play
          .expect(role('list', { name: 'Coordinate systems' }))
          .toExist()
        yield* play.expect(cueMgrsCell).toExist()
        yield* play.fireElement(CoordkitMap, map, 'cursor-moved', newYork)
        yield* play.expect(text('From cue')).toExist()
        yield* play
          .expect(role('button', { name: /^Cursor from cue: 5585\.\d km, / }))
          .toExist()
        yield* play.expect(role('table')).toBeAbsent()
      }),
    ))

  test('the sheet slides away when the cue is cleared', () =>
    play(
      compactTouchProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.click(role('button', { name: 'Clear the cue' }))
        yield* play.expect(cueMgrsCell).toBeAbsent()
        yield* play.expect(sheet).toHaveAttribute('aria-hidden', 'true')
        yield* play.expect(sheet).toHaveAttribute('inert', '')
      }),
    ))

  test('includes the cursor on a narrow window with a mouse', () =>
    play(
      { ...compactTouchProps, pointer: 'Hover' },
      Effect.fnUntraced(function* ({ play }) {
        yield* play.expect(text('Cursor')).toExist()
      }),
    ))

  test('replaces the table when the window gets narrow', () =>
    play(
      cueProps,
      Effect.fnUntraced(function* ({ play }) {
        yield* play.expect(role('table')).toExist()
        yield* TestMediaQueries.set(Viewport.COMPACT_QUERY, true)
        yield* TestHost.settle
        yield* play.expect(role('table')).toBeAbsent()
        yield* play.expect(cueMgrsCell).toExist()
      }),
    ))
})

describe('with the real browser Commands', () => {
  test('writes the cue to the address bar and the settings to storage', () =>
    run(
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(App, wideProps)
        yield* play.fireElement(CoordkitMap, map, 'map-clicked', london)
        yield* play.click(role('switch', { name: 'Labels' }))
        expect(window.location.href).toContain('p=51.50735')
        expect(window.location.href).toContain('#view=8.00/')
        // @effect-diagnostics-next-line unstableApiUsage:off
        const store = yield* KeyValueStore.KeyValueStore
        expect(yield* store.get(STORAGE_KEY)).toContain(
          '"isGridLabelsVisible":false',
        )
      }).pipe(
        Effect.provide(
          // @effect-diagnostics-next-line unstableApiUsage:off
          Layer.merge(testPage, KeyValueStore.layerMemory),
        ),
      ),
    ))
})
