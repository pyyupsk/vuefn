<script setup lang="ts">
import { ref } from 'vue';

import { copy } from '@/utils/copy';

const { text, label = 'Copy' } = defineProps<{ text: string; label?: string }>();

const copied = ref(false);
</script>

<template>
  <button
    type="button"
    class="h-8 cursor-pointer rounded-lg border border-border bg-card px-3 text-xs font-medium transition-colors hover:bg-accent"
    @click="copy(text, (on) => (copied = on))"
  >
    <span aria-live="polite">{{ copied ? 'Copied' : label }}</span>
  </button>
</template>
