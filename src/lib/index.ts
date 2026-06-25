// Public entry point. Source-distributed: consumers compile via their Svelte/Vite build.
export { default as Switch } from "./components/motion/switch.svelte";

export { default as RadioGroup } from "./components/motion/radio.svelte";
export { default as RadioGroupItem } from "./components/motion/radio-item.svelte";
export { useRadioGroup } from "./components/motion/radio.svelte";

export { default as MorphingModal } from "./components/motion/morphing-modal.svelte";

export { default as ActionSwapButton } from "./components/motion/action-swap-button.svelte";
export { default as ActionSwapText } from "./components/motion/action-swap-text.svelte";
export { default as ActionSwapIcon } from "./components/motion/action-swap-icon.svelte";
export { default as ActionSwapBlurButton } from "./components/motion/action-swap-blur.svelte";

export { default as CommandPalette } from "./components/motion/command-palette.svelte";
export type { CommandItem } from "./components/motion/command-palette.svelte";

export { default as AnimatedToastStack } from "./components/motion/animated-toast-stack.svelte";
export {
  useAnimatedToastStack,
  type ToastStatus,
  type ToastPosition,
  type AnimatedToast,
  type AnimatedToastAction,
  type ToastInput,
  type ToastClassNames,
  type UseAnimatedToastStackOptions,
} from "./hooks/use-animated-toast-stack.svelte";

export { useHoverCapable } from "./hooks/use-hover-capable.svelte";
export { portal } from "./actions/portal";
export { cn } from "./utils";
export {
  EASE_OUT,
  EASE_IN_OUT,
  EASE_DRAWER,
  EASE_OUT_CSS,
  SPRING_PRESS,
  SPRING_SWAP,
  SPRING_PANEL,
  SPRING_LAYOUT,
  SPRING_MOUSE,
} from "./ease";
