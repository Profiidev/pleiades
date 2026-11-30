<script lang="ts">
  import { useModalSub } from './modal.svelte.ts';
  import * as Dialog from '../dialog/index.ts';
  import * as Drawer from '../drawer/index.ts';
  import type { WithElementRef } from 'bits-ui';
  import type { HTMLAttributes } from 'svelte/elements';

  const modal = useModalSub();

  let {
    ref = $bindable(null),
    children,
    ...rest
  }: WithElementRef<HTMLAttributes<HTMLDivElement>> = $props();
</script>

{#if modal.view === 'desktop'}
  <Dialog.Footer bind:ref {...rest}>
    {@render children?.()}
  </Dialog.Footer>
{:else}
  <Drawer.Footer bind:ref {...rest}>
    {@render children?.()}
  </Drawer.Footer>
{/if}
