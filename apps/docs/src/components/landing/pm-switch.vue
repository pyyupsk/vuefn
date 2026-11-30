<script setup lang="ts">
import { useManager } from '@/hooks/usePackageManager';
import { MANAGERS } from '@/utils/package-manager';

const { manager, pick } = useManager();
</script>

<template>
  <div
    class="inline-flex rounded-full border border-border bg-card p-1"
    role="group"
    aria-label="Package manager"
  >
    <button
      v-for="name in MANAGERS"
      :key="name"
      type="button"
      :aria-pressed="name === manager"
      class="h-8 cursor-pointer rounded-full px-3.5 text-sm text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
      @click="pick(name)"
    >
      {{ name }}
    </button>
  </div>
</template>
