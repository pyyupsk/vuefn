<script setup lang="ts">
import { computed } from 'vue';

// the Symbols icon theme by Miguel Solorio (MIT, src/assets/symbols/LICENSE), chosen as its theme file does
const ICONS = import.meta.glob<string>('/src/assets/symbols/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

const FILE_NAMES: Record<string, string> = { 'package.json': 'node', 'vite.config.ts': 'vite' };
const EXTENSIONS: Record<string, string> = {
  vue: 'vue',
  ts: 'ts',
  js: 'js',
  json: 'brackets-yellow',
};
// VS Code gives a compact folder like dist/client/assets the icon of its last folder
const FOLDERS: Record<string, string> = { src: 'folder-orange-code', assets: 'folder-assets' };

const props = defineProps<{ name: string; folder?: boolean }>();

const icon = computed(() => {
  if (props.folder) {
    return FOLDERS[props.name.split('/').pop() ?? ''] ?? 'folder';
  }

  const ext = props.name.slice(props.name.lastIndexOf('.') + 1);

  return FILE_NAMES[props.name] ?? EXTENSIONS[ext] ?? 'document';
});
</script>

<template>
  <span
    class="flex size-4 flex-none [&>svg]:size-full"
    aria-hidden="true"
    v-html="ICONS[`/src/assets/symbols/${icon}.svg`]"
  />
</template>
