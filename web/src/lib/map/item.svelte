<!-- An item on the floor of the cell at `x` and `y`, with its shadow. -->
<svelte:options namespace="svg" />

<script lang="ts">
	import CastShadow from './cast-shadow.svelte';
	import Element from './element.svelte';

	interface Props {
		x: number;
		y: number;
	}

	let { x, y }: Props = $props();
</script>

<CastShadow><Element name="itemShadow" {x} {y} /></CastShadow>
<Element name="item" {x} {y} />
