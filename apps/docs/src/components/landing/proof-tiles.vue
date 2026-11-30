<script setup lang="ts">
defineProps<{ items: readonly (readonly [string, string])[] }>();
</script>

<template>
  <div class="grid gap-10 lg:grid-cols-12">
    <div class="lg:col-span-4">
      <h2 id="proof-h" class="text-section leading-tight font-semibold tracking-display">
        Built on, tested with
      </h2>
      <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
        vuefn adds one transform. The rest is software you already know.
      </p>
    </div>
    <dl class="grid gap-x-10 sm:grid-cols-2 lg:col-span-8">
      <div
        v-for="[name, what] in items"
        :key="name"
        class="flex items-baseline justify-between gap-6 border-b border-border py-4"
      >
        <dt class="font-medium">{{ name }}</dt>
        <dd class="text-right text-sm text-muted-foreground">{{ what }}</dd>
      </div>
    </dl>
  </div>
</template>
