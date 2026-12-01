<!-- The place of the screen, in its header above the crossing of its two columns: the chapter of
     the level in small capitals above its title, or the sandbox with its mark. The title is the
     title of the page. The number of a level stands in an amber circle on the crossing of the
     header and the two columns, beside the place rather than in it: the place keeps its own
     stacking order (its `transform`), under which the circle couldn't take its layer. On a level,
     both open the bubble of its goal, or close it (see Level screen in specs.md): the title is a
     button that the whole place answers for, the chapter included, and the number a button of
     the mouse alone, since the title does the same for the keyboard. A click keeps the keyboard
     where it was, the code most often, so that the learner goes on typing while the goal shows. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { IconName } from '#lib/icon-name.ts';
	import Icon from '#lib/icon.svelte';
	import type { PlaceGoal } from './place-goal.ts';

	interface Props {
		title: string;
		/** The chapter of a level, above its title. */
		chapter?: string;
		/** The number of a level, in its circle. */
		number?: number;
		/** The mark before the title: the diamond of the sandbox. */
		icon?: IconName;
		/** The goal of a level; the sandbox has none. */
		goal?: PlaceGoal;
	}

	let { title, chapter, number, icon, goal }: Props = $props();

	/** A press of the mouse moves no focus: the keyboard stays where it was. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

{#if number !== undefined}
	{#if goal}
		<button
			type="button"
			class="number"
			tabindex="-1"
			title={t('place-goal-number', { number })}
			aria-label={t('place-goal-number', { number })}
			aria-expanded={goal.open}
			aria-controls={goal.bubble}
			onmousedown={keepFocus}
			onclick={() => {
				goal.toggle(false);
			}}
		>
			{number}
		</button>
	{:else}
		<div class="number">{number}</div>
	{/if}
{/if}
<div class="place" class:with-chapter={chapter !== undefined} class:open={goal?.open}>
	{#if icon}<span class="mark"><Icon name={icon} size={14} /></span>{/if}
	{#if chapter !== undefined}<span class="chapter">{chapter}</span>{/if}
	<h1>
		{#if goal}
			<!-- A click from the keyboard, Enter or Space, has no detail: the bubble takes the
			     keyboard then. -->
			<button
				type="button"
				class="opens"
				title={t('place-goal')}
				aria-expanded={goal.open}
				aria-controls={goal.bubble}
				onmousedown={keepFocus}
				onclick={(event) => {
					goal.toggle(event.detail === 0);
				}}
			>
				{title}
			</button>
		{:else}
			{title}
		{/if}
	</h1>
</div>

<style>
	/* Centered on the crossing of the two columns of its screen (level-screen/level-screen.svelte),
	   the middle of the window until the code stops growing. It keeps 4 pixels above it and under
	   it in the header without the bar of the progress: 38 pixels, the room for the chapter over
	   the title of a level, which the bar leaves as it is, under them. */
	.place {
		position: absolute;
		left: var(--crossing, 50%);
		top: var(--space-4);
		transform: translateX(-50%);
		display: flex;
		align-items: center;
		gap: var(--space-8);
		height: calc(var(--header-height) - 2 * var(--space-4));
		padding: 0 var(--space-12);
		white-space: nowrap;
		isolation: isolate;
	}

	.with-chapter {
		flex-direction: column;
		justify-content: center;
		gap: 0;
	}

	.mark {
		color: var(--weak);
	}

	/* The chapter in small capitals, on a line of 13 pixels, and the title on a line of 18: in
	   whole pixels rather than line heights of the scale, the two lines fit in the place, as the
	   mock-up draws them. A press on the chapter goes through it, to the button of the title. */
	.chapter {
		color: var(--weak);
		font-size: var(--size-label);
		font-weight: var(--weight-strong);
		line-height: 13px;
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		pointer-events: none;
	}

	h1 {
		margin: 0;
		font: var(--weight-strong) var(--size-lead) / 18px var(--font-text);
	}

	/* The button of the title holds its text alone, so that the heading of the page stays the
	   title; its box spreads over the whole place, behind the chapter and the title, in the order
	   of the place (its `isolation`), and fills under the pointer and while the bubble shows, as
	   the mock-up draws it. Its ring goes around the whole place too. */
	.opens {
		padding: 0;
		border: 0;
		background: none;
	}

	.opens::after {
		content: '';
		position: absolute;
		z-index: -1;
		inset: 0;
		border-radius: var(--radius);
	}

	.opens:hover::after,
	.open .opens::after {
		background: var(--band-hover);
	}

	.opens:focus-visible {
		outline: none;
	}

	.opens:focus-visible::after {
		outline: var(--focus-ring);
		outline-offset: var(--focus-offset);
	}

	/* The circle of the number, its middle 3 pixels under the bottom of the header, so that it
	   clears the title, which stays centered: over the code and the map, which meet under it, and
	   over the bubble of the goal. Its side, as the mock-up draws it. */
	.number {
		position: absolute;
		z-index: var(--layer-level-number);
		left: var(--crossing, 50%);
		top: calc(100% + var(--progress-height));
		display: grid;
		place-items: center;
		width: 28px;
		height: 28px;
		padding: 0;
		transform: translate(-50%, -50%);
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		font: var(--weight-strong) var(--size-text) var(--font-name);
	}
</style>
