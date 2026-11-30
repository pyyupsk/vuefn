<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef } from 'vue';

import Codicon from '@/components/landing/codicon.vue';
import type { CodiconName } from '@/content/codicons';
import { SITE_URL } from '@/content/site';
import { copy } from '@/utils/copy';

// Claude and Cursor from Simple Icons (CC0), OpenAI from lobe-icons (MIT); T3 Chat has no SVG mark, so it gets its name
const LOGOS = import.meta.glob<string>(
  ['/src/assets/logos/claude.svg', '/src/assets/logos/cursor.svg', '/src/assets/logos/openai.svg'],
  {
    eager: true,
    query: '?raw',
    import: 'default',
  },
);

const { slug, markdown } = defineProps<{ slug: string; markdown: string }>();

const open = ref(false);
const copied = ref(false);
const alignLeft = ref(false);
const root = useTemplateRef<HTMLElement>('root');
const toggle = useTemplateRef<HTMLButtonElement>('toggle');

const items = computed(() => {
  const prompt = encodeURIComponent(
    `Read ${SITE_URL}/docs/${slug}.md so I can ask questions about it.`,
  );
  const ask = 'Ask questions about this page';

  return [
    {
      label: 'View as Markdown',
      text: 'Open this page in Markdown',
      href: `/docs/${slug}.md`,
      icon: 'markdown' as CodiconName,
    },
    {
      label: 'Open in Claude',
      text: ask,
      href: `https://claude.ai/new?q=${prompt}`,
      logo: 'claude',
    },
    {
      label: 'Open in ChatGPT',
      text: ask,
      href: `https://chatgpt.com/?q=${prompt}`,
      logo: 'openai',
    },
    {
      label: 'Open in T3 Chat',
      text: ask,
      href: `https://t3.chat/new?q=${prompt}`,
      mark: 'T3',
    },
    {
      label: 'Open in Cursor',
      text: ask,
      href: `https://cursor.com/link/prompt?text=${prompt}`,
      logo: 'cursor',
    },
  ];
});

// the menu is w-72 (18rem); when the buttons sit near the left edge, it opens to the right
function onToggle() {
  const right = root.value?.getBoundingClientRect().right ?? 0;

  alignLeft.value = right < 18 * 16 + 16;
  open.value = !open.value;
}

function onOutside(event: PointerEvent) {
  if (open.value && !root.value?.contains(event.target as Node | null)) {
    open.value = false;
  }
}

function onEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && open.value) {
    open.value = false;
    toggle.value?.focus();
  }
}

onMounted(() => window.addEventListener('pointerdown', onOutside));
onBeforeUnmount(() => window.removeEventListener('pointerdown', onOutside));
</script>

<template>
  <div ref="root" class="relative flex" @keydown="onEscape">
    <button
      type="button"
      class="flex h-8 cursor-pointer items-center gap-1.5 rounded-l-lg border border-border bg-card px-3 text-xs font-medium transition-colors hover:bg-accent"
      @click="copy(markdown, (on) => (copied = on))"
    >
      <Codicon name="copy" class="size-3.5" />
      <span aria-live="polite">{{ copied ? 'Copied' : 'Copy page' }}</span>
    </button>
    <button
      ref="toggle"
      type="button"
      class="grid h-8 w-8 cursor-pointer place-items-center rounded-r-lg border border-l-0 border-border bg-card transition-colors hover:bg-accent"
      aria-label="More ways to use this page"
      aria-controls="page-actions"
      :aria-expanded="open"
      @click="onToggle"
    >
      <Codicon
        name="chevron-down"
        class="size-4 transition-transform"
        :class="open ? 'rotate-180' : ''"
      />
    </button>

    <ul
      v-show="open"
      id="page-actions"
      :class="alignLeft ? 'left-0' : 'right-0'"
      class="absolute top-full z-20 mt-2 w-72 rounded-xl border border-border bg-card p-1.5 shadow-xl shadow-foreground/10"
    >
      <li v-for="item in items" :key="item.label">
        <a
          :href="item.href"
          target="_blank"
          rel="noopener"
          class="flex items-start gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-accent focus-visible:bg-accent"
          @click="open = false"
        >
          <span
            v-if="item.logo"
            class="mt-0.5 flex size-4 flex-none [&>svg]:size-full [&>svg]:fill-current"
            aria-hidden="true"
            v-html="LOGOS[`/src/assets/logos/${item.logo}.svg`]"
          />
          <span
            v-else-if="item.mark"
            class="mt-0.5 flex size-4 flex-none items-center justify-center font-mono text-tag font-bold"
            aria-hidden="true"
            >{{ item.mark }}</span
          >
          <Codicon v-else-if="item.icon" :name="item.icon" class="mt-0.5 size-4" />
          <span>
            <span class="block text-sm font-medium">{{ item.label }}</span>
            <span class="block text-xs text-muted-foreground">{{ item.text }}</span>
          </span>
        </a>
      </li>
    </ul>
  </div>
</template>
