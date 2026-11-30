<script setup lang="ts">
const PADDINGS = { none: '', md: 'p-6', lg: 'p-6 lg:p-8' } as const;

const { as = 'div', padding = 'md' } = defineProps<{
  as?: 'div' | 'li' | 'ul';
  padding?: keyof typeof PADDINGS;
}>();
</script>

<template>
  <component :is="as" class="rounded-2xl border border-border bg-card" :class="PADDINGS[padding]">
    <slot />
  </component>
</template>
