<!-- The legend of the map (see Map in specs.md), in a bubble under its button, against the right
     end of the row above the map: each element of the map shown, in the order that the core
     gives, with its drawing, its name and one sentence, those that the level shows first marked
     *New*, then *The map in the manual*, which opens the section **The map** of the manual in the
     tab of the manual. It blocks nothing, as the bubble of the goal: the learner may keep it open
     while typing, and it leaves the keyboard where it is. Escape, ×, or a press elsewhere closes
     it, but on its button, which opens and closes it itself, and on a tab of the maps, which shows
     another map under it. It is there at once, without a motion (see Motion in
     docs/design-system.md). -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import type { MapElement } from '#lib/core/core.ts';
	import { t } from '#lib/i18n.ts';
	import { MANUAL_TAB, manualPath } from '#lib/manual/manual-link.ts';
	import type { SectionName } from '#lib/manual/manual.ts';
	import DrawnCell from '#lib/map/drawn-cell.svelte';
	import { screenInReach } from '#lib/shell/current-screen.svelte.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import { elementMessage, layersOf } from './legend.ts';

	interface Props {
		/** Its id, which its button names (`aria-controls`). */
		id: string;
		/** The elements of the map shown, in the order of the legend. */
		elements: readonly MapElement[];
		/** The elements that the level shows first in the game, marked *New*. */
		fresh: readonly MapElement[];
		/**
		 * Whether a press on `target` leaves it open: on its button, which opens and closes it
		 * itself, or on a tab of the maps.
		 */
		keepsOpen: (target: Node) => boolean;
		/** It closes while the keyboard is in it, whatever closes it: its button takes it back. */
		onleave: () => void;
		/** Whether it shows. It closes itself, and says so here. */
		open: boolean;
	}

	let { id, elements, fresh, keepsOpen, onleave, open = $bindable() }: Props = $props();

	/** The side of a drawing, as the mock-up draws it: the height of the two lines beside it. */
	const CELL_SIDE = 36;

	const titleId = $derived(`${id}-title`);

	let root = $state<HTMLElement>();

	// It closes while the keyboard is in it: the keyboard goes back to its button, before the
	// browser drops it as the legend hides.
	$effect.pre(() => {
		if (!open && root?.contains(document.activeElement)) onleave();
	});

	/**
	 * Escape closes it, wherever the keyboard is on the screen, but for an Escape that something
	 * took before, as a menu of the header that it closes. It is heard on the document, before the
	 * bubble of the goal and the offer of the hint, which hear it on the window: the offer, which
	 * may show with it, waits for the next Escape. Nothing is heard under a panel, nor under a
	 * message in place of the screen, where the legend waits.
	 */
	function onkeydown(event: KeyboardEvent) {
		if (!open || event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
		if (!screenInReach()) return;
		open = false;
		event.preventDefault();
	}

	/** A press elsewhere closes it, but on what leaves it open. */
	function onpress(event: PointerEvent) {
		const target = event.target;
		if (!open || !(target instanceof Node) || !screenInReach()) return;
		if (root?.contains(target) || keepsOpen(target)) return;
		open = false;
	}

	/** A press of the mouse moves no focus: the keyboard stays where it was, the code most often. */
	function keepFocus(event: MouseEvent) {
		event.preventDefault();
	}
</script>

<svelte:document {onkeydown} />
<svelte:window onpointerdowncapture={onpress} />

<div bind:this={root} {id} class="bubble" role="dialog" aria-labelledby={titleId} hidden={!open}>
	<h2 id={titleId}>{t('legend-title')}</h2>
	<ul>
		{#each elements as element (element)}
			<li>
				<DrawnCell layers={layersOf(element)} side={CELL_SIDE} />
				<div>
					<strong>{t(elementMessage(element, 'name'))}</strong>
					{#if fresh.includes(element)}
						<span class="new">{t('legend-new')}</span>
					{/if}
					<span class="text">{t(elementMessage(element, 'text'))}</span>
				</div>
			</li>
		{/each}
	</ul>
	<!-- The manual opens in a tab of its own, which a screen reader hears: the keyboard stays here,
	     the code most often. -->
	<a
		class="goal-link manual"
		href={resolve(manualPath({ section: 'the-map' satisfies SectionName }))}
		target={MANUAL_TAB}
		onmousedown={keepFocus}
	>
		{t('legend-manual')}
		<span class="said">{t('screen-other-tab')}</span>
	</a>
	<div class="close">
		<IconButton
			icon="close"
			label={t('legend-close')}
			zone="pop"
			onmousedown={keepFocus}
			onclick={() => {
				open = false;
			}}
		/>
	</div>
</div>

<style>
	/* Under the row above the map, 4 pixels under it and 8 from the right end of the window; 340
	   pixels wide, as the mock-up draws it. It stands over the map and the panels under it, under
	   a menu of the header. */
	.bubble {
		position: absolute;
		z-index: var(--layer-bubble);
		top: calc(100% + var(--space-4));
		right: var(--space-8);
		width: 340px;
		box-sizing: border-box;
		padding: var(--space-12) var(--space-16) var(--space-16);
		background: var(--pop);
		color: var(--text);
		box-shadow: var(--pop-shadow);
	}

	h2 {
		margin: 0 0 var(--space-8);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	/* An element: its drawing, then its name and its sentence under it. */
	li {
		display: flex;
		align-items: center;
		gap: var(--space-12);
		padding: var(--space-2) 0;
		line-height: var(--line-title);
	}

	strong {
		font-weight: var(--weight-strong);
	}

	.text {
		display: block;
		color: var(--weak);
		font-size: var(--size-small);
	}

	/* What the level brings: the dark and the cyan of the column New of the goal, a small label in
	   capitals beside the name, its text 1 pixel high, tuned by eye on the mock-up. */
	.new {
		display: inline-block;
		margin-left: var(--space-8);
		padding: 0 var(--space-6);
		border-radius: var(--radius);
		background: var(--goal-side);
		color: var(--new);
		font: var(--weight-strong) var(--size-label) / var(--line-text) var(--font-text);
		letter-spacing: var(--tracking-label);
		text-transform: uppercase;
		vertical-align: 1px;
	}

	/* The link to the manual, a link of the goal (styles/goal-link.css), under the elements. */
	.manual {
		margin-top: var(--space-12);
	}

	/* The cross stands at the same distance from the top and the right borders. */
	.close {
		position: absolute;
		top: var(--space-6);
		right: var(--space-6);
	}
</style>
