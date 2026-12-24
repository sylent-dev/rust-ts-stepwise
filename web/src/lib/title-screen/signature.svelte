<!-- The signature of the title screen (see Title screen in specs.md): the wordmark of Sylent, the
     owner, small and gray, as a painter signs a canvas. It opens the panel **About Stepwise**. The
     screen places it, and brings it with **Play**. -->
<script lang="ts">
	import { sylentWordmarkDrawing } from '#lib/elements.ts';
	import { t } from '#lib/i18n.ts';
	import AboutPanel from '#lib/shell/about-panel.svelte';

	let open = $state(false);
</script>

<!-- Its name for a screen reader is the one that it draws, then its tip says what it opens. -->
<button
	type="button"
	title={t('about-title')}
	aria-label={t('about-author-name')}
	aria-haspopup="dialog"
	aria-expanded={open}
	onclick={() => (open = true)}
>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -- a drawing of the application, never a text that comes from outside -->
	{@html sylentWordmarkDrawing}
</button>
<AboutPanel bind:open />

<style>
	button {
		display: block;
		padding: var(--space-8);
		border: 0;
		background: none;
		color: var(--weak);
		transition: color var(--duration-appear) var(--ease-appear);
	}

	/* The drawing takes the color of its button. 12 pixels high, 14 under the pointer, both chosen by
	   the owner on the mock-up; it grows by a transform, so that nothing moves around it. */
	button :global(svg) {
		--height: 12;
		--height-pointed: 14;
		display: block;
		height: calc(var(--height) * 1px);
		transition: transform var(--duration-appear) var(--ease-appear);
	}

	button:is(:hover, :focus-visible) {
		color: var(--text);
	}

	/* Never with the ring of the keyboard, which it would touch. */
	button:hover:not(:focus-visible) :global(svg) {
		transform: scale(calc(var(--height-pointed) / var(--height)));
	}

	/* A learner who asked for less motion sees its color change alone. */
	@media (prefers-reduced-motion: reduce) {
		button:hover:not(:focus-visible) :global(svg) {
			transform: none;
		}
	}
</style>
