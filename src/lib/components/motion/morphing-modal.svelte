<script lang="ts">
  import { AnimatePresence, motion, createLayoutMotion, useReducedMotion } from "motion-sv";
  const browser = typeof window !== "undefined";
  import { EASE_OUT, SPRING_PANEL } from "../../ease";
  import { cn } from "../../utils";
  import type { Snippet } from "svelte";

  export interface MorphingModalProps {
    /** Which view is currently shown. `null` closes the modal. */
    viewId: string | null;
    onClose: () => void;
    children: Snippet;
    /** "bottom" anchors to the viewport bottom (mobile-like). "center" centers vertically. */
    placement?: "bottom" | "center";
    class?: string;
  }

  let {
    viewId,
    onClose,
    children,
    placement = "bottom",
    class: className,
  }: MorphingModalProps = $props();

  const open = $derived(viewId !== null);
  const reduce = useReducedMotion();
  const enterY = $derived(reduce.current ? 0 : placement === "bottom" ? 40 : 20);
  const enterScale = $derived(reduce.current ? 1 : 0.97);

  // The panel morphs its height as content changes — track its layout changes
  // explicitly so motion captures before/after snapshots.
  const layout = createLayoutMotion(motion);

  // Lock body scroll while open.
  $effect(() => {
    if (!browser || !open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  });
</script>

<div
  aria-hidden={!open}
  class={cn("fixed inset-0 z-[80]", open ? "pointer-events-auto" : "pointer-events-none")}
>
  <motion.div
    initial={false}
    animate={{ opacity: open ? 1 : 0 }}
    transition={{ duration: 0.2, ease: EASE_OUT }}
    onclick={onClose}
    class={cn(
      "absolute inset-0 bg-background/5 [backdrop-filter:blur(14px)_saturate(140%)] [-webkit-backdrop-filter:blur(14px)_saturate(140%)]",
      open ? "pointer-events-auto" : "pointer-events-none",
    )}
  ></motion.div>

  <div
    class={cn(
      "pointer-events-none absolute inset-0 flex justify-center px-4",
      placement === "bottom" ? "items-end pb-8" : "items-center",
    )}
  >
    <AnimatePresence initial={false}>
      {#if open}
        <layout.div
          key="panel"
          layoutDependency={viewId}
          initial={{ opacity: 0, y: enterY, scale: enterScale }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{
            opacity: 0,
            y: enterY,
            scale: reduce.current ? 1 : 0.98,
            transition: { duration: 0.18, ease: EASE_OUT },
          }}
          transition={SPRING_PANEL}
          class={cn(
            "pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-3xl border border-border bg-card shadow-2xl will-change-transform",
            className,
          )}
        >
          <layout.div layoutDependency={viewId} class="p-5">
            <AnimatePresence mode="popLayout" initial={false}>
              <!-- keyed by the active view so content cross-fades + slides as you navigate. -->
              <motion.div
                key={viewId ?? "closed"}
                initial={
                  reduce.current
                    ? { opacity: 0 }
                    : { opacity: 0, y: 8, filter: "blur(4px)" }
                }
                animate={
                  reduce.current
                    ? { opacity: 1, transition: { duration: 0.18, ease: EASE_OUT } }
                    : {
                        opacity: 1,
                        y: 0,
                        filter: "blur(0px)",
                        transition: { duration: 0.24, ease: EASE_OUT },
                      }
                }
                exit={
                  reduce.current
                    ? { opacity: 0, transition: { duration: 0.14, ease: EASE_OUT } }
                    : {
                        opacity: 0,
                        y: -8,
                        filter: "blur(4px)",
                        transition: { duration: 0.16, ease: EASE_OUT },
                      }
                }
              >
                {@render children()}
              </motion.div>
            </AnimatePresence>
          </layout.div>
        </layout.div>
      {/if}
    </AnimatePresence>
  </div>
</div>
