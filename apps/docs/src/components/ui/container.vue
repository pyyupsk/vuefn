<script setup lang="ts">
const { as = 'div' } = defineProps<{ as?: 'div' | 'section' | 'main' }>();
</script>

<template>
  <component :is="as" class="mx-auto max-w-page px-margin"><slot /></component>
</template>
