<script setup lang="ts">
import { computed, ref } from 'vue';

import PmSwitch from '@/components/landing/pm-switch.vue';
import { useManager } from '@/hooks/usePackageManager';
import { copy } from '@/utils/copy';
import { forManager } from '@/utils/package-manager';

const { manager } = useManager();

const copied = ref(false);

const command = computed(() => forManager('npm create vuefn@latest', manager.value));
</script>

<template>
  <div class="max-w-md overflow-hidden rounded-2xl border border-border bg-card">
    <div class="border-b border-border p-2">
      <PmSwitch class="border-0 bg-transparent p-0" />
    </div>
    <div class="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
      <code class="truncate font-mono text-sm">{{ command }}</code>
      <button
        type="button"
        class="h-8 flex-none cursor-pointer rounded-lg border border-border px-3 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        :aria-label="`Copy ${command}`"
        @click="copy(command, (on) => (copied = on))"
      >
        <span aria-live="polite">{{ copied ? 'Copied' : 'Copy' }}</span>
      </button>
    </div>
  </div>
</template>
