<script setup lang="ts">
import { computed } from 'vue';

import PmSwitch from '@/components/landing/pm-switch.vue';
import Card from '@/components/ui/card.vue';
import CopyButton from '@/components/ui/copy-button.vue';
import { useManager } from '@/hooks/usePackageManager';
import { forManager } from '@/utils/package-manager';

const { manager } = useManager();

const command = computed(() => forManager('npm create vuefn@latest', manager.value));
</script>

<template>
  <Card padding="none" class="max-w-md overflow-hidden">
    <div class="border-b border-border p-2">
      <PmSwitch class="border-0 bg-transparent p-0" />
    </div>
    <div class="flex items-center justify-between gap-3 py-2 pr-2 pl-4">
      <code class="truncate font-mono text-sm">{{ command }}</code>
      <CopyButton class="flex-none" :text="command" :aria-label="`Copy ${command}`" />
    </div>
  </Card>
</template>
