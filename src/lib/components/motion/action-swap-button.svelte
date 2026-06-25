<script lang="ts" module>
  import type { Snippet } from "svelte";

  export interface ActionSwapItem {
    id: string;
    label: Snippet;
    icon?: Snippet;
    ariaLabel?: string;
  }

  export type ActionSwapButtonVariant = "primary" | "secondary" | "outline" | "ghost";
  export type ActionSwapButtonSize = "sm" | "md" | "lg" | "icon";
  export type ActionSwapAnimation = "blur" | "roll" | "cascade";

  export const VARIANT_CLASS: Record<ActionSwapButtonVariant, string> = {
    primary: "bg-primary text-primary-foreground hover:bg-primary/90",
    secondary: "border border-border bg-card text-foreground hover:border-border",
    outline: "border border-border bg-transparent text-foreground hover:bg-primary/5",
    ghost: "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
  };

  export const SIZE_CLASS: Record<ActionSwapButtonSize, string> = {
    sm: "h-8 gap-1.5 rounded-full px-3 text-xs",
    md: "h-10 gap-2 rounded-full px-4 text-sm",
    lg: "h-12 gap-2.5 rounded-full px-5 text-base",
    icon: "h-10 w-10 rounded-full",
  };
</script>

<script lang="ts">
  import { motion, useReducedMotion } from "motion-sv";
  import { SPRING_PRESS } from "../../ease";
  import { cn } from "../../utils";
  import ActionSwapText from "./action-swap-text.svelte";
  import ActionSwapIcon from "./action-swap-icon.svelte";

  interface ActionSwapButtonProps {
    items: ActionSwapItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string, item: ActionSwapItem) => void;
    variant?: ActionSwapButtonVariant;
    size?: ActionSwapButtonSize;
    animation?: ActionSwapAnimation;
    iconOnly?: boolean;
    cycle?: boolean;
    disabled?: boolean;
    class?: string;
  }

  let {
    items,
    value,
    defaultValue,
    onValueChange,
    variant = "secondary",
    size = "md",
    animation = "blur",
    iconOnly,
    cycle = true,
    disabled = false,
    class: className,
  }: ActionSwapButtonProps = $props();

  const reduce = useReducedMotion();
  const resolvedIconOnly = $derived(iconOnly ?? size === "icon");

  let internalValue = $state(defaultValue ?? items[0]?.id);
  const currentValue = $derived(value ?? internalValue);
  const activeIndex = $derived(Math.max(0, items.findIndex((item) => item.id === currentValue)));
  const activeItem = $derived(items[activeIndex] ?? items[0]);
  const hasIcon = $derived(items.some((item) => item.icon));
  const nextItem = $derived(
    cycle && items.length > 0 ? items[(activeIndex + 1) % items.length] : undefined,
  );

  const accessibleLabel = $derived(
    activeItem?.ariaLabel ?? (resolvedIconOnly ? undefined : undefined),
  );

  function handleClick() {
    if (disabled || !cycle || !nextItem) return;
    if (value === undefined) internalValue = nextItem.id;
    onValueChange?.(nextItem.id, nextItem);
  }
</script>

{#if activeItem}
  <motion.button
    type="button"
    disabled={disabled}
    whileTap={reduce.current || disabled ? undefined : { scale: 0.97 }}
    transition={SPRING_PRESS}
    aria-label={accessibleLabel}
    onclick={handleClick}
    class={cn(
      "inline-flex items-center justify-center overflow-hidden font-medium transition-colors",
      "disabled:pointer-events-none disabled:opacity-50",
      VARIANT_CLASS[variant],
      SIZE_CLASS[size],
      className,
    )}
  >
    {#if hasIcon}
      <ActionSwapIcon value={activeItem.id} animation={animation} class="h-4 w-4">
        {#if activeItem.icon}
          {@render activeItem.icon()}
        {/if}
      </ActionSwapIcon>
    {/if}

    {#if !resolvedIconOnly}
      <ActionSwapText value={activeItem.id} animation={animation}>
        {@render activeItem.label()}
      </ActionSwapText>
    {/if}
  </motion.button>
{/if}
