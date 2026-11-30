<script setup lang="ts">
// two roots, so the class goes on the heading, not on both
defineOptions({ inheritAttrs: false });

const { id, lede } = defineProps<{ id: string; lede?: string }>();
</script>

<template>
  <h2 :id v-bind="$attrs" class="text-section leading-tight font-semibold tracking-display">
    <slot />
  </h2>
  <p v-if="lede" class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
    {{ lede }}
  </p>
</template>
