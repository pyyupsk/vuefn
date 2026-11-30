<script setup lang="ts">
import { CODICONS } from '@/content/codicons';
import type { CodiconName } from '@/content/codicons';

defineProps<{ name: CodiconName }>();
</script>

<template>
  <svg :viewBox="CODICONS[name].viewBox" fill="currentColor" aria-hidden="true" class="flex-none">
    <path
      v-for="path in CODICONS[name].paths"
      :key="path.d"
      :d="path.d"
      :fill-rule="'rule' in path ? path.rule : undefined"
      :clip-rule="'rule' in path ? path.rule : undefined"
    />
  </svg>
</template>
