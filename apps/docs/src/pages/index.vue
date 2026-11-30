<script lang="ts">
import { createServerFn } from '@tanstack/vue-start';
import { defineRoute } from '@vuefn/core';

import { HERO_FILES, TEMPLATES, VITE_CONFIG, whereOf } from '@/content/landing';
import { SITE_URL } from '@/content/site';
import { highlight } from '@/lib/highlight';

// prerendering bakes the result into the HTML, so Shiki never reaches the browser
export const getCode = createServerFn().handler(async () => ({
  hero: await Promise.all(
    HERO_FILES.map((file) =>
      highlight(file.code, file.lang, (line) => whereOf(file, line), 'dark-plus'),
    ),
  ),
  templates: await Promise.all(
    TEMPLATES.map((template) => highlight(template.code, template.lang)),
  ),
  config: await highlight(VITE_CONFIG, 'ts'),
}));

const description =
  'vuefn puts the loader, the server functions and the page of a TanStack Start route in one .vue file, and runs it on Cloudflare Workers.';

export const route = defineRoute({
  loader: () => getCode(),
  head: () => ({
    meta: [
      { title: 'vuefn: one .vue file per route' },
      { name: 'description', content: description },
      { property: 'og:title', content: 'vuefn: one .vue file per route' },
      { property: 'og:description', content: description },
      { property: 'og:url', content: `${SITE_URL}/` },
    ],
    links: [{ rel: 'canonical', href: `${SITE_URL}/` }],
  }),
});
</script>

<script setup lang="ts">
import { Link } from '@tanstack/vue-router';

import ApiList from '@/components/landing/api-list.vue';
import CliSteps from '@/components/landing/cli-steps.vue';
import FileFlow from '@/components/landing/file-flow.vue';
import HeroFile from '@/components/landing/hero-file.vue';
import InstallBox from '@/components/landing/install-box.vue';
import ProofTiles from '@/components/landing/proof-tiles.vue';
import TemplatePicker from '@/components/landing/template-picker.vue';
import SiteFooter from '@/components/site/site-footer.vue';
import SiteHeader from '@/components/site/site-header.vue';
import { API, CLI_FLAGS, CLI_STEPS, FEATURES, PROOF } from '@/content/landing';
import { REPO, VERSION } from '@/content/site';
import { FIRST_PAGE } from '@/utils/docs';

const code = route.useLoaderData();
</script>

<template>
  <SiteHeader />

  <main id="main">
    <section class="mx-auto max-w-page px-margin pt-16 lg:pt-24" aria-labelledby="hero-h">
      <div class="flex flex-col items-center text-center">
        <Link
          class="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          to="/docs/$slug"
          :params="{ slug: FIRST_PAGE }"
        >
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
            ><i class="size-1.5 rounded-full bg-brand-500" />{{ VERSION }}</span
          >
          TanStack Start for Vue on Cloudflare →
        </Link>
        <h1
          id="hero-h"
          class="mt-8 text-[clamp(3rem,1.4rem+5.2vw,6rem)] leading-[0.95] font-semibold tracking-display"
        >
          One .vue file<br /><span class="text-muted-foreground">per route.</span>
        </h1>
        <p class="mt-7 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          The loader, the server functions and the page live in one file. vuefn turns it into a
          TanStack Start route that runs on Cloudflare Workers.
        </p>
        <div class="mt-9 flex flex-wrap justify-center gap-3">
          <Link
            class="inline-flex h-12 items-center rounded-full bg-primary px-6 font-medium text-primary-foreground transition hover:bg-brand-700 active:scale-98"
            to="/docs/$slug"
            :params="{ slug: 'quick-start' }"
            >Get started</Link
          >
          <Link
            class="inline-flex h-12 items-center rounded-full border border-border bg-card px-6 font-medium transition hover:bg-accent active:scale-98"
            to="/docs/$slug"
            :params="{ slug: FIRST_PAGE }"
            >Read the docs</Link
          >
        </div>
        <InstallBox class="mx-auto mt-8 w-full text-left" />
      </div>
      <div class="mx-auto mt-16 max-w-6xl lg:mt-20">
        <HeroFile :files="HERO_FILES" :html="code.hero" />
      </div>
    </section>

    <section class="mx-auto max-w-page px-margin py-section" aria-labelledby="features-h">
      <h2 id="features-h" class="sr-only">What you get</h2>
      <ul class="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        <li
          v-for="feature in FEATURES"
          :key="feature.title"
          class="flex flex-col border-t border-foreground pt-5"
        >
          <h3 class="text-lg font-medium">{{ feature.title }}</h3>
          <p class="mt-2 text-muted-foreground">{{ feature.text }}</p>
          <code class="mt-4 self-start font-mono text-sm text-brand-700">{{ feature.code }}</code>
        </li>
      </ul>
    </section>

    <section class="border-y border-border bg-muted/60" aria-labelledby="flow-h">
      <div class="mx-auto max-w-page px-margin py-section">
        <h2
          id="flow-h"
          class="max-w-3xl text-section text-balance leading-tight font-semibold tracking-display"
        >
          You write one file. TanStack Start gets a normal route.
        </h2>
        <p class="mt-4 max-w-lede text-lg text-pretty text-muted-foreground">
          vuefn moves the route block into a route file before Start reads the folder. Start then
          splits the code between the Worker and the browser, as it does for any route.
        </p>
        <FileFlow class="mt-12" />
      </div>
    </section>

    <section class="mx-auto max-w-page px-margin py-section" aria-labelledby="templates-h">
      <TemplatePicker :templates="TEMPLATES" :html="code.templates" />
    </section>

    <section class="mx-auto max-w-page px-margin pb-section" aria-labelledby="cli-h">
      <CliSteps :steps="CLI_STEPS" />
    </section>

    <section class="border-y border-border bg-card" aria-labelledby="api-h">
      <div class="mx-auto max-w-page px-margin py-section">
        <ApiList :rows="API" :flags="CLI_FLAGS" :config="code.config" />
      </div>
    </section>

    <section class="mx-auto max-w-page px-margin py-section" aria-labelledby="proof-h">
      <ProofTiles :items="PROOF" />
    </section>

    <section class="mx-auto max-w-page px-margin pb-section" aria-labelledby="cta-h">
      <div
        class="flex flex-col items-center rounded-3xl bg-foreground px-8 py-20 text-center text-background md:px-14"
      >
        <h2
          id="cta-h"
          class="max-w-2xl text-section text-balance leading-tight font-semibold tracking-display"
        >
          vuefn is {{ VERSION }}. Start with a side project, and open an issue when something
          breaks.
        </h2>
        <div class="mt-9 flex flex-wrap justify-center gap-3">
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
    </section>
  </main>

  <SiteFooter />
</template>
