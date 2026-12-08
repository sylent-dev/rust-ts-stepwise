<!-- **Clear all progress**, alone at the end of the panel of the settings (see Settings in
     specs.md): gray at rest, since its name says what it does and it shouldn't call for a click.
     While the mouse rests on it, or the focus of the keyboard, it turns red from the left as a
     loading bar, and a click counts only once it is full: a danger used so rarely that a passing
     click can't set it off. That click clears at once, without a confirmation, and the button says
     so, in place of its name and at its size, with nothing more to click. The bar answers `:hover` as the browser gives it, so that a
     touch screen, which keeps it after a tap, fills the bar at the first tap and clears at the next
     one. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { clearAllProgress } from '#lib/progress/current-progress.svelte.ts';

	const id = $props.id();

	/** The button, which knows whether the pointer or the focus of the keyboard rests on it. */
	let button: HTMLButtonElement | undefined = $state();

	/** Whether the bar is full: a click clears. */
	let full = $state(false);

	/** Whether the progress is cleared: the button says so. */
	let cleared = $state(false);

	/** Clears the progress, once the bar is full. */
	function clear(): void {
		if (!full || cleared) return;
		clearAllProgress();
		cleared = true;
	}
</script>

<button
	bind:this={button}
	type="button"
	class="button clear"
	class:is-full={full && !cleared}
	aria-describedby="{id}-note"
	onclick={clear}
>
	<!-- Its two names in the same place, the one not shown hidden, which a screen reader doesn't
	     read either: the button keeps the size of the longer once the progress is cleared (the
	     owner, 2026-12-08). -->
	<span class="names">
		<span class:hidden={cleared}>{t('settings-clear')}</span>
		<span class:hidden={!cleared}>{t('settings-clear-done')}</span>
	</span>
	{#if !cleared}
		<!-- The bar fills as long as the pointer or the focus rests on the button, and empties as
		     soon as it leaves. Each change starts a transition: the bar is full once the one that
		     fills it has ended. -->
		<span
			class="fill"
			aria-hidden="true"
			ontransitionrun={() => {
				full = false;
			}}
			ontransitionend={() => {
				full = button?.matches(':hover, :focus-visible') ?? false;
			}}
		>
			{t('settings-clear')}
		</span>
	{/if}
</button>
<p id="{id}-note" class="said" aria-live="polite">
	{cleared ? t('settings-clear-done-note') : t('settings-clear-note')}
</p>

<style>
	/* Gray at rest, as a button that doesn't call for a click; the hand of a link once its bar is
	   full. */
	.clear {
		position: relative;
		cursor: default;
	}

	.is-full {
		cursor: pointer;
	}

	/* The red that fills the button from the left, its text turning white with it, over the gray
	   button; it goes back in a moment. It goes back in a transition, never none: its
	   `transitionrun` is what tells the button that the bar is no longer full. */
	.fill {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		border-radius: inherit;
		background: var(--danger);
		color: var(--on-danger);
		clip-path: inset(0 100% 0 0);
		transition: clip-path var(--duration-appear) var(--ease-appear);
	}

	/* The two seconds of its wait are its own, at a steady pace, since the bar measures a time
	   (see Motion in docs/design-system.md). It still fills for a learner who asked for less
	   motion: a change of tone, which says the time to wait. */
	.clear:hover .fill,
	.clear:focus-visible .fill {
		clip-path: inset(0);
		transition: clip-path 2s linear;
	}

	/* The ring of the focus of the keyboard, which the bar would cover, is drawn on the bar too, in
	   the white of its text, as on every fill: where the bar has come, it shows white on the red. */
	.clear:focus-visible .fill {
		outline: var(--focus-ring);
		outline-offset: var(--focus-offset);
	}

	/* In the colors that the system forces, the bar would take the color of the button: it takes the
	   one of what is chosen, by the names of the system, since it is the only sign of the wait. */
	@media (forced-colors: active) {
		.fill {
			forced-color-adjust: none;
			background: Highlight;
			color: HighlightText;
		}
	}

	.names {
		display: grid;
		justify-items: center;
	}

	.names > * {
		grid-area: 1 / 1;
	}

	.hidden {
		visibility: hidden;
	}
</style>
