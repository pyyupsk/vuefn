<script setup lang="ts">
const PAGE_PARTS = [
  { tag: '<script lang="ts">', what: 'loader, server functions', where: 'both' },
  { tag: '<script setup>', what: 'reads the loader data', where: 'browser' },
  { tag: '<template>', what: 'the page', where: 'browser' },
] as const;

const RUNS = [
  {
    title: 'On the Worker',
    dot: 'bg-worker',
    lines: [
      'getPost handler, env.DB and SQL',
      'the loader on the first request',
      'the server render',
    ],
  },
  {
    title: 'In the browser',
    dot: 'bg-browser',
    lines: [
      'getPost as a fetch to /_serverFn',
      'the loader on each later visit',
      'hydration and the page',
    ],
  },
] as const;
</script>

<template>
  <ol class="grid gap-4 lg:grid-cols-[1fr_auto_1fr_auto_1.15fr] lg:items-stretch">
    <li class="flex flex-col rounded-2xl border border-border bg-card p-6">
      <p class="font-mono text-xs text-muted-foreground">You write</p>
      <p class="mt-2 font-mono text-sm font-medium">src/pages/posts/$id.vue</p>
      <ul class="mt-5 space-y-2" aria-label="Blocks in the page">
        <li
          v-for="part in PAGE_PARTS"
          :key="part.tag"
          class="flex items-baseline justify-between gap-3 rounded-lg border-l-2 bg-muted px-3 py-2"
          :class="
            part.where === 'both'
              ? 'border-worker shadow-[inset_2px_0_var(--color-browser)]'
              : 'border-browser'
          "
        >
          <code class="font-mono text-snippet">{{ part.tag }}</code>
          <span class="text-right text-sm text-muted-foreground">{{ part.what }}</span>
        </li>
      </ul>
      <p class="mt-auto pt-5 text-sm text-muted-foreground">
        vuefn reads the first block. Vue compiles the other two as it always does.
      </p>
    </li>

    <li aria-hidden="true" class="grid place-items-center text-2xl text-muted-foreground">
      <span class="rotate-90 lg:rotate-0">→</span>
    </li>

    <li class="flex flex-col rounded-2xl border border-border bg-card p-6">
      <p class="font-mono text-xs text-muted-foreground">vuefn writes</p>
      <p class="mt-2 font-mono text-sm font-medium">src/.vuefn/routes/posts/$id.ts</p>
      <pre
        class="mt-5 overflow-x-auto rounded-lg bg-code px-4 py-3 font-mono text-snippet leading-6 text-code-foreground"
      ><span class="text-code-muted-foreground">// the route block, moved here</span>
export const Route =
  createFileRoute(<span class="text-brand-300">"/posts/$id"</span>)({
    component: VuefnPage,
    loader: ...,
  });</pre>
      <p class="mt-auto pt-5 text-sm text-muted-foreground">
        The path comes from the file name. TanStack Start reads this file like any route.
      </p>
    </li>

    <li aria-hidden="true" class="grid place-items-center text-2xl text-muted-foreground">
      <span class="rotate-90 lg:rotate-0">→</span>
    </li>

    <li class="grid gap-4">
      <div
        v-for="run in RUNS"
        :key="run.title"
        class="rounded-2xl border border-border bg-card p-6"
      >
        <p class="flex items-center gap-2 font-medium">
          <i class="size-2.5 rounded-full" :class="run.dot" />{{ run.title }}
        </p>
        <ul class="mt-3 space-y-1.5 text-sm text-muted-foreground">
          <li v-for="line in run.lines" :key="line">{{ line }}</li>
        </ul>
      </div>
    </li>
  </ol>
</template>
