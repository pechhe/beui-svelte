<script lang="ts" module>
  // Module-scope counter for unique element ids (Svelte has no useId()).
  let switchCounter = 0;
</script>

<script lang="ts">
  import { animate, motion, createLayoutMotion, MotionConfig, useReducedMotion } from "motion-sv";
  import { cn } from "../../utils";

  // Heavy, deliberate thumb — high mass keeps the travel weighty without wobble.
  const THUMB_SPRING = { type: "spring", stiffness: 800, damping: 80, mass: 4 } as const;

  interface SwitchProps {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    disabled?: boolean;
    label?: string;
    class?: string;
  }

  let {
    checked,
    onCheckedChange,
    disabled = false,
    label,
    class: className,
  }: SwitchProps = $props();

  const reduce = useReducedMotion();

  // Unique id so the <label> can point at the <button> (React used useId()).
  const id = `beui-switch-${switchCounter++}`;

  // The layout namespace gives us a `.button` / `.div` whose layout changes are
  // tracked. We wrap state mutations in `layout.update.with(...)` so motion
  // captures the before/after snapshot of the thumb as it travels.
  const layout = createLayoutMotion(motion);

  let isPressed = $state(false);
  let isPointer = $state(false);
  let thumbEl = $state<HTMLDivElement | null>(null);

  // Disabled shake feedback when pressed (React used useEffect + animate()).
  $effect(() => {
    if (!thumbEl || reduce.current) return;
    if (disabled && isPressed) {
      const controls = animate(thumbEl, { x: [0, -2, 2, -1, 0] }, { delay: 0.2, duration: 0.6 });
      return () => controls.stop();
    }
  });

  // Squish toward the destination while active.
  const squish = $derived(!disabled && isPointer && isPressed && !reduce.current);

  // Toggle wrapped so the layout animation picks up the thumb repositioning.
  const toggle = layout.update.with(() => {
    if (!disabled) onCheckedChange(!checked);
  });

  const onPointerDown = (e: PointerEvent) => {
    isPressed = true;
    isPointer = e.type.startsWith("pointer");
  };
</script>

<MotionConfig transition={reduce.current ? { duration: 0 } : THUMB_SPRING}>
  <span class={cn("inline-flex items-center gap-3", className)}>
    <motion.button
      {id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onclick={toggle}
      onpointerdown={onPointerDown}
      onpointerup={() => (isPressed = false)}
      onpointerleave={() => (isPressed = false)}
      initial={false}
      data-state={checked ? "checked" : "unchecked"}
      class={cn(
        "group peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center px-1 rounded-full outline-none transition-colors duration-200",
        "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        "disabled:cursor-not-allowed disabled:opacity-60",
        checked ? "justify-end bg-primary" : "justify-start bg-muted-foreground/60",
      )}
    >
      <!-- Thumb: layout-tracked so its slide between ends animates with the spring. -->
      <layout.div
        bind:this={thumbEl}
        layoutDependency={checked}
        animate={{ scale: squish ? 0.9 : 1 }}
        class="pointer-events-none block h-5 w-5 rounded-full bg-background shadow-md"
      >
        <!-- Stretch toward the destination while active. -->
        <div class={cn("size-5", squish && (checked ? "ml-1" : "mr-1"))}></div>
      </layout.div>
    </motion.button>

    {#if label}
      <label for={id} class="cursor-pointer text-sm text-foreground">
        {label}
      </label>
    {/if}
  </span>
</MotionConfig>
