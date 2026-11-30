<script setup lang="ts">
const SPACES = {
  none: '',
  section: 'py-section',
  end: 'pb-section',
  hero: 'pt-16 lg:pt-24',
} as const;

const { as = 'div', space = 'none' } = defineProps<{
  as?: 'div' | 'section' | 'main';
  space?: keyof typeof SPACES;
}>();
</script>

<template>
  <component :is="as" class="mx-auto max-w-page px-margin" :class="SPACES[space]">
    <slot />
  </component>
</template>
