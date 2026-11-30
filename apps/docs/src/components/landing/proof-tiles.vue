<script setup lang="ts">
import SectionHeading from '@/components/ui/section-heading.vue';
// Simple Icons (CC0), drawn in the text colour so every logo reads on the light ground
const LOGOS = import.meta.glob<string>('/src/assets/logos/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
});

defineProps<{ items: readonly (readonly [string, string, string])[] }>();
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-12">
    <div class="lg:col-span-4">
      <SectionHeading
        id="proof-h"
        lede="vuefn adds one transform. The rest is software you already know."
      >
        Built on, tested with
      </SectionHeading>
    </div>
    <dl class="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
      <div
        v-for="[name, what, logo] in items"
        :key="name"
        class="flex items-center justify-between gap-6 border-b border-border py-4"
      >
        <dt class="flex items-center gap-3 font-medium whitespace-nowrap">
          <span
            class="flex size-5 flex-none [&>svg]:size-full [&>svg]:fill-current"
            aria-hidden="true"
            v-html="LOGOS[`/src/assets/logos/${logo}.svg`]"
          />
          {{ name }}
        </dt>
        <dd class="text-right text-sm text-muted-foreground">{{ what }}</dd>
      </div>
    </dl>
  </div>
</template>
