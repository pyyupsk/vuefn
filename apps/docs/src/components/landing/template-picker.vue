<script setup lang="ts">
import FileIcon from '@/components/landing/file-icon.vue';
import PmSwitch from '@/components/landing/pm-switch.vue';
import type { Template } from '@/content/landing';
import { useManager } from '@/hooks/usePackageManager';
import { forManager } from '@/utils/package-manager';

defineProps<{ templates: readonly Template[]; html: readonly string[] }>();

const { manager } = useManager();

function command(name: string) {
  return forManager(`npm create vuefn@latest -- --template ${name}`, manager.value);
}
</script>

<template>
  <div>
    <h2 id="templates-h" class="text-section leading-tight font-semibold tracking-display">
      Start from a template
    </h2>
    <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
      The CLI asks which one you want and can install the dependencies for you.
    </p>
    <PmSwitch class="mt-6" />
    <ul class="mt-12 grid gap-4 lg:grid-cols-3">
      <li
        v-for="(template, index) in templates"
        :key="template.name"
        class="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-6"
      >
        <h3 class="font-mono text-lg font-medium">{{ template.name }}</h3>
        <p class="mt-2 text-muted-foreground">{{ template.description }}</p>
        <ul
          class="mt-6 space-y-1.5 border-t border-border pt-5 text-sm"
          :aria-label="`Files in the ${template.name} template`"
        >
          <li
            v-for="[path, why, main] in template.files"
            :key="path"
            class="flex items-center gap-2"
          >
            <FileIcon :name="path.split('/').pop() ?? path" />
            <code
              class="truncate font-mono"
              :class="main ? 'font-medium' : 'text-muted-foreground'"
              >{{ path }}</code
            >
            <span class="ml-auto flex-none text-xs text-muted-foreground">{{ why }}</span>
          </li>
        </ul>
        <div
          class="code-plain my-6 overflow-hidden rounded-xl bg-code px-4 py-3 font-mono text-xs leading-5"
          v-html="html[index]"
        />
        <code
          class="mt-auto block overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs whitespace-nowrap"
          >{{ command(template.name) }}</code
        >
      </li>
    </ul>
  </div>
</template>
