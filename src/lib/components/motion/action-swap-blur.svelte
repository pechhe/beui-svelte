<script lang="ts">
  // Convenience wrapper: ActionSwapButton locked to the "blur" swap.
  // Mirrors the React ActionSwapBlurButton from beUI. If you don't need the
  // named variant, use ActionSwapButton with animation="blur" directly.
  import ActionSwapButton, {
    type ActionSwapItem,
    type ActionSwapButtonVariant,
    type ActionSwapButtonSize,
  } from "./action-swap-button.svelte";

  let {
    items,
    value,
    defaultValue,
    onValueChange,
    variant = "secondary",
    size = "md",
    iconOnly,
    cycle = true,
    disabled = false,
    class: className,
  }: {
    items: ActionSwapItem[];
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string, item: ActionSwapItem) => void;
    variant?: ActionSwapButtonVariant;
    size?: ActionSwapButtonSize;
    iconOnly?: boolean;
    cycle?: boolean;
    disabled?: boolean;
    class?: string;
  } = $props();
</script>

<ActionSwapButton
  {items}
  {value}
  {defaultValue}
  {onValueChange}
  {variant}
  {size}
  {iconOnly}
  {cycle}
  {disabled}
  class={className}
  animation="blur"
></ActionSwapButton>
