<script lang="ts" module>
  import { EASE_OUT, EASE_OUT_CSS, SPRING_SWAP } from "../../ease";
  import type { Variants } from "motion-sv";

  export type ActionSwapAnimation = "blur" | "roll" | "cascade";
  /** Animations with a single-element variant set (cascade animates per letter). */
  export type CoreAnimation = "blur" | "roll";

  const BLUR_TRANSITION = { duration: 0.2, ease: "easeInOut" } as const;
  const ROLL_TRANSITION = { duration: 0.24, ease: EASE_OUT } as const;
  const SWAP_BLUR = "blur(8px)";
  const ROLL_BLUR = "blur(6px)";

  // Cascade rolls the label one letter at a time, left to right. The leaving
  // and landing strings overlap as independent layers (no shared cells), so
  // proportional glyph widths never jitter. Exits cascade at half the enter
  // stagger so the tail of the old label lingers briefly.
  export const CASCADE_STAGGER = 0.025;

  export const CASCADE_LETTER_VARIANTS: Variants = {
    initial: { opacity: 0, y: "105%", filter: ROLL_BLUR },
    animate: (delay: number = 0) => ({
      opacity: 1,
      y: "0%",
      filter: "blur(0px)",
      transition: { ...SPRING_SWAP, delay },
    }),
    exit: (delay: number = 0) => ({
      opacity: 0,
      y: "-105%",
      filter: ROLL_BLUR,
      transition: { duration: 0.16, ease: EASE_OUT, delay: delay * 0.5 },
    }),
  };

  export const TEXT_VARIANTS: Record<CoreAnimation, Variants> = {
    blur: {
      initial: { opacity: 0, scale: 0.94, filter: SWAP_BLUR },
      animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: BLUR_TRANSITION },
      exit: { opacity: 0, scale: 0.94, filter: SWAP_BLUR, transition: BLUR_TRANSITION },
    },
    roll: {
      initial: { opacity: 0, y: "115%", filter: ROLL_BLUR },
      animate: { opacity: 1, y: "0%", filter: "blur(0px)", transition: ROLL_TRANSITION },
      exit: { opacity: 0, y: "-115%", filter: ROLL_BLUR, transition: { duration: 0.18, ease: "easeInOut" } },
    },
  };

  export const ICON_VARIANTS: Record<CoreAnimation, Variants> = {
    blur: {
      initial: { opacity: 0, scale: 0.25, filter: SWAP_BLUR },
      animate: { opacity: 1, scale: 1, filter: "blur(0px)", transition: BLUR_TRANSITION },
      exit: { opacity: 0, scale: 0.25, filter: SWAP_BLUR, transition: BLUR_TRANSITION },
    },
    roll: {
      initial: { opacity: 0, y: 16, filter: ROLL_BLUR },
      animate: { opacity: 1, y: 0, filter: "blur(0px)", transition: ROLL_TRANSITION },
      exit: { opacity: 0, y: -16, filter: ROLL_BLUR, transition: { duration: 0.18, ease: "easeInOut" } },
    },
  };
</script>

<script lang="ts">
  import { AnimatePresence, motion, useReducedMotion } from "motion-sv";
  import { cn } from "../../utils";
  import type { Snippet } from "svelte";

  interface ActionSwapTextProps {
    value: string;
    children: Snippet;
    animation?: ActionSwapAnimation;
    class?: string;
  }

  let { value, children, animation = "blur", class: className }: ActionSwapTextProps = $props();

  const reduce = useReducedMotion();

  // Measure the natural width of the label so the button resizes with a smooth
  // width transition (React used useLayoutEffect + offsetWidth on every render;
  // Svelte's $effect runs post-DOM which is close enough for this use case).
  let measureEl = $state<HTMLSpanElement | null>(null);
  let width = $state<number | undefined>(undefined);

  $effect(() => {
    void value; // re-measure when content changes
    const nextWidth = measureEl?.offsetWidth;
    if (!nextWidth) return;
    width = nextWidth;
  });

  // Cascade needs a plain string to split into letters; non-string content and
  // reduced motion fall back to the closest single-element animation.
  const cascade = $derived(animation === "cascade" && !reduce.current);
  const coreAnimation: CoreAnimation = $derived(animation === "cascade" ? "roll" : animation);
</script>

<span
  class={cn("relative inline-block overflow-hidden whitespace-nowrap align-bottom", className)}
  style={{ width, transition: reduce.current ? undefined : `width 220ms ${EASE_OUT_CSS}` }}
>
  <!-- Hidden sizer at natural width; drives the animated container width above. -->
  <span bind:this={measureEl} aria-hidden="true" class="invisible inline-block whitespace-nowrap">
    {@render children()}
  </span>

  {#if cascade}
    <!-- Letters are decorative fragments; readers get the whole label via aria. -->
    <AnimatePresence initial={false}>
      {#key value}
        <motion.span
          aria-hidden="true"
          initial="initial"
          animate="animate"
          exit="exit"
          class="absolute left-0 top-0 inline-block whitespace-pre"
          variants={CASCADE_LETTER_VARIANTS}
        >
          {#each value.split("") as char, i (i)}
            <motion.span
              custom={i * CASCADE_STAGGER}
              variants={CASCADE_LETTER_VARIANTS}
              class="inline-block whitespace-pre will-change-[opacity,filter,transform]"
            >
              {char}
            </motion.span>
          {/each}
        </motion.span>
      {/key}
    </AnimatePresence>
  {:else}
    <AnimatePresence initial={false}>
      {#key value}
        <motion.span
          variants={TEXT_VARIANTS[coreAnimation]}
          initial={reduce.current ? false : "initial"}
          animate={reduce.current ? { opacity: 1, filter: "blur(0px)", scale: 1, y: 0 } : "animate"}
          exit={reduce.current ? undefined : "exit"}
          class="absolute left-0 top-0 inline-block will-change-[opacity,filter,transform]"
        >
          {@render children()}
        </motion.span>
      {/key}
    </AnimatePresence>
  {/if}
</span>
