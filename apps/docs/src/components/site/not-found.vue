<script setup lang="ts">
import SiteHeader from '@/components/site/site-header.vue';
import Container from '@/components/ui/container.vue';
import { LinkButton } from '@/components/ui/link-button';
import { FIRST_PAGE } from '@/utils/docs';
</script>

<template>
  <SiteHeader />
  <Container as="main" space="section" class="flex flex-col items-start" id="main">
    <p class="font-mono text-sm text-muted-foreground">404</p>
    <h1 class="mt-3 text-section font-semibold tracking-tight">This page does not exist</h1>
    <p class="mt-3 max-w-lede text-muted-foreground">
      The link may be old, or the page moved. The docs have every page in the sidebar.
    </p>
    <div class="mt-8 flex flex-wrap gap-3">
      <LinkButton size="md" to="/docs/$slug" :params="{ slug: FIRST_PAGE }"
        >Open the docs</LinkButton
      >
      <LinkButton variant="secondary" size="md" to="/">Home</LinkButton>
    </div>
  </Container>
</template>
