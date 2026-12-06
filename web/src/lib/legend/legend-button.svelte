<!-- The button **Legend**, against the right end of the row above the map, on its whole height
     (see Map in specs.md): it opens the legend of the map, or closes it. It carries a dot, in the
     cyan of the eyes of the robot, while the level has new elements and its legend hasn't been
     seen yet, which a screen reader reads as its description. A click leaves the keyboard where it
     was, the code most often; the keys keep it on the button, the legend coming next under Tab. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';

	interface Props {
		/** The id of the legend, which it opens. */
		legend: string;
		/** Whether the legend shows. */
		open: boolean;
		/** Whether it carries its dot: the level has new elements, not seen yet. */
		dot: boolean;
		/** Opens the legend, or closes it. */
		ontoggle: () => void;
		/** The button itself, which takes the keyboard back as the legend closes. */
		element?: HTMLButtonElement | undefined;
	}

	let { legend, open, dot, ontoggle, element = $bindable() }: Props = $props();

	const dotId = $derived(`${legend}-dot`);

	/** A press of the mouse moves no focus: the keyboard stays where it was, the code most often. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<button
	bind:this={element}
	type="button"
	class="legend"
	aria-expanded={open}
	aria-controls={legend}
	aria-describedby={dot ? dotId : undefined}
	onmousedown={keepFocus}
	onclick={ontoggle}
>
	{t('legend-button')}
	{#if dot}
		<span class="dot"></span>
	{/if}
</button>
<span id={dotId} hidden>{t('legend-button-new')}</span>

<style>
	/* Against the right end of the row, on its whole height, without corners, as the tabs of the
	   maps; filled while the legend is open, and under the pointer. */
	.legend {
		display: flex;
		align-items: center;
		gap: var(--space-8);
		margin-left: auto;
		padding: 0 var(--space-16);
		border: 0;
		background: var(--chip);
		color: var(--text);
		font-weight: var(--weight-control);
		white-space: nowrap;
	}

	.legend:hover,
	.legend[aria-expanded='true'] {
		background: var(--band-hover);
	}

	/* A dot of 8 pixels, as the mock-up draws it. */
	.dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: var(--new);
	}
</style>
