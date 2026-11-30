<script setup lang="ts">
import Card from '@/components/ui/card.vue';
import SectionHeading from '@/components/ui/section-heading.vue';
import type { Feature } from '@/content/landing';

defineProps<{ features: readonly Feature[] }>();
</script>

<template>
  <div>
    <SectionHeading id="features-h">What one file gives you</SectionHeading>
    <ul class="mt-12 grid gap-4 md:grid-cols-2">
      <Card
        v-for="feature in features"
        :key="feature.id"
        as="li"
        padding="lg"
        class="flex flex-col"
      >
        <h3 class="text-lg font-medium">{{ feature.title }}</h3>
        <p class="mt-2 max-w-md text-muted-foreground">{{ feature.text }}</p>

        <div
          class="mt-8 flex flex-1 flex-col justify-center gap-2 rounded-xl border border-border bg-background p-4 font-mono text-snippet leading-6"
          aria-hidden="true"
        >
          <template v-if="feature.id === 'server'">
            <p class="text-xs text-muted-foreground">src/pages/posts/$id.vue</p>
            <p class="rounded-md border-l-2 border-worker bg-worker/8 px-3 py-1.5">
              export const getPost = createServerFn()
              <br />
              &nbsp;&nbsp;.handler(() =&gt; env.DB.prepare(…))
            </p>
            <p class="mt-2 text-xs text-muted-foreground">what the browser bundle keeps</p>
            <p class="rounded-md border-l-2 border-browser bg-browser/10 px-3 py-1.5">
              getPost() → GET /_serverFn/…
            </p>
          </template>

          <template v-else-if="feature.id === 'typed'">
            <p class="text-xs text-muted-foreground">
              <span>src/pages/posts/</span>
              <b class="text-foreground">$id</b>
              <span>.vue</span>
            </p>
            <p>const { id } = route.useParams();</p>
            <p
              class="self-start rounded-md border border-border bg-card px-3 py-1.5 shadow-lg shadow-foreground/5"
            >
              <span class="text-brand-700">(property)</span>
              id:
              <span class="font-medium">string</span>
            </p>
            <p class="text-xs text-muted-foreground">
              path from the file name:
              <span class="text-foreground">"/posts/$id"</span>
            </p>
          </template>

          <template v-else-if="feature.id === 'workers'">
            <p class="flex flex-wrap justify-between gap-x-4">
              <span>env.DB.prepare(…)</span>
              <span class="text-muted-foreground">D1 binding "DB"</span>
            </p>
            <p class="flex flex-wrap justify-between gap-x-4 border-t border-border pt-2">
              <span>prerender: { enabled: true }</span>
              <span class="text-muted-foreground">static HTML</span>
            </p>
            <p class="flex flex-wrap justify-between gap-x-4 border-t border-border pt-2">
              <span>other pages</span>
              <span class="text-muted-foreground">rendered by the Worker</span>
            </p>
          </template>

          <template v-else>
            <p class="text-xs text-muted-foreground">vite.config.ts</p>
            <p>plugins: [</p>
            <p class="pl-4">cloudflare(…),</p>
            <p class="-mx-2 rounded-md bg-brand-50 px-2 pl-6 text-brand-800">
              vuefn(),
              <span class="text-brand-700">// moves the route block</span>
            </p>
            <p class="pl-4">vue(),</p>
            <p>]</p>
          </template>
        </div>
      </Card>
    </ul>
  </div>
</template>
