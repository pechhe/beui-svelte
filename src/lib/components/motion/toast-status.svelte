<script lang="ts" module>
  import type { Component } from "svelte";
  import Bell from "@lucide/svelte/icons/bell";
  import Info from "@lucide/svelte/icons/info";
  import LoaderCircle from "@lucide/svelte/icons/loader-circle";
  import Check from "@lucide/svelte/icons/check";
  import AlertCircle from "@lucide/svelte/icons/alert-circle";
  import X from "@lucide/svelte/icons/x";
  import type { ToastStatus } from "../../hooks/use-animated-toast-stack.svelte";

  export const STATUS_ICON: Record<ToastStatus, Component> = {
    neutral: Bell,
    info: Info,
    loading: LoaderCircle,
    success: Check,
    error: AlertCircle,
  };

  export const STATUS_CLASS: Record<ToastStatus, string> = {
    neutral: "text-muted-foreground bg-primary/[0.05]",
    info: "text-primary bg-primary/10",
    loading: "text-primary bg-primary/10",
    success: "text-emerald-600 bg-emerald-500/10 dark:text-emerald-400",
    error: "text-destructive bg-destructive/10",
  };

  export { X };
  export type { ToastStatus };
</script>
