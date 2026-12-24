# How CoordKit uses Effect UI

Read this document to learn how the CoordKit application uses Effect UI. It
shows how data moves through the application, and which file does each task.

For the folder layout, the import rules and the conventions, read
[`AGENTS.md`](../AGENTS.md). For the Effect UI API, read the source in
`node_modules/effect/src/ui/`. Each module there starts with a description and
an example.

## Overview

Effect UI is the `effect/ui` part of [Effect](https://effect.website). It uses
the Elm Architecture. An application has these parts:

| Part             | What it is                                                             | CoordKit file                     |
| ---------------- | ---------------------------------------------------------------------- | --------------------------------- |
| **Props**        | Data that the application gets one time, when it starts                | `src/app/startup.ts`              |
| **Model**        | One immutable value that holds the state of a component                | `src/app/model.ts`                |
| **Message**      | A fact about an event that occurred, for example `ClickedMap`          | `src/app/message.ts`              |
| **update**       | A pure function. It takes a Model and a Message, and gives a new Model | `src/app/update.ts`               |
| **Command**      | A side effect that `update` asks for. The runtime runs it              | `src/app/command.ts`              |
| **Subscription** | A stream of Messages from the browser, for example a media query       | `src/app/app.ts`                  |
| **view**         | A pure function. It takes the Model and gives the HTML tree            | `src/app/view.ts`                 |
| **Component**    | These parts together. A component can contain other components         | `src/app/app.ts`, `src/components/` |

`src/app/definition.ts` declares the Schemas of the root component. `update.ts`
and `view.ts` get their types from it, and `app.ts` puts the parts together.
`src/app/entry.ts` mounts the component on the page.

The application code does not change state directly. It does not call the
browser directly from `update` or `view`. Only the runtime changes the Model,
runs Commands and changes the page.

## Folders

```mermaid
flowchart TB
    app["app/ (root component)"]
    parts["settings/ and goTo/ (parts of the root)"]
    views["views/ (view functions)"]
    components["components/ (own state)"]
    map["map/ (map adapter)"]
    core["core/ (plain TypeScript)"]

    app --> parts
    app --> views
    app --> map
    app --> components
    views --> parts
    views --> components
    views -- "@/model, @/message" --> app
    parts -- "@/message" --> app
    map -- "@/model, @/message" --> app
    app --> core
    parts --> core
    views --> core
    map --> core
```

The arrows show which folder can import from which folder. Nothing points out
of `core/`, and the lint check enforces this.

## One root component

The map, the URL, the readout and the search status all depend on the cue and
the camera. Thus, one component, `App`, holds all of this state.

`src/settings/` and `src/goTo/` are not components. Each one has a part of the
root Model, pure functions that change it, and view functions. The root `update`
calls the pure functions.

`CopyCell` is a component, because its state is private. It holds only its own
feedback ("Copied" or "Copy failed"). No other part reads it, and it goes away
with the cell.

## The update loop

The diagram shows one cycle of the loop. Each cycle starts with one Message.

```mermaid
flowchart TB
    subgraph Pure["Pure functions"]
        update["update"]
        view["view"]
    end

    subgraph Runtime["Effect UI runtime"]
        model[("Model")]
        dom["Page"]
        runner["Command runner"]
        subs["Subscriptions"]
    end

    model --> view --> dom
    dom -- "user event becomes a Message" --> update
    subs -- "Message" --> update
    update -- "new Model" --> model
    update -- "Commands" --> runner
    runner -- "result Message" --> update
```

1. An event occurs. For example, the user clicks the map.
2. The view has a handler for that event. The handler makes a Message.
3. The runtime gives the Model and the Message to `update`.
4. `update` gives a new Model and, if necessary, Commands.
5. The runtime keeps the new Model and calls `view` again. It changes only the
   parts of the page that are different.
6. The runtime runs each Command. A Command can give a result Message, which
   starts a new cycle.

## Start of the application

```mermaid
sequenceDiagram
    participant Entry as entry.ts
    participant Startup as startup.ts
    participant Browser
    participant Runtime as Effect UI runtime

    Entry->>Entry: defineMapElement() registers coordkit-map
    Entry->>Startup: Run readProps
    Startup->>Browser: Read localStorage (saved settings)
    Startup->>Browser: Read the URL (?p= cue, #view= camera)
    Startup->>Browser: Read media queries (layout, pointer)
    Startup-->>Entry: AppProps
    Entry->>Runtime: BrowserHost.mount(App, props, root)
    Runtime->>Runtime: initialModel(props), view, start Subscriptions
```

`readProps` in `src/app/startup.ts` is an Effect. It reads:

- The saved settings from `localStorage`. If the settings are missing, cannot
  be read, or have an old shape, the result is `Option.none()`, and the
  application uses the default settings.
- The cue from the `?p=` query parameter, as text.
- The camera from the `#view=zoom/lat/lon/bearing/pitch` hash.
- The layout (`Wide` or `Compact`) and the pointer (`Hover` or `Touch`) from
  media queries.

`initialModel` in `src/app/model.ts` makes the first Model. It parses the cue
text with the same parsers that the search field uses, so a shared link can
contain any format that search accepts.

## The Model

`src/app/model.ts` declares the Model as an Effect `Schema.Struct`. Because the
Model is a Schema, DevTools can show it, and tests can compare it.

```mermaid
classDiagram
    class AppModel {
        mapState: MapState
        maybeCamera: Option~Camera~
        maybeCameraRequest: Option~CameraRequest~
        cursor: CursorState
        maybeCue: Option~LatLon~
        settings: Values
        goTo: GoToModel
        layout: Wide | Compact
        pointer: Hover | Touch
    }
    class MapState {
        <<tagged union>>
        Loading
        Ready
        Failed(reason)
    }
    class CursorState {
        <<tagged union>>
        Idle
        OnMap(point)
        OffMap(point)
    }
    class GoToModel {
        query: string
        status: GoToStatus
    }
    class GoToStatus {
        <<tagged union>>
        Idle
        Found(kind, maybeCaution)
        SearchFailed(reason)
        Locating
        LocateFailed(reason)
    }
    AppModel --> MapState
    AppModel --> CursorState
    AppModel --> GoToModel
    GoToModel --> GoToStatus
```

The Model uses tagged unions, not Boolean flags, for state that has more than
two forms. For example, `CursorState.OffMap` keeps the last point, so the
readout can show it in grey after the cursor leaves the map.

## Messages

`src/app/message.ts` declares the Messages with `UiSchema.TaggedEnum`. Each name
tells what occurred, in the past tense. It does not tell what to do.

| Message                                                     | Source                           |
| ----------------------------------------------------------- | -------------------------------- |
| `LoadedMap`, `FailedLoadMap`                                | The map element                  |
| `MovedMap`, `MovedCursor`, `LeftMap`, `ClickedMap`          | The map element                  |
| `ClickedClearCue`                                           | The readout                      |
| `ChangedSettings`                                           | Each settings control            |
| `UpdatedQuery`, `SubmittedSearch`, `ClickedFindMyLocation`  | The toolbar                      |
| `SucceededGetCurrentPosition`, `FailedGetCurrentPosition`   | The `GetCurrentPosition` Command |
| `UpdatedLayout`, `UpdatedPointer`                           | Subscriptions                    |

`ChangedSettings` holds a `SettingsChange`, which tells what the user changed. The
pure function `applyChange` in `src/settings/change.ts` gives the new settings.
Thus, the root has one handler for all of the settings, and it always saves.

## Update and Commands

`src/app/update.ts` has one handler for each Message. A handler gets `$`, which
has the Model, and gives the next step:

```ts
ClickedMap: ($, { point }) => {
  const next = setCueByHand($.model, Option.some(point))
  return $.set(next).run(replaceUrl(next))
},
```

`replaceUrl` reads the cue and the camera from the Model, so give it the Model
after the change.

| Command                    | File                         | What it does                                                   | Mode     | Result Messages                                           |
| -------------------------- | ---------------------------- | -------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| `ReplaceUrl`               | `src/app/command.ts`         | Writes the cue and the camera into the URL with `replaceState` |          | None                                                      |
| `SaveSettings`             | `src/app/command.ts`         | Writes the settings to `localStorage`                          | `queue`  | None                                                      |
| `GetCurrentPosition`       | `src/app/command.ts`         | Asks the browser for the device position                       | `switch` | `SucceededGetCurrentPosition`, `FailedGetCurrentPosition` |
| `CopyText`                 | `src/components/copyCell.ts` | Writes a reading to the clipboard                              |          | `SucceededCopyText`, `FailedCopyText`                     |
| `WaitBeforeHidingFeedback` | `src/components/copyCell.ts` | Waits before the cell hides "Copied"                           | `switch` | `CompletedWaitBeforeHidingFeedback`                       |

A Command that uses the browser is a `Command.Service`. Its `layer` has the
implementation, and `app.ts` provides it. A test provides a different one.

The mode tells the runtime what to do when a Command starts while an earlier
one still runs. `switch` interrupts the earlier one, so its result cannot
arrive late. `queue` runs them in order, so the last settings are saved last.

If the user types, searches or clicks the map while the browser finds the
location, the status is no longer `Locating`. `update` then ignores the answer.

A Command never fails the runtime. `ReplaceUrl` and `SaveSettings` ignore their
errors, because the user cannot do anything about them. The others change
their errors into a Message.

## The view

`src/app/view.ts` gives the page as a tree of `h.*` calls. The view reads only the
Model. Event handlers in the view give Messages. They do not run code.

```mermaid
flowchart TB
    root["view (src/app/view.ts)"]
    toolbar["Toolbar.view"]
    map["MapView.view: &lt;coordkit-map&gt;"]
    error["MapView.errorView"]
    sheet["Readout.sheetView (Compact only)"]
    table["Readout.tableView (Wide only)"]
    side["Settings.sidePanelView (Wide only)"]

    goto["GoTo.searchView"]
    locate["GoTo.locateButtonView"]
    toggles["Settings.togglesView"]
    strip["Settings button and strip (Compact only)"]
    cells["CopyCell (one component for each cell)"]

    root --> toolbar
    root --> map
    root --> error
    root --> sheet
    root --> table
    root --> side
    toolbar --> goto
    toolbar --> locate
    toolbar --> toggles
    toolbar --> strip
    table --> cells
    sheet --> cells
```

`model.layout` selects the readout and the settings. A `Wide` layout shows the
table below the map, and the settings in a column beside the map. A `Compact`
layout shows a sheet over the map, and the settings in a strip below the
toolbar.

The controls use the headless components in `effect/ui/kit`: `Button`, `Switch`,
`makeRadioGroup` and `Collapsible`. The kit supplies the ARIA attributes and the
keyboard behaviour. CoordKit supplies the elements and the classes.
`Collapsible` wraps the full toolbar, because it connects the settings button
to the strip.

## The map element

MapLibre keeps its own state and changes the page itself. Effect UI cannot
render it as a normal view. Thus, CoordKit puts MapLibre inside a custom
element, `<coordkit-map>`. The element is a function of the Model: properties
go in, and events come out.

```mermaid
flowchart TB
    model[("Model")]
    subgraph View["src/map/view.ts"]
        binding["Html.customElement binding"]
    end
    subgraph Element["&lt;coordkit-map&gt; (src/map/element.ts)"]
        props["Properties"]
        sync["sync(): apply only what changed"]
        maplibre["MapLibre map"]
        overlay["Overlay layers (src/map/overlay.ts)"]
    end
    update["update"]

    model -- "every render" --> binding
    binding -- "basemap, gridToggles, cue, camera, cameraRequest, ..." --> props
    props --> sync --> maplibre
    sync --> overlay
    maplibre -- "map-moved, cursor-moved, map-clicked, map-ready, ..." --> binding
    binding -- "MovedMap, MovedCursor, ClickedMap, LoadedMap, ..." --> update
    update --> model
```

`src/map/properties.ts` declares the properties and the events one time, as
Schemas. The element uses that record for its property accessors. The view
gives it to `Html.customElement`, which makes a typed method for each property,
for example `.cue(model.maybeCue)`, and typed events, for example
`.on('map-clicked', point => AppMessage.ClickedMap({ point }))`.

On each render the view sets every property from the Model. The element
collects the changes in a microtask, then applies only the properties that are
different from the last values it applied.

Do not add a Command that sends state into the map. Add an element property.
If a Command moves the map, DevTools time travel cannot show the correct map.

### Cursor and range line

The `cursor` property is the far end of the range line, which starts at the cue.
It changes on each mouse movement. The element then redraws only the range line,
because the grids are slow to build.

A touch screen cannot hover. If the `pointer` property is `Touch`, the element
sends `cursor-moved` with the centre of the map each time the map moves, and it
ignores mouse events. While there is a cue, `crosshairView` marks the centre.

### Camera and camera request

The Model holds two values for the camera. They have different jobs.

| Field                | Set by                                | What the element does                                                        |
| -------------------- | ------------------------------------- | ---------------------------------------------------------------------------- |
| `maybeCamera`        | `MovedMap`, after each pan or zoom    | Jumps only if the property changed **and** it is different from the map view |
| `maybeCameraRequest` | A search or a location that succeeded | Flies or fits one time for each new `id`                                     |

After a pan, the camera comes back to the map as a property. It is the same as
the map view, so the map does not jump. Thus, a render during a pan does not
pull the map back.

## URL and saved settings

The URL and `localStorage` keep state between visits. `startup.ts` reads them at
the start. Commands write them after each change. The Model is the only source
of truth.

```mermaid
flowchart TB
    url[("URL: ?p= and #view=")]
    store[("localStorage: coordkit:settings:v5")]
    startup["startup.ts"]
    model[("Model")]
    replace["ReplaceUrl Command"]
    save["SaveSettings Command"]

    url --> startup
    store --> startup
    startup -- "initialModel(props)" --> model
    model -- "cue or camera changed" --> replace --> url
    model -- "settings changed" --> save --> store
```

MapLibre has its own `hash` option. CoordKit turns it off, so that only the
Model writes the URL.

## DevTools and time travel

`just dev` runs the Effect UI DevTools. They record each Message and each Model.
You can go back to an older Model, and the view renders it. A coding agent can
use the same data through the MCP server in `.mcp.json`.

- DevTools do not record `MovedCursor`, because it occurs on each mouse movement.
- Time travel hides the live page and shows a copy. The copy has its own map,
  which it makes from the older Model. The live map comes back when you resume.
- The production build does not contain DevTools.

## Tests

| Kind  | Files                             | What it checks                                                                     |
| ----- | --------------------------------- | ---------------------------------------------------------------------------------- |
| Unit  | `src/**/*.test.ts`                | Plain functions: coordinate systems, `applyChange`, `search`, the overlay, the URL |
| Story | `src/app/story.test.ts`           | `update` only. Send Messages, then check the Model and the Commands                |
| Scene | `src/components/copyCell.test.ts` | One component, without its children                                                |
| Play  | `src/app/app.test.ts`             | The whole application. Click, type and find elements by role or label              |

A story test looks like this:

```ts
test('LoadedMap marks the map ready without Commands', () =>
  story(loadingModel, s => {
    s.send(AppMessage.LoadedMap())
    expect(s.model.mapState).toEqual(MapState.Ready())
    expect(s.pending).toEqual([])
  }))
```

A Story or a Scene does not run Commands. The test gives the result Messages
by hand, and fails if a Command is still pending at the end. A Play runs them.
`startApp` in `src/test/app.ts` supplies fake Commands and records what they
got. One test uses the real Commands, to check the address bar and the storage.

## Example: the user clicks the map

```mermaid
sequenceDiagram
    actor User
    participant MapLibre
    participant Element as coordkit-map element
    participant Runtime as Effect UI runtime
    participant Update as update
    participant Browser

    User->>MapLibre: Clicks the map
    MapLibre->>Element: click event
    Element->>Runtime: CustomEvent "map-clicked" (LatLon)
    Runtime->>Update: ClickedMap({ point })
    Update-->>Runtime: Model with the cue and an Idle status, ReplaceUrl
    Runtime->>Runtime: view
    Runtime->>Element: cue property = point
    Element->>MapLibre: Draw the cue marker and cue cells
    Runtime->>Runtime: Readout shows the cue row
    Runtime->>Browser: Run ReplaceUrl (history.replaceState)
```
