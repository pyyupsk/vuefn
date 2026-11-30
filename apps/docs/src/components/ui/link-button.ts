import { createLink } from '@tanstack/vue-router';
import type { VNode } from 'vue';

import Button from './button.vue';

// createLink reads props from a function type; the SFC type would give it the instance instead
export const LinkButton = createLink(
  Button as unknown as (props: InstanceType<typeof Button>['$props']) => VNode,
);
