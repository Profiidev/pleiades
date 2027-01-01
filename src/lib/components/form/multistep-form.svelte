<script lang="ts" generics="T">
  import ArrowLeft from '@lucide/svelte/icons/arrow-left';
  import ArrowRight from '@lucide/svelte/icons/arrow-right';
  import Ban from '@lucide/svelte/icons/ban';
  import CheckIcon from '@lucide/svelte/icons/check';
  import Plus from '@lucide/svelte/icons/plus';
  import RotateCCW from '@lucide/svelte/icons/rotate-ccw';
  import { Badge } from '#lib/components/ui/badge/index.js';
  import { Button } from '#lib/components/ui/button/index.js';
  import * as Card from '#lib/components/ui/card/index.js';
  import { Spinner } from '#lib/components/ui/spinner/index.js';
  import {
    type Error,
    type FormRecord,
    type Stage
  } from '#lib/components/form/types.js';
  import type { Component, SvelteComponent } from 'svelte';
  import { cn } from '#lib/utils.js';

  interface Props<T> {
    stages: Stage<T>[];
    onsubmit: (
      data: object
    ) => Error<any> | undefined | void | Promise<Error<any> | undefined | void>;
    data?: T;
    submitLabel?: string;
    retryLabel?: string;
    submitIcon?: Component;
    cancelHref?: string;
    initStep?: number;
    /** Classes for the card, merged over the default `w-120`. */
    class?: string;
  }

  let {
    stages,
    onsubmit,
    data = undefined as T,
    submitLabel = 'Create',
    submitIcon: SubmitIcon = Plus,
    cancelHref,
    retryLabel = 'Retry',
    initStep,
    class: className
  }: Props<T> = $props();

  // svelte-ignore state_referenced_locally
  let stage = $state(initStep ?? 0);
  let form: undefined | SvelteComponent = $state();
  let isLoading = $state(false);

  const gotoStep = (step: number) => {
    stages[stage].data = form?.getValue() || {};
    stage = step;
  };

  const submit = async (form: FormRecord) => {
    stages[stage].data = form;
    if (stage < stages.length - 1) {
      stage += 1;
    } else {
      let rawData = stages.reduce((acc, s) => ({ ...acc, ...s.data }), {});

      return onsubmit(rawData);
    }
    return undefined;
  };
</script>

<div class="flex h-full items-center justify-center p-4">
  <Card.Root class={cn('w-120', className)}>
    <Card.Header class="flex flex-col gap-4">
      {#if stages.length > 1}
        <div class="flex gap-2">
          {#each stages as _, index}
            <Badge
              class={
                'flex size-6 rounded-full' +
                (stage > index ? ' cursor-pointer p-0' : '')
              }
              variant={stage === index ? 'default' : 'outline'}
              onclick={() => {
                if (stage > index) {
                  gotoStep(index);
                }
              }}
            >
              {#if stage > index}
                <CheckIcon />
              {:else}
                {index + 1}
              {/if}
            </Badge>
          {/each}
        </div>
      {/if}
      <Card.Title>{stages[stage].title}</Card.Title>
    </Card.Header>
    <Card.Content>
      {const current = $derived(stages[stage])}
      <!-- remount per stage object so a swapped `stages` prop re-applies `data` as initialValue -->
      {#key current}
        <current.content
          bind:this={form}
          initialValue={current.data}
          onsubmit={submit}
          bind:isLoading
          {data}
        >
          {#snippet footer({ isLoading, isError })}
            <Card.Footer
              class="w-full gap-2 border-none bg-transparent px-0 pt-0"
            >
              {#if stages.length > 1}
                <Button
                  class="cursor-pointer"
                  variant="outline"
                  disabled={stage === 0 || isLoading}
                  onclick={() => {
                    if (stage > 0) {
                      gotoStep(stage - 1);
                    }
                  }}
                >
                  <ArrowLeft />
                  Previous
                </Button>
              {/if}
              {#if cancelHref}
                <Button
                  class="ml-auto cursor-pointer"
                  variant="outline"
                  disabled={isLoading}
                  href={cancelHref}
                >
                  <Ban />
                  Cancel
                </Button>
              {/if}
              <Button
                class="cursor-pointer"
                type="submit"
                disabled={isLoading}
                variant={isError ? 'destructive' : undefined}
              >
                {#if stage === stages.length - 1}
                  {isError ? retryLabel : submitLabel}
                  {#if isLoading}
                    <Spinner />
                  {:else if isError}
                    <RotateCCW />
                  {:else}
                    <SubmitIcon />
                  {/if}
                {:else}
                  Next
                  <ArrowRight />
                {/if}
              </Button>
            </Card.Footer>
          {/snippet}
        </current.content>
      {/key}
    </Card.Content>
  </Card.Root>
</div>
