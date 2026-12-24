<!-- The panel of the robot driving licence (see Robot driving licence in specs.md), in the middle of
     the screen over a veil: the learner writes their name on it and downloads it. Escape, a click
     on the veil or its last button closes it, and the keyboard goes back to what held it before.
     It is there at once, as what the learner opens (see Motion in docs/design-system.md). It never
     shows without a licence: it closes when **Clear all progress** takes it, in another tab. -->
<script lang="ts">
	import Veil from '#lib/shell/veil.svelte';
	import { currentLicence } from './current-licence.svelte.ts';
	import LicenceForm from './licence-form.svelte';

	/** Whether it shows. It closes itself, and says so here. */
	let { open = $bindable() }: { open: boolean } = $props();

	const titleId = $props.id();

	const licence = $derived(currentLicence());

	// Closed for good, so that a licence earned again later never opens it by itself.
	$effect(() => {
		if (open && !licence) open = false;
	});
</script>

<Veil bind:open labelledby={titleId}>
	{#if licence}
		<div class="panel">
			<LicenceForm {licence} {titleId} onclose={() => (open = false)} />
		</div>
	{/if}
</Veil>

<style>
	/* As the success panel, wider: the card, then what the learner gives beside it. */
	.panel {
		width: 860px;
		overflow: hidden;
		border-radius: var(--radius);
		background: var(--pop);
		box-shadow: var(--pop-shadow);
	}
</style>
