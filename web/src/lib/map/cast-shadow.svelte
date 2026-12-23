<!-- The shadow of the robot or of an item (shadow.ts): its children, the drawing of the shape of the
     shadow where what casts it stands, moved away from the sun. What casts it is drawn after it.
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

<g transform="translate({-shadow.reach} {shadow.reach})" opacity={shadow.opacity}>
	{@render children()}
</g>
