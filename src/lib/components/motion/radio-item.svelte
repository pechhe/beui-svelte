<script lang="ts">
  import { motion, useReducedMotion } from "motion-sv";
  import { SPRING_LAYOUT, SPRING_PRESS } from "../../ease";
  import { cn } from "../../utils";
  import { useRadioGroup } from "./radio.svelte";

  export interface RadioGroupItemProps {
    value: string;
    label?: string;
    disabled?: boolean;
    class?: string;
    id?: string;
  }

  let { value, label, disabled = false, class: className, id: idProp }: RadioGroupItemProps = $props();

  const { value: groupValue, setValue, layoutId } = useRadioGroup();
  const reduce = useReducedMotion();
  const selected = $derived(groupValue === value);
</script>

<label
  for={idProp}
  class={cn("inline-flex items-center gap-3", disabled ? "cursor-not-allowed" : "cursor-pointer", className)}
>
  <motion.button
    id={idProp}
    type="button"
    role="radio"
    aria-checked={selected}
    disabled={disabled}
    onclick={() => !disabled && setValue(value)}
    whileTap={reduce.current || disabled ? undefined : { scale: 0.92 }}
    transition={SPRING_PRESS}
    data-state={selected ? "checked" : "unchecked"}
    class={cn(
      "relative inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 outline-none transition-colors duration-200",
      "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
      "disabled:cursor-not-allowed disabled:opacity-60",
      selected
        ? "border-primary"
        : "border-muted-foreground/50 hover:border-muted-foreground",
    )}
  >
    <!-- Gliding indicator: motion's shared layout morphs this dot between items. -->
    {#if selected}
      <motion.span
        layoutId={layoutId}
        class="absolute inset-1 rounded-full bg-primary"
        transition={reduce.current ? { duration: 0 } : SPRING_LAYOUT}
      ></motion.span>
    {/if}
  </motion.button>

  {#if label}
    <span class={cn("select-none text-sm text-foreground", disabled && "opacity-60")}>
      {label}
    </span>
  {/if}
</label>
