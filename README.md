# beui-svelte

> Svelte 5 (runes) port of 6 **[beUI](https://beui.dev)** motion components — built on **[motion-sv](https://github.com/hanielu/motion-svelte)** (the Svelte port of Motion / Framer Motion).

A faithful Svelte rewrite of the React + Framer Motion originals from
[`starc007/ui-components`](https://github.com/starc007/ui-components). Same look,
same feel, same spring physics — for Svelte 5.

| Component | Highlights |
|---|---|
| `Switch` | Spring-driven thumb with `layout` travel, disabled shake |
| `RadioGroup` / `RadioGroupItem` | Gliding `layoutId` indicator dot |
| `MorphingModal` | Height-morphing panel + `AnimatePresence` content crossfade |
| `ActionSwapButton` / `Text` / `Icon` (`blur` / `roll` / `cascade`) | Label & icon slot swaps with blur/scale/roll variants |
| `CommandPalette` | ⌘K palette, fuzzy filter, `layoutId` active-row glide, portaled |
| `AnimatedToastStack` + `useAnimatedToastStack` | Stacked toasts, drag-to-dismiss, status morphs, auto-dismiss timers |

## ⚠️ Status

**Experimental, unverified.** This is a port of a React library onto a young
(`0.1.x`) Svelte animation library. It compiles to source but has **not** been
render-tested in a live app yet. Treat it as a strong starting point, not a
finished product. See [Caveats](#caveats).

## Attribution & license

MIT. This is a derivative work:

- Original React components © **Saurabh** / [beUI](https://beui.dev)
  ([source](https://github.com/starc007/ui-components)), MIT.
- Svelte port © Henry Petch.
- Depends on [motion-sv](https://github.com/hanielu/motion-svelte) by hanielu, MIT.

See [`LICENSE`](./LICENSE).

## Install

```bash
npm i beui-svelte
# peers (installed automatically on npm 7+):
#   svelte ^5.0.0
#   motion-sv ^0.1.12
```

> Not on the npm registry yet — install straight from GitHub:
> ```bash
> npm i github:pechhe/beui-svelte
> ```

You also need **Tailwind CSS** with the shadcn design tokens these components
use (`bg-primary`, `text-foreground`, `border-border`, `ring-ring`,
`bg-card`, `bg-destructive`, …). If you use [`shadcn-svelte`](https://shadcn-svelte.com),
you already have them.

## Usage

All components and hooks are exported from the package root:

```svelte
<script lang="ts">
  import { Switch, RadioGroup, RadioGroupItem } from "beui-svelte";
  let on = $state(true);
  let plan = $state("pro");
</script>

<Switch checked={on} onCheckedChange={(v) => (on = v)} label="Airplane mode" />

<RadioGroup bind:value={plan} orientation="vertical">
  <RadioGroupItem value="free" label="Free" />
  <RadioGroupItem value="pro" label="Pro" />
</RadioGroup>
```

### Morphing modal

```svelte
<script lang="ts">
  import { MorphingModal } from "beui-svelte";
  let view = $state<"intro" | "details" | null>("intro");
</script>

<button onclick={() => (view = "intro")}>Open</button>
<MorphingModal viewId={view} onClose={() => (view = null)} placement="bottom">
  {#if view === "intro"}Intro content{:else}Details content{/if}
</MorphingModal>
```

### Action swap (button cycles through items)

```svelte
<script lang="ts">
  import { ActionSwapButton } from "beui-svelte";
  import { snippet } from "svelte"; // for {@render} snippets
</script>

<ActionSwapButton
  items={[
    { id: "copy", label: "Copy", ariaLabel: "Copy" },
    { id: "copied", label: "Copied!", ariaLabel: "Copied" },
  ]}
  animation="blur"
/>
```

> `label` / `icon` are Svelte 5 `Snippet`s, so wrap them as `() => "text"` or
> inline `{@render}` snippets.

### Command palette

```svelte
<script lang="ts">
  import { CommandPalette, type CommandItem } from "beui-svelte";
  const items: CommandItem[] = [
    { id: "home", label: "Go home", group: "Navigation", onSelect: () => {} },
    { id: "settings", label: "Settings", group: "Navigation", onSelect: () => {} },
  ];
</script>

<CommandPalette {items} /> <!-- opens with ⌘K / Ctrl+K -->
```

### Toast stack

```svelte
<script lang="ts">
  import { AnimatedToastStack, useAnimatedToastStack } from "beui-svelte";
  const { toasts, showToast, dismissToast } = useAnimatedToastStack();
</script>

<button onclick={() => showToast({ title: () => "Saved", status: "success" })}>
  Save
</button>

<AnimatedToastStack toasts={toasts} onDismiss={dismissToast} position="bottom-right" />
```

## What changed from the React originals

These are intentional, framework-driven differences — not omissions.

1. **`useId()` → module-scoped counters.** Svelte has no `useId()`. Each component
   that needs a unique id (switch `for/id`, radio `layoutId`, command palette)
   uses a `let counter = 0` in a `<script module>`.
2. **React Context → Svelte context.** `RadioGroup` uses `setContext`/`getContext`
   with a `Symbol` key and a reactive getter.
3. **`layout` → `layoutDependency` + `createLayoutMotion`.** *The most important
   difference.* Svelte has no `onBeforeUpdate`, so Motion can't auto-snapshot
   layout changes. Components that morph (`Switch` thumb, `MorphingModal` panel)
   use `createLayoutMotion(motion)` + a `layoutDependency` prop, and wrap
   event-driven mutations in `layout.update.with(fn)`.
4. **`createPortal` → `portal` action** (`src/lib/actions/portal.ts`). Moves the
   node to `document.body` on mount; SSR-safe. Used by the command palette and
   toast stack.
5. **`useLayoutEffect` width measurement → `$effect`.** ActionSwapText measures
   its hidden sizer's `offsetWidth` in an `$effect` (post-DOM) instead of React's
   `useLayoutEffect` (pre-paint). May flash one frame on very fast swaps.
6. **`ReactNode` children → `Snippet`s.** `label`, `icon`, `title`, etc. are
   Svelte 5 `Snippet`s.
7. **`useReducedMotion()`** returns a reactive `{ current: boolean }` object
   (motion-sv re-exports Svelte's `prefersReducedMotion`). Ports read `.current`.

## Caveats

- **`motion-sv` is young (beta-ish).** The hardest animations — the radio
  gliding dot, the command-palette active row, the switch thumb travel, and the
  morphing-modal height morph — lean on motion-sv's `layoutId` /
  `layoutDependency` features, which it itself flags as not-fully-automatic in
  Svelte. **Validate these visually in your own app.**
- **`AnimatePresence` `when`-mode variants** are unsupported by motion-sv. None
  of these 6 components use them, but keep it in mind if you customize.
- **Drag-to-dismiss** (toast) uses `onDragEnd(_, info)` thresholds — verify the
  `PanInfo` shape matches your motion-sv version.
- **Tailwind tokens** must exist in your theme, or restyle.
- **This package has not been rendered/tested in a live app.** If you hit a bug,
  please [open an issue](https://github.com/pechhe/beui-svelte/issues).

## Local dev

```bash
git clone https://github.com/pechhe/beui-svelte.git
cd beui-svelte
npm i
npm run check   # svelte-check
```

## Credits

- [beUI](https://beui.dev) by Saurabh — the original components and design.
- [motion-sv](https://github.com/hanielu/motion-svelte) by hanielu — Motion for Svelte.
- [Motion](https://motion.dev) — the underlying animation engine.
