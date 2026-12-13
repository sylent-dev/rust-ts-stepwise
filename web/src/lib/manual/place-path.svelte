<!-- A place in the manual, its steps one after the other, a › between two (Manual › 2. Commands ›
     Move): above the text of the drawer, and above each group of results of the search, each step
     drawn as its caller says, a name cut around the letters found, a word of code. The element that
     holds it gives it its look. -->
<script lang="ts" generics="Step">
	import type { Snippet } from 'svelte';

	interface Props {
		/** The steps, from the manual down. */
		steps: readonly Step[];
		/** How a step is drawn. */
		step: Snippet<[Step]>;
	}

	let { steps, step }: Props = $props();
</script>

{#each steps as one, index (index)}
	<!-- eslint-disable-next-line svelte/no-useless-mustaches -- Svelte trims the spaces of a text alone in an element, which a screen reader and a copy need -->
	{#if index > 0}<span class="between">{' › '}</span>{/if}{@render step(one)}
{/each}

<style>
	.between {
		opacity: 0.6;
	}
</style>
