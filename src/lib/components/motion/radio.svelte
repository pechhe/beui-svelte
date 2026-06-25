<script lang="ts" module>
  import { getContext, setContext } from "svelte";
  import type { Snippet } from "svelte";

  export interface RadioCtx {
    readonly value: string;
    setValue: (value: string) => void;
    layoutId: string;
  }

  const RADIO_KEY = Symbol("beui-radio-group");

  export function useRadioGroup(): RadioCtx {
    const ctx = getContext<RadioCtx>(RADIO_KEY);
    if (!ctx) {
      throw new Error("RadioGroupItem must be used inside <RadioGroup>");
    }
    return ctx;
  }

  // Module-scope counter for unique layoutIds so multiple groups on one page
  // don't share a gliding indicator.
  let groupCounter = 0;
</script>

<script lang="ts">
  import { motion, MotionConfig, useReducedMotion } from "motion-sv";
  import { SPRING_LAYOUT } from "../../ease";
  import { cn } from "../../utils";
  import RadioGroupItem from "./radio-item.svelte";

  interface RadioGroupProps {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
    orientation?: "vertical" | "horizontal";
    class?: string;
    children: Snippet;
  }

  let {
    value,
    defaultValue = "",
    onValueChange,
    orientation = "vertical",
    class: className,
    children,
  }: RadioGroupProps = $props();

  const reduce = useReducedMotion();

  // Controlled vs uncontrolled.
  let internal = $state(defaultValue);
  const id = `beui-radio-${groupCounter++}`;
  const controlled = $derived(value !== undefined);
  const current = $derived(controlled ? (value as string) : internal);

  const setValue = (next: string) => {
    if (!controlled) internal = next;
    onValueChange?.(next);
  };

  setContext<RadioCtx>(RADIO_KEY, {
    get value() {
      return current;
    },
    setValue,
    layoutId: id,
  });
</script>

<MotionConfig transition={reduce.current ? { duration: 0 } : SPRING_LAYOUT}>
  <div
    role="radiogroup"
    class={cn("flex gap-3", orientation === "vertical" ? "flex-col" : "flex-row flex-wrap", className)}
  >
    {@render children()}
  </div>
</MotionConfig>
