<!-- An example of the manual (see Manual in specs.md): its code, colored as the editor colors it,
     to type again rather than copy, and beside it the small map where it plays, which fills its
     side of the example. The core has loaded: the page of the manual opens once it has, so that
     each map has its size when the page scrolls to the anchor of its address. -->
<script lang="ts">
	import { Sandbox, type World } from '#lib/core/core.ts';
	import { kept } from '#lib/core/core-ready.svelte.ts';
	import { codePieces } from '#lib/command-menu/code-text.ts';
	import MapView from '#lib/map/map-view.svelte';
	import type { Example } from './manual-section.ts';

	interface Props {
		example: Example;
	}

	let { example }: Props = $props();

	/** The side of a cell, as on the level screen: a map of three rows is as high as six lines. */
	const SIDE = 48;

	/** The map of the example, kept in the module of the core while the example shows. */
	const sandbox = kept(() => Sandbox.fromMap(example.map));

	const world: World | undefined = $derived(sandbox.current?.world());
	const lines = $derived(example.code.split('\n').map(codePieces));
</script>

<div class="example">
	<!-- In a block of code, a space between two tags is shown: each line is written on one line. -->
	<pre class="code">{#each lines as pieces, index (index)}<span class="line"
				>{#each pieces as piece, at (at)}{#if piece.color}<span class={piece.color}
							>{piece.text}</span
						>{:else}{piece.text}{/if}{/each}</span
			>{/each}</pre>
	{#if world}
		<div class="map">
			<MapView scene={{ world }} side={SIDE} flat />
		</div>
	{/if}
</div>

<style>
	/* The code and its map side by side, the code on the gray of a band, without a frame. */
	.example {
		display: flex;
		margin: var(--space-12) 0;
		border-radius: var(--radius);
		overflow: hidden;
	}

	.example:last-child {
		margin-bottom: 0;
	}

	.code {
		flex: 1;
		min-width: 0;
		margin: 0;
		padding: var(--space-12) 0;
		background: var(--band);
		color: var(--text);
		font: var(--weight-code) var(--size-code) / var(--line-code) var(--font-code);
		font-variant-ligatures: none;
	}

	/* A line left empty keeps its height. */
	.line {
		display: block;
		min-height: 1lh;
		padding: 0 var(--space-12);
	}

	.map {
		flex: none;
	}
</style>
