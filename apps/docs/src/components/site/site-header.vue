<script setup lang="ts">
import { Link } from '@tanstack/vue-router';

import SiteLogo from '@/components/site/site-logo.vue';
import SiteSearch from '@/components/site/site-search.vue';
import Container from '@/components/ui/container.vue';
import { LinkButton } from '@/components/ui/link-button';
import { REPO, VERSION } from '@/content/site';
import { FIRST_PAGE } from '@/utils/docs';

defineProps<{ current?: 'docs' }>();
</script>

<template>
  <header
    class="sticky top-0 z-20 flex h-header border-b border-border bg-background/80 backdrop-blur-md"
  >
    <Container class="flex w-full items-center gap-6">
      <SiteLogo />
      <span
        class="hidden rounded-full border border-border bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground sm:inline"
      >
        v{{ VERSION }}
      </span>
      <nav class="flex gap-5 text-sm text-muted-foreground" aria-label="Main">
        <Link
          class="transition-colors hover:text-foreground"
          :class="{ 'font-medium text-foreground': current === 'docs' }"
          to="/docs/$slug"
          :params="{ slug: FIRST_PAGE }"
        >
          Docs
        </Link>
        <a class="transition-colors hover:text-foreground" :href="REPO">GitHub</a>
      </nav>
      <SiteSearch class="ml-auto" />
      <LinkButton
        class="max-sm:hidden"
        size="sm"
        to="/docs/$slug"
        :params="{ slug: 'quick-start' }"
      >
        Get started
      </LinkButton>
    </Container>
  </header>
</template>
