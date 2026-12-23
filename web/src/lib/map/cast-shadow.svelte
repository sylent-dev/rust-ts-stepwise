<!-- Moves the shadow of the robot or of an item away from the sun (shadow.ts). Its children draw the
     shape of the shadow, at the place of what casts it, which is drawn after it.
     It is a drawing, not a filter of what casts it: a filter may blur it in Safari on a screen of
     high density (see World elements in docs/technical-choices.md). -->
<svelte:options namespace="svg" />

<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { Shadow } from './shadow.ts';

	interface Props {
		shadow: Shadow;
		children: Snippet;
	}

	let { shadow, children }: Props = $props();
</script>

<g transform="translate({-shadow.offset} {shadow.offset})" opacity={shadow.opacity}>
	{@render children()}
</g>
