/**
 * Returns true only on devices that have a true hover (mouse / trackpad).
 * Touch devices fire phantom `:hover` on tap that sticks until tap-elsewhere
 * — gate hover-only effects (scale lifts, magnetic pulls) behind this.
 *
 * Svelte port of the React `useHoverCapable` hook. Runes-based, SSR-safe.
 */
const browser = typeof window !== "undefined";

export function useHoverCapable() {
  let canHover = $state(false);

  $effect(() => {
    if (!browser || !window.matchMedia) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const update = () => (canHover = mq.matches);
    update();
    mq.addEventListener?.("change", update);
    return () => mq.removeEventListener?.("change", update);
  });

  return {
    get current() {
      return canHover;
    },
  };
}
