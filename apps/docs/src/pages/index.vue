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
import CtaBand from '@/components/landing/cta-band.vue';
import FeatureGrid from '@/components/landing/feature-grid.vue';
import FileFlow from '@/components/landing/file-flow.vue';
import HeroFile from '@/components/landing/hero-file.vue';
import InstallBox from '@/components/landing/install-box.vue';
import ProofTiles from '@/components/landing/proof-tiles.vue';
import TemplatePicker from '@/components/landing/template-picker.vue';
import SiteFooter from '@/components/site/site-footer.vue';
import SiteHeader from '@/components/site/site-header.vue';
import Container from '@/components/ui/container.vue';
import { LinkButton } from '@/components/ui/link-button';
import SectionHeading from '@/components/ui/section-heading.vue';
import { API, CLI_FLAGS, CLI_STEPS, FEATURES, PROOF } from '@/content/landing';
import { VERSION } from '@/content/site';
import { FIRST_PAGE } from '@/utils/docs';

const code = route.useLoaderData();
</script>

<template>
  <SiteHeader />

  <main id="main">
    <Container as="section" space="hero" aria-labelledby="hero-h">
      <div class="flex flex-col items-center text-center">
        <Link
          class="inline-flex items-center gap-2 rounded-full border border-border bg-card py-1 pr-3 pl-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          to="/docs/$slug"
          :params="{ slug: FIRST_PAGE }"
        >
          <span
            class="inline-flex items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground"
          >
            <i class="size-1.5 rounded-full bg-brand-500" />
            {{ VERSION }}
          </span>
          TanStack Start for Vue on Cloudflare →
        </Link>
        <h1 id="hero-h" class="mt-8 text-display font-semibold tracking-display">
          One .vue file
          <br />
          <span class="text-muted-foreground">per route.</span>
        </h1>
        <p class="mt-7 max-w-2xl text-lg text-muted-foreground sm:text-xl">
          The loader, the server functions and the page live in one file. vuefn turns it into a
          TanStack Start route that runs on Cloudflare Workers.
        </p>
        <div class="mt-9 flex flex-wrap justify-center gap-3">
          <LinkButton to="/docs/$slug" :params="{ slug: 'quick-start' }">Get started</LinkButton>
          <LinkButton variant="secondary" to="/docs/$slug" :params="{ slug: FIRST_PAGE }">
            Read the docs
          </LinkButton>
        </div>
        <InstallBox class="mx-auto mt-8 w-full text-left" />
      </div>
      <div class="mx-auto mt-16 max-w-6xl lg:mt-20">
        <HeroFile :files="HERO_FILES" :html="code.hero" />
      </div>
    </Container>

    <Container as="section" space="section" aria-labelledby="features-h">
      <FeatureGrid :features="FEATURES" />
    </Container>

    <section class="border-y border-border bg-muted/60" aria-labelledby="flow-h">
      <Container space="section">
        <SectionHeading
          id="flow-h"
          balance
          class="max-w-3xl"
          lede="vuefn moves the route block into a route file before Start reads the folder. Start then splits the code between the Worker and the browser, as it does for any route."
        >
          You write one file. TanStack Start gets a normal route.
        </SectionHeading>
        <FileFlow class="mt-12" />
      </Container>
    </section>

    <Container as="section" space="section" aria-labelledby="templates-h">
      <TemplatePicker :templates="TEMPLATES" :html="code.templates" />
    </Container>

    <Container as="section" space="end" aria-labelledby="cli-h">
      <CliSteps :steps="CLI_STEPS" />
    </Container>

    <section class="border-y border-border bg-card" aria-labelledby="api-h">
      <Container space="section">
        <ApiList :rows="API" :flags="CLI_FLAGS" :config="code.config" />
      </Container>
    </section>

    <Container as="section" space="section" aria-labelledby="proof-h">
      <ProofTiles :items="PROOF" />
    </Container>

    <Container as="section" space="end" aria-labelledby="cta-h">
      <CtaBand />
    </Container>
  </main>

  <SiteFooter />
</template>
