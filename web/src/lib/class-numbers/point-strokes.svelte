<!-- How far the inspection is, along the top of its card, as the stories of a phone: a stroke for
     each point, which fills once the point is inspected. -->
<script lang="ts">
	interface Props {
		/** How many points the inspection has. */
		points: number;
		/** How many are inspected. */
		done: number;
		/** The place of the point that the card shows, from 0; none on the report. */
		here: number | undefined;
	}

	let { points, done, here }: Props = $props();
</script>

<div class="strokes" aria-hidden="true" data-line>
	{#each { length: points }, place (place)}
		<i class:is-here={place === here} class:is-done={place < done}></i>
	{/each}
</div>

<style>
	.strokes {
		display: flex;
		gap: 0.6cqh;
		padding: 2cqh 2.4cqw 0;
	}

	i {
		flex: 1;
		height: 1cqh;
		border-radius: 1cqh;
		background: linear-gradient(var(--accent) 0 0) 0 0 / 0 100% no-repeat var(--stage-line);
	}

	.is-here {
		background-color: var(--stage-here);
	}

	.is-done {
		background-size: 100% 100%;
		transition: background-size 600ms var(--ease-move);
	}

	@media (prefers-reduced-motion: reduce) {
		.is-done {
			transition: none;
		}
	}
</style>
