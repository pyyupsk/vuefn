<script setup lang="ts">
import { Link } from '@tanstack/vue-router';

const VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:bg-brand-700',
  secondary: 'border border-border bg-card hover:bg-accent',
  inverse: 'border border-background/25 hover:bg-background/10',
} as const;
const SIZES = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-5', lg: 'h-12 px-6' } as const;

// an href is an outside link; otherwise to and params pass through to the router Link
const {
  variant = 'primary',
  size = 'lg',
  href,
} = defineProps<{ variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES; href?: string }>();
</script>

<template>
  <component
    :is="href ? 'a' : Link"
    :href
    class="inline-flex items-center rounded-full font-medium transition active:scale-98"
    :class="[VARIANTS[variant], SIZES[size]]"
    ><slot
  /></component>
</template>
