<script setup lang="ts">
import Card from '@/components/ui/card.vue';
import SectionHeading from '@/components/ui/section-heading.vue';
import type { ApiRow } from '@/content/landing';

defineProps<{
  rows: readonly ApiRow[];
  flags: readonly (readonly [string, string])[];
  config: string;
}>();
</script>

<template>
  <div>
    <SectionHeading id="api-h">The whole API</SectionHeading>
    <div class="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
      <div class="lg:col-span-6">
        <Card as="ul" padding="none" class="overflow-hidden" aria-label="Exports">
          <li
            v-for="row in rows"
            :key="row.name"
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-3 last:border-b-0"
          >
            <span class="flex items-center gap-3">
              <i v-if="row.where === 'build'" class="size-2 flex-none rounded-full bg-input" />
              <i v-else class="flex size-2 flex-none overflow-hidden rounded-full">
                <i class="w-1/2 bg-worker" />
                <i class="w-1/2 bg-browser" />
              </i>
              <code class="font-mono text-sm">{{ row.name }}</code>
            </span>
            <span class="ml-auto text-right text-xs text-muted-foreground">{{ row.from }}</span>
          </li>
        </Card>
        <h3 class="mt-8 text-sm font-medium text-muted-foreground">The CLI</h3>
        <Card as="ul" padding="none" class="mt-3 overflow-hidden" aria-label="CLI flags">
          <li
            v-for="[flag, what] in flags"
            :key="flag"
            class="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-border px-5 py-3 last:border-b-0"
          >
            <code class="font-mono text-sm">{{ flag }}</code>
            <span class="ml-auto text-right text-xs text-muted-foreground">{{ what }}</span>
          </li>
        </Card>
        <p class="mt-4 flex gap-5 text-xs text-muted-foreground">
          <span class="inline-flex items-center gap-2">
            <i class="flex size-2 overflow-hidden rounded-full">
              <i class="w-1/2 bg-worker" />
              <i class="w-1/2 bg-browser" />
            </i>
            Worker and browser
          </span>
          <span class="inline-flex items-center gap-2">
            <i class="size-2 rounded-full bg-input" />
            Build time
          </span>
        </p>
      </div>
      <div class="lg:col-span-6">
        <figure class="overflow-hidden rounded-2xl bg-code text-code-foreground">
          <figcaption
            class="border-b border-code-border bg-code-header px-4 py-2.5 font-mono text-xs text-code-muted-foreground"
          >
            vite.config.ts
          </figcaption>
          <div class="code-plain px-5 py-4 font-mono text-xs leading-6" v-html="config" />
        </figure>
        <p class="mt-5 max-w-lede text-muted-foreground">
          <code class="font-mono text-sm text-foreground">vuefn()</code>
          takes the place of
          <code class="font-mono text-sm text-foreground">tanstackStart()</code>
          and takes the same options. Every other option is a TanStack route or Start option. vuefn
          adds none of its own.
        </p>
      </div>
    </div>
  </div>
</template>
