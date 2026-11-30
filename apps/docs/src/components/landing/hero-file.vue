<script setup lang="ts">
import { computed, nextTick, ref } from 'vue';

import FileIcon from '@/components/landing/file-icon.vue';
import Codicon from '@/components/ui/codicon.vue';
import type { CodiconName } from '@/content/codicons';
import type { HeroFile, Where } from '@/content/landing';

const LANGUAGES: Record<string, string> = { vue: 'Vue', ts: 'TypeScript', js: 'JavaScript' };

const ACTIVITY: readonly CodiconName[] = [
  'files',
  'search',
  'source-control',
  'debug-alt',
  'extensions',
];

// the explorer as VS Code shows it with compact folders; .vuefn and dist are git-ignored, so they are dimmed
type Row = Readonly<{
  depth: number;
  name: string;
  folder?: boolean;
  ignored?: boolean;
  file?: string;
}>;
const TREE: readonly Row[] = [
  { depth: 0, name: 'dist/client/assets', folder: true, ignored: true },
  { depth: 1, name: '$id.js', file: 'browser', ignored: true },
  { depth: 0, name: 'src', folder: true },
  { depth: 1, name: '.vuefn/routes/posts', folder: true, ignored: true },
  { depth: 2, name: '$id.ts', file: 'route', ignored: true },
  { depth: 1, name: 'pages/posts', folder: true },
  { depth: 2, name: '$id.vue', file: 'page' },
  { depth: 0, name: 'package.json' },
  { depth: 0, name: 'vite.config.ts' },
  { depth: 0, name: 'wrangler.jsonc' },
];

const props = defineProps<{ files: readonly HeroFile[]; html: readonly string[] }>();

const active = ref(0);
const hovered = ref<Where | ''>('');
const cursor = ref(1);

const file = computed(() => props.files[active.value]);
const readout = computed(() =>
  hovered.value ? file.value?.says[hovered.value] : 'Point at or tap a line to see where it runs.',
);
const language = computed(() => LANGUAGES[file.value?.name.split('.').pop() ?? '']);

function pick(index: number) {
  active.value = index;
  hovered.value = '';
  cursor.value = 1;
}

function pickId(id: string | undefined) {
  const index = props.files.findIndex((item) => item.id === id);

  if (index >= 0) {
    pick(index);
  }
}

function onPoint(event: PointerEvent) {
  const line = (event.target as Element | null)?.closest<HTMLElement>('.line');
  hovered.value = (line?.dataset.where as Where | undefined) ?? '';

  if (line) {
    cursor.value = [...(line.parentElement?.children ?? [])].indexOf(line) + 1;
  }
}

// a tap ends with a pointerleave, so keep the line it picked
function onLeave(event: PointerEvent) {
  if (event.pointerType !== 'touch') {
    hovered.value = '';
  }
}

async function onKey(event: KeyboardEvent) {
  const next = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];

  if (!next) {
    return;
  }

  event.preventDefault();
  const list = event.currentTarget as HTMLElement;
  pick((active.value + next + props.files.length) % props.files.length);
  // the new tab is selected only after Vue renders
  await nextTick();
  list.querySelector<HTMLElement>('[aria-selected=true]')?.focus();
}
</script>

