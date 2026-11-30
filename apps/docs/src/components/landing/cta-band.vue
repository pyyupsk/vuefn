<script setup lang="ts">
import { Link } from '@tanstack/vue-router';

import { REPO, VERSION } from '@/content/site';
import { useManager } from '@/hooks/usePackageManager';
import { forManager } from '@/utils/package-manager';

const { manager } = useManager();

// every starter has the dev and deploy scripts
const STEPS = [
  ['npm create vuefn@latest', 'make the app'],
  ['npm run dev', 'start Vite on workerd'],
  ['npm run deploy', 'ship it to Cloudflare Workers'],
] as const;
</script>

<template>
  <div class="relative overflow-hidden rounded-3xl bg-foreground text-background">
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,color-mix(in_oklab,var(--color-brand-500)_30%,transparent),transparent_55%)]"
      aria-hidden="true"
    />
    <div
      class="pointer-events-none absolute inset-0 bg-[radial-gradient(color-mix(in_oklab,var(--color-background)_12%,transparent)_1px,transparent_1px)] bg-size-[22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent)]"
      aria-hidden="true"
    />
    <svg
      class="pointer-events-none absolute -right-16 -bottom-24 size-[26rem] text-background/5"
      viewBox="0 0 256 256"
      aria-hidden="true"
    >
      <g fill="currentColor" transform="translate(0 -15)">
        <path
          transform="translate(52.5 0) skewX(-15)"
          d="M62 80A44 44 0 0 1 106 36H128V62H106A18 18 0 0 0 88 80V206A44 44 0 0 1 44 250H24V224H44A18 18 0 0 0 62 206Z"
        />
        <path
          d="M40 96H186A54 54 0 0 1 240 150V196H214V150A28 28 0 0 0 186 122H162V196H136V122H40Z"
        />
      </g>
    </svg>

    <div class="relative grid items-center gap-12 px-8 py-16 md:px-14 lg:grid-cols-2 lg:py-20">
      <div>
        <p
          class="inline-flex items-center gap-2 rounded-full border border-background/15 px-3 py-1 text-sm text-background/70"
        >
          <i class="size-1.5 rounded-full bg-brand-400" />{{ VERSION }} · MIT
        </p>
        <h2
          id="cta-h"
          class="mt-6 max-w-xl text-section text-balance leading-tight font-semibold tracking-display"
        >
          Start with a side project, and open an issue when something breaks.
        </h2>
        <div class="mt-9 flex flex-wrap gap-3">
          <Link
            class="inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground transition hover:bg-brand-700 active:scale-98"
            to="/docs/$slug"
            :params="{ slug: 'quick-start' }"
            >Read the quick start</Link
          >
          <a
            class="inline-flex h-12 items-center rounded-full border border-background/25 px-6 font-medium transition hover:bg-background/10 active:scale-98"
            :href="`${REPO}/issues`"
            >Open an issue</a
          >
        </div>
      </div>

      <figure
        class="overflow-hidden rounded-2xl border border-background/10 bg-code/80 backdrop-blur"
      >
        <figcaption
          class="flex h-10 items-center gap-1.5 border-b border-background/10 px-4 font-mono text-xs text-code-muted-foreground"
        >
          <i v-for="dot in 3" :key="dot" class="size-2.5 rounded-full bg-code-border" />
          <span class="ml-3">Terminal</span>
        </figcaption>
        <ol class="space-y-3 px-5 py-5 font-mono text-sm">
          <li v-for="[command, what] in STEPS" :key="command" class="flex flex-wrap gap-x-3">
            <span
              ><span class="text-code-muted-foreground">$ </span
              ><span class="text-code-active-foreground">{{
                forManager(command, manager)
              }}</span></span
            >
            <span class="text-code-muted-foreground"># {{ what }}</span>
          </li>
        </ol>
      </figure>
    </div>
  </div>
</template>
