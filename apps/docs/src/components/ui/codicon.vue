<script setup lang="ts">
import { CODICONS } from '@/content/codicons';
import type { CodiconName } from '@/content/codicons';

const SIZES = { sm: 'size-3.5', md: 'size-4', lg: 'size-6' } as const;

const { name, size = 'md' } = defineProps<{ name: CodiconName; size?: keyof typeof SIZES }>();
</script>

<template>
  <svg
    :viewBox="CODICONS[name].viewBox"
    fill="currentColor"
    aria-hidden="true"
    class="flex-none"
    :class="SIZES[size]"
  >
    <path
      v-for="path in CODICONS[name].paths"
      :key="path.d"
      :d="path.d"
      :fill-rule="'rule' in path ? path.rule : undefined"
      :clip-rule="'rule' in path ? path.rule : undefined"
    />
  </svg>
</template>
