<script setup lang="ts">
import { computed, ref } from 'vue';

import type { Template } from '@/content/landing';
import { useManager } from '@/hooks/usePackageManager';
import { forManager } from '@/utils/package-manager';

const props = defineProps<{ templates: readonly Template[]; html: readonly string[] }>();

const { manager } = useManager();

const active = ref(0);
const template = computed(() => props.templates[active.value]);
const command = computed(() =>
  forManager(`npm create vuefn@latest my-app -- --template ${template.value?.name}`, manager.value),
);
</script>

<template>
  <div>
    <div class="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h2 id="templates-h" class="text-section leading-tight font-semibold tracking-display">
          Start from a template
        </h2>
        <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
          The CLI asks which one you want and can install the dependencies for you.
        </p>
      </div>
      <div class="inline-flex rounded-full border border-border bg-card p-1">
        <button
          v-for="(item, index) in templates"
          :key="item.name"
          type="button"
          :aria-pressed="index === active"
          class="h-9 cursor-pointer rounded-full px-5 text-sm text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
          @click="active = index"
        >
          {{ item.name }}
        </button>
      </div>
    </div>
    <div
      class="mt-10 grid overflow-hidden rounded-2xl border border-border bg-card lg:grid-cols-12"
    >
      <div class="flex min-w-0 flex-col gap-6 p-6 lg:col-span-5 lg:p-8">
        <p class="text-lg">{{ template?.description }}</p>
        <ul
          class="space-y-2 text-sm text-muted-foreground"
          :aria-label="`Files in the ${template?.name} template`"
        >
          <li v-for="[path, why, main] in template?.files" :key="path" class="flex gap-3">
            <code class="font-mono" :class="main ? 'font-medium text-foreground' : ''">{{
              path
            }}</code>
            <span>{{ why }}</span>
          </li>
        </ul>
        <code
          class="mt-auto block max-w-full overflow-x-auto rounded-xl bg-muted px-4 py-3 font-mono text-sm whitespace-nowrap"
          >{{ command }}</code
        >
      </div>
      <figure class="flex min-w-0 flex-col bg-code lg:col-span-7">
        <figcaption
          class="border-b border-code-border px-6 py-3 font-mono text-xs text-code-muted-foreground"
        >
          {{ template?.files.find(([, , main]) => main)?.[0] }}
        </figcaption>
        <div
          class="code-plain flex flex-1 flex-col justify-center px-6 py-6 font-mono text-snippet leading-7"
          v-html="html[active]"
        />
      </figure>
    </div>
  </div>
</template>