<template>
  <figure
    class="w-full min-w-0 overflow-hidden rounded-xl border border-ide-border bg-ide-editor font-ide text-snippet text-ide-foreground shadow-2xl shadow-foreground/20"
    :data-hover="hovered"
  >
    <div class="relative flex h-9 items-center border-b border-ide-border bg-ide-chrome px-3.5">
      <span class="flex gap-2" aria-hidden="true">
        <i class="size-3 rounded-full bg-ide-close" />
        <i class="size-3 rounded-full bg-ide-minimize" />
        <i class="size-3 rounded-full bg-ide-zoom" />
      </span>
      <span
        class="absolute left-1/2 hidden h-6 w-2/5 max-w-md -translate-x-1/2 items-center justify-center gap-1.5 rounded-md border border-ide-border bg-ide-input text-xs text-ide-muted sm:flex"
        aria-hidden="true"
      >
        <Codicon size="sm" name="search" />
        vuefn
      </span>
    </div>

    <div class="flex">
      <div
        class="hidden w-12 flex-none flex-col items-center justify-between border-r border-ide-border bg-ide-chrome md:flex"
        aria-hidden="true"
      >
        <span class="flex flex-col">
          <span
            v-for="icon in ACTIVITY"
            :key="icon"
            class="grid size-12 place-items-center border-l-2"
            :class="
              icon === 'files'
                ? 'border-ide-accent text-ide-active'
                : 'border-transparent text-ide-icon'
            "
          >
            <Codicon size="lg" :name="icon" />
          </span>
        </span>
        <span class="flex flex-col text-ide-icon">
          <span class="grid size-12 place-items-center"><Codicon size="lg" name="account" /></span>
          <span class="grid size-12 place-items-center">
            <Codicon size="lg" name="settings-gear" />
          </span>
        </span>
      </div>

      <div
        class="hidden w-56 flex-none border-r border-ide-border bg-ide-chrome lg:block"
        aria-hidden="true"
      >
        <p class="flex h-9 items-center justify-between pr-2 pl-5 text-ide-label">
          EXPLORER
          <Codicon name="ellipsis" />
        </p>
        <p class="flex h-5.5 items-center gap-0.5 pl-0.5 text-ide-label font-bold">
          <Codicon name="chevron-down" />
          VUEFN
        </p>
        <div
          v-for="row in TREE"
          :key="row.name + row.depth"
          class="flex h-5.5 items-center gap-1.5 pr-2 pl-(--indent) whitespace-nowrap"
          :class="[
            row.file === file?.id ? 'bg-ide-selection' : '',
            row.file && row.file !== file?.id ? 'cursor-pointer hover:bg-ide-hover' : '',
            row.ignored ? 'text-ide-ignored' : '',
          ]"
          :style="{ '--indent': `${row.depth * 8 + (row.folder ? 4 : 24)}px` }"
          @click="pickId(row.file)"
        >
          <Codicon v-if="row.folder" name="chevron-down" class="-mr-1" />
          <FileIcon :name="row.name" :folder="row.folder" />
          <span class="truncate">{{ row.name }}</span>
        </div>
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex h-9 items-stretch bg-ide-chrome">
          <div
            class="flex min-w-0 overflow-x-auto"
            role="tablist"
            aria-label="Files"
            @keydown="onKey"
          >
            <button
              v-for="(item, index) in files"
              :id="`tab-${item.id}`"
              :key="item.id"
              type="button"
              role="tab"
              :aria-label="item.label"
              :aria-selected="index === active"
              :aria-controls="`panel-${item.id}`"
              :tabindex="index === active ? 0 : -1"
              class="group flex flex-none cursor-pointer items-center gap-1.5 border-t border-r border-r-ide-border pr-2 pl-3 whitespace-nowrap"
              :class="
                index === active
                  ? 'border-t-ide-accent bg-ide-editor text-ide-bright'
                  : 'border-b border-t-transparent border-b-ide-border text-ide-muted'
              "
              @click="pick(index)"
            >
              <FileIcon :name="item.name" />
              {{ item.name }}
              <span
                class="rounded"
                :class="index === active ? '' : 'opacity-0 group-hover:opacity-100'"
              >
                <Codicon name="close" />
              </span>
            </button>
          </div>
          <span
            class="hidden flex-1 items-center justify-end gap-3 border-b border-ide-border pr-3 text-ide-icon sm:flex"
            aria-hidden="true"
          >
            <Codicon name="split-horizontal" />
            <Codicon name="ellipsis" />
          </span>
        </div>

        <p
          class="flex h-5.5 items-center gap-0.5 overflow-hidden px-3 whitespace-nowrap text-ide-breadcrumb"
          aria-hidden="true"
        >
          <template v-for="part in file?.folder.split('/')" :key="part">
            {{ part }}
            <Codicon name="chevron-right" />
          </template>
          <FileIcon :name="file?.name ?? ''" class="mr-1" />
          {{ file?.name }}
        </p>

        <div class="flex min-h-0">
          <div
            :id="`panel-${file?.id}`"
            class="code-lines h-90 min-w-0 flex-1 overflow-auto font-ide-mono text-snippet leading-5 lg:h-110"
            role="tabpanel"
            tabindex="0"
            :aria-labelledby="`tab-${file?.id}`"
            @pointerover="onPoint"
            @pointerleave="onLeave"
            v-html="html[active]"
          />
          <div
            class="code-minimap pointer-events-none hidden h-110 w-16 flex-none overflow-hidden lg:block"
            aria-hidden="true"
            v-html="html[active]"
          />
        </div>
      </div>
    </div>

    <figcaption
      class="flex min-h-6 flex-wrap items-center gap-x-3 border-t border-ide-border bg-ide-chrome pr-3 text-xs"
    >
      <span
        class="flex min-h-6 items-center self-stretch bg-ide-accent px-2.5 text-ide-bright"
        aria-hidden="true"
      >
        <Codicon name="remote" />
      </span>
      <span class="hidden items-center gap-1 sm:flex" aria-hidden="true">
        <Codicon size="sm" name="source-control" />
        main
      </span>
      <span class="hidden items-center gap-1 sm:flex" aria-hidden="true">
        <Codicon size="sm" name="error" />
        0
        <Codicon size="sm" name="warning" class="ml-1" />
        0
      </span>
      <span class="min-w-0 flex-1 py-1 sm:truncate" aria-live="polite">{{ readout }}</span>
      <span class="hidden gap-3 xl:flex" aria-hidden="true">
        <span>Ln {{ cursor }}, Col 1</span>
        <span>Spaces: 2</span>
        <span>UTF-8</span>
        <span>LF</span>
        <span>{{ language }}</span>
      </span>
      <span class="flex items-center gap-3">
        <span class="inline-flex items-center gap-1.5">
          <i class="size-2 rounded-full bg-worker" />
          Worker
        </span>
        <span class="inline-flex items-center gap-1.5">
          <i class="size-2 rounded-full bg-browser" />
          Browser
        </span>
        <span class="inline-flex items-center gap-1.5">
          <i class="flex size-2 overflow-hidden rounded-full">
            <i class="w-1/2 bg-worker" />
            <i class="w-1/2 bg-browser" />
          </i>
          Both
        </span>
      </span>
      <Codicon size="sm" name="bell" class="hidden sm:block" />
    </figcaption>
  </figure>
</template>
