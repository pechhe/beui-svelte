const browser = typeof window !== "undefined";

/**
 * Portal a DOM node to another element (default: document.body).
 *
 * React's createPortal equivalent for Svelte. Use as an action:
 *
 * ```svelte
 * <div use:portal>...</div>
 * <div use:portal={targetEl}>...</div>
 * ```
 *
 * The node is moved in the DOM on mount and restored on destroy. Svelte still
 * owns the component lifecycle; only the physical attachment point changes,
 * so ancestors with transforms/filters/fixed positioning can't trap the overlay.
 */
export function portal(node: HTMLElement, target?: HTMLElement | null) {
  if (!browser) return;

  const dest = target ?? document.body;
  dest.appendChild(node);

  return {
    update(next?: HTMLElement | null) {
      (next ?? document.body).appendChild(node);
    },
    destroy() {
      node.remove();
    },
  };
}
