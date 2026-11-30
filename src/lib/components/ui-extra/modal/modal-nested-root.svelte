<script lang="ts">
  import * as Dialog from '../dialog/index.ts';
  import * as Drawer from '../drawer/index.ts';
  import type { DialogRootProps } from 'bits-ui';
  import { useModal } from './modal.svelte.ts';

  let {
    open = $bindable(false),
    children,
    ...rest
  }: DialogRootProps = $props();

  const modal = useModal();
</script>

{#if modal.view === 'desktop'}
  <Dialog.Root bind:open {...rest}>
    {@render children?.()}
  </Dialog.Root>
{:else}
  <Drawer.NestedRoot bind:open {...rest}>
    {@render children?.()}
  </Drawer.NestedRoot>
{/if}
