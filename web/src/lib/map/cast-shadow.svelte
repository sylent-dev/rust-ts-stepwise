<!-- The shadow of what stands on the floor: the drawing of its shape, given inside, moved away from
     the sun (shadow.ts). It is drawn before what casts it, never as a filter of it, which would
     blur the drawing in Safari on a screen of high density. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { shadowOf } from './shadow.ts';

	interface Props {
		/** How high what casts it is in a hop, from 0, on the floor, to 1. */
		lift?: number;
		/** The shape of the shadow, at the place of what casts it. */
		children: Snippet;
	}

	let { lift, children }: Props = $props();

	const shadow = $derived(shadowOf(lift));
</script>

<g transform="translate({-shadow.reach} {shadow.reach})" opacity={shadow.opacity}>
	{@render children()}
</g>
