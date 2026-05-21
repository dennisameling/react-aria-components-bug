# React Aria Components — `DropZone` + `FileTrigger` scroll-jump reproducer

Minimal standalone reproducer for the upstream bug:
**`FileTrigger` inside `DropZone` causes scrollable ancestor to jump on click.**

When `<FileTrigger>` is nested inside `<DropZone>`, clicking the visible button
moves focus to the `DropZone`'s internal visually-hidden accessibility button.
If the DropZone has a positioned ancestor that is also `overflow-y: auto`
(modals, scrollable cards, side-panels), Chrome's "scroll the focused element
into view" then scrolls that ancestor by hundreds of pixels.

## Run

```sh
pnpm install   # or npm install / yarn install
pnpm dev       # opens http://localhost:5173
```

## Steps to reproduce

1. Open `http://localhost:5173`.
2. Scroll the inner 400-px box down until **Click to upload** is roughly mid-view.
3. Click **1. Capture before**.
4. Click **Click to upload** — the OS file picker opens; press **Escape** to dismiss it.
5. Click **2. Capture after**.

The log at the bottom of the page will show the BEFORE and AFTER state.

## Expected vs actual

- **Expected:** `scrollTop` unchanged between BEFORE and AFTER. `activeEl`
  remains on the visible `Click to upload` button (or whatever it was before).
- **Actual:** `scrollTop` jumps by hundreds of pixels (in our captures: 632.5 →
  358.5, delta **−274 px**). `activeEl` is the DropZone's hidden
  `BUTTON aria-label="DropZone"`.

## Mechanism

1. User clicks the visible `<Button>` inside `<FileTrigger>`.
2. `FileTrigger`'s `PressResponder` calls `inputRef.current.click()` on the
   hidden `<input type="file" style="display:none">` it renders alongside the
   trigger.
3. The programmatic click event on the input bubbles up to the `<DropZone>`.
4. `DropZone`'s `onClick` walk-up loop runs on `event.target = <input>`.
   `isFocusable(input)` returns false (`display: none` fails
   `Element.checkVisibility({ visibilityProperty: true })`), so the loop walks
   non-focusable wrappers up to the DropZone root and runs its fallback:
   `buttonRef.current?.focus()` — focusing the visually-hidden DropZone
   accessibility button.
5. Chrome scrolls the nearest scroll container to bring the (clipped) focused
   button into view.

## Why a positioned + scrollable ancestor matters

The hidden DropZone button uses `position: absolute` with no offsets. Without a
positioned ancestor, its containing block is the viewport and Chrome's
scroll-into-view doesn't move any inner scroller. With a `position: relative`
(or otherwise positioned) ancestor that is *also* `overflow-y: auto`, the
button's containing block resolves to that scroller, and Chrome scrolls it.

In this reproducer, the outer scroller has `position: relative` to mimic the
modal/scrollable-card patterns where this bug surfaces in real apps.

## Versions

- `react-aria-components` 1.17.0
- `react` / `react-dom` 19.2.6
- Verified on Chrome (latest stable) / macOS

## Files of interest

- [`src/App.tsx`](./src/App.tsx) — the reproducer itself (~80 lines of JSX plus
  capture-button instrumentation).
