<script setup lang="ts">
defineProps<{ steps: readonly { title: string; text: string; screen: string }[] }>();
</script>

<template>
  <div>
    <h2 id="cli-h" class="text-section leading-tight font-semibold tracking-display">
      From zero to a page
    </h2>
    <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
      The CLI makes the app, and Vite runs it on workerd from the first page.
    </p>
    <ol class="mt-12 grid gap-6 lg:grid-cols-3">
      <li v-for="(step, index) in steps" :key="step.title" class="flex flex-col">
        <p class="flex items-baseline gap-3">
          <span
            class="grid size-7 flex-none place-items-center rounded-full border border-border bg-card font-mono text-xs"
            >{{ index + 1 }}</span
          >
          <span class="text-lg font-medium">{{ step.title }}</span>
        </p>
        <p class="mt-2 pl-10 text-muted-foreground">{{ step.text }}</p>
        <pre
          class="mt-5 flex-1 overflow-x-auto rounded-2xl bg-code px-5 py-4 font-mono text-xs leading-6 text-code-foreground"
          >{{ step.screen }}</pre>
      </li>
    </ol>
  </div>
</template>
