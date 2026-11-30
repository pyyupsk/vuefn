<script setup lang="ts">
import PmSwitch from '@/components/landing/pm-switch.vue';
import { useManager } from '@/hooks/usePackageManager';
import { forManager } from '@/utils/package-manager';

defineProps<{ steps: readonly { title: string; text: string; screen: string }[] }>();

const { manager } = useManager();

// the ANSI colours of @clack/prompts, from the marks in CLI_STEPS
const STYLES: Record<string, string> = {
  g: 'text-code-muted-foreground',
  c: 'text-code-cyan',
  G: 'text-brand-400',
  d: 'opacity-60',
  i: 'bg-code-foreground text-code',
};

/** The screen as styled parts, with each command, after a prompt or an indent, in the chosen package manager. */
function screenFor(screen: string) {
  return screen.split('\n').map((text) => {
    const [, lead = '', command = ''] = /^(\$ |\s*)(.*)$/.exec(text) ?? [];
    const parts = forManager(command, manager.value)
      .split(/(\{\w\|[^}]*\})/)
      .filter(Boolean)
      .map((part) => {
        const [, style = '', inner = part] = /^\{(\w)\|(.*)\}$/.exec(part) ?? [];

        return { text: inner, class: STYLES[style] ?? '' };
      });
    parts.unshift({ text: lead, class: lead === '$ ' ? (STYLES.g ?? '') : '' });

    return parts;
  });
}
</script>

<template>
  <div>
    <h2 id="cli-h" class="text-section leading-tight font-semibold tracking-display">
      From zero to a page
    </h2>
    <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
      The CLI makes the app, and Vite runs it on workerd from the first page.
    </p>
    <PmSwitch class="mt-6" />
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
        ><template v-for="(line, row) in screenFor(step.screen)" :key="row"><span v-for="(part, col) in line" :key="col" :class="part.class">{{ part.text }}</span>{{ row < step.screen.split('\n').length - 1 ? '\n' : '' }}</template></pre>
      </li>
    </ol>
  </div>
</template>
