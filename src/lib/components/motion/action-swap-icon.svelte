<script lang="ts">
  import { AnimatePresence, motion, useReducedMotion } from "motion-sv";
  import { cn } from "../../utils";
  import type { Snippet } from "svelte";
  import { ICON_VARIANTS, type ActionSwapAnimation, type CoreAnimation } from "./action-swap-text.svelte";

  interface ActionSwapIconProps {
    value: string;
    children: Snippet;
    animation?: ActionSwapAnimation;
    class?: string;
  }

  let { value, children, animation = "blur", class: className }: ActionSwapIconProps = $props();

  const reduce = useReducedMotion();
  // Icons are single elements — cascade maps to its closest motion, roll.
  const coreAnimation: CoreAnimation = $derived(animation === "cascade" ? "roll" : animation);
</script>

<span class={cn("relative inline-grid shrink-0 place-items-center overflow-hidden", className)}>
  <AnimatePresence mode="popLayout" initial={false}>
    {#key value}
      <motion.span
        aria-hidden="true"
        variants={ICON_VARIANTS[coreAnimation]}
        initial={reduce.current ? false : "initial"}
        animate={reduce.current ? { opacity: 1, filter: "blur(0px)", scale: 1, y: 0 } : "animate"}
        exit={reduce.current ? undefined : "exit"}
        class="col-start-1 row-start-1 inline-flex items-center justify-center will-change-[opacity,filter,transform]"
      >
        {@render children()}
      </motion.span>
    {/key}
  </AnimatePresence>
</span>
