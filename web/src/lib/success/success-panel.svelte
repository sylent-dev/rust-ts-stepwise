<!-- The success panel of a level (see Level screen in specs.md), in the middle of the screen over a
     veil. As it appears, in about two seconds and blocking nothing, the robot crosses its top from
     right to left, its eyes lit, painting an amber stroke behind it, and leaves; the title appears
     on the stroke; the robot comes back from above, lands against the right end of the stroke and
     turns into the head of the logo. A learner who asked for less motion sees the end at once.
     Under it, the level and its maps, the numbers of the code that passed it, never a score, and
     the words of the language that this code uses, each on its chip in the colors of the editor;
     then **Next level**, which holds the focus, so Enter opens the next level once let go, and
     along the bottom **Stay on this level** and **All levels**, apart by their tones. Escape, a
     click on the veil or **Stay on this level** closes it, and the keyboard goes back to what held
     it as it opened: the code. After the last level of the game, **All levels** is the main
     button. The reference is the section *Success panel* of docs/mockups/interface.html. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { worldElements } from '#lib/elements.ts';
	import { t, tPieces } from '#lib/i18n.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { releasedEnter } from '#lib/shell/release-enter.ts';
	import Veil from '#lib/shell/veil.svelte';
	import { wordColor, type Success } from './success.ts';

	interface Props {
		/** Whether it shows. It closes itself, and says so here. */
		open: boolean;
		/** What it says. */
		success: Success;
		/** **Next level**: the panel has closed, and the screen opens the next level. */
		onnext: () => void;
	}

	let { open = $bindable(), success, onnext }: Props = $props();

	const id = $props.id();

	/** The level and its maps; a level of one map says its title alone. */
	const levelLine = $derived(
		success.maps > 1
			? tPieces('success-level', {
					title: success.title,
					passed: t('success-maps', { maps: success.maps })
				})
			: [{ kind: 'value', name: 'title', text: success.title } as const]
	);

	/** The numbers of the code that passed, the steps on the last map of a level of several. */
	const numbers = $derived(
		success.maps > 1
			? tPieces('success-numbers-last-map', { lines: success.lines, steps: success.steps })
			: tPieces('success-numbers', { lines: success.lines, steps: success.steps })
	);

	/** Opens the next level, or the home screen after the last level of the game. */
	function goOn() {
		open = false;
		if (success.next === undefined) void goto(resolve(''));
		else onnext();
	}

	/** Enter goes on once let go, after a press on the main button itself (release-enter.ts). */
	const enter = releasedEnter(goOn);
</script>

<Veil bind:open labelledby="{id}-title">
	<div class="success">
		<div class="top">
			<div class="stroke"></div>
			<div class="crossing">
				<img src={worldElements.robot} alt="" />
				<img src={worldElements.eyesLit} alt="" />
			</div>
			<div class="heading">
				<h2 id="{id}-title">{t('success-title', { number: success.number })}</h2>
				<!-- The robot that becomes the logo: the shapes of robot.svg and eyes-lit.svg, and
				     those of logo.svg, in the same grid of 64 units, in the colors of these drawings.
				     The attributes are the logo, so that it stays when nothing moves; the animations
				     below start from the robot. Its tracks end hidden under the head. -->
				<svg class="head" viewBox="0 0 64 64" aria-hidden="true">
					<rect x="11" y="15" width="8" height="34" rx="3" fill="#222935" />
					<rect x="45" y="15" width="8" height="34" rx="3" fill="#222935" />
					<rect
						class="head-body"
						x="6"
						y="11"
						width="52"
						height="44"
						rx="14"
						fill="#fff"
						stroke="#222935"
						stroke-width="3"
					/>
					<rect class="head-bay" x="21" y="32" width="22" height="15" rx="3.5" fill="#d5dbe3" />
					<rect class="head-visor" x="13" y="20" width="38" height="17" rx="8.5" fill="#222935" />
					<circle class="head-dot" cx="26.5" cy="23.5" r="3.4" fill="#ffd23f" />
					<circle class="head-dot" cx="37.5" cy="23.5" r="3.4" fill="#ffd23f" />
					<path
						class="head-line"
						pathLength="1"
						d="M19.5 30.5 Q24 24 28.5 30.5"
						fill="none"
						stroke="#3fc3ff"
						stroke-width="3.2"
						stroke-linecap="round"
					/>
					<path
						class="head-line"
						pathLength="1"
						d="M35.5 30.5 Q40 24 44.5 30.5"
						fill="none"
						stroke="#3fc3ff"
						stroke-width="3.2"
						stroke-linecap="round"
					/>
					<path
						class="head-line"
						pathLength="1"
						d="M23 43 Q32 50 41 43"
						fill="none"
						stroke="#222935"
						stroke-width="3"
						stroke-linecap="round"
					/>
				</svg>
			</div>
		</div>
		<p class="level">
			{#each levelLine as piece, index (index)}{#if piece.kind === 'text'}{piece.text}{:else if piece.name === 'title'}<b
						>{piece.text}</b
					>{:else}<span class="passed">{piece.text}</span>{/if}{/each}
		</p>
		<p class="numbers">
			{#each numbers as piece, index (index)}{#if piece.kind === 'text'}{piece.text}{:else}<b
						>{piece.text}</b
					>{/if}{/each}
		</p>
		<div class="used">
			<p class="code-comment" id="{id}-used">{t('success-used')}</p>
			<ul aria-labelledby="{id}-used">
				{#each success.used as word (word)}
					<li><code class={wordColor(word)}>{word}</code></li>
				{/each}
			</ul>
		</div>
		<!-- The browser gives the focus of the veil that opens to the button that asks for it
		     (`autofocus`): Enter goes on. -->
		<BarButton autofocus {...enter} onclick={goOn}>
			{success.next === undefined ? t('screen-home') : t('success-next', { level: success.next })}
		</BarButton>
		<div class="others">
			<button type="button" class="other" onclick={() => (open = false)}>
				{t('success-stay')}
			</button>
			{#if success.next !== undefined}
				<a class="other levels" href={resolve('')}>{t('screen-home')}</a>
			{/if}
		</div>
	</div>
</Veil>

<style>
	/* The scene keeps a timing of its own, which no token holds (see Motion in
	   docs/design-system.md): the stroke painted in one second, its title once the robot has
	   passed, the head that drops in 550 milliseconds on a curve of its own, then its face. */
	.success {
		--paint: 1s;
		--paint-delay: 0.1s;
		--title-delay: 0.75s;
		--drop: 0.55s;
		--drop-delay: 1.15s;
		--drop-ease: cubic-bezier(0.3, 0.7, 0.4, 1);
		--face: 0.5s;
		--face-delay: 1.65s;
		--face-gone: 0.3s;
		--smile: 0.35s;
		--smile-delay: 1.9s;

		position: relative;
		width: 520px;
		overflow: hidden;
		border-radius: var(--radius);
		background: var(--pop);
		box-shadow: var(--pop-shadow);
		animation: rise var(--duration-appear) var(--ease-appear) both;
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
	}

	/* The top of the panel, in three acts. Without animation, only the end shows: the stroke,
	   the title, the logo. */
	.top {
		position: relative;
		height: 76px;
	}

	/* 1. The robot enters by the right and leaves by the left, the stroke behind it, rounded as
	   the brush by half its height. Both have the same timing, and the left end of the stroke is
	   always under the center of the robot. */
	.stroke {
		position: absolute;
		top: 0;
		right: 0;
		width: calc(100% + 40px);
		height: 76px;
		border-radius: 38px 0 0 38px;
		background: var(--accent);
		animation: paint var(--paint) var(--paint-delay) var(--ease-stroke) both;
	}

	@keyframes paint {
		from {
			width: 0;
		}
	}

	.crossing {
		position: absolute;
		top: 6px;
		left: -72px;
		width: 64px;
		height: 64px;
		transform: rotate(-90deg);
		animation: cross var(--paint) var(--paint-delay) var(--ease-stroke) both;
	}

	@keyframes cross {
		from {
			left: calc(100% - 32px);
		}
	}

	.crossing img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* The title is aligned on the text of the panel, and appears once the robot has passed; the
	   head lands against the right end, at the same place whatever the length of the title. */
	.heading {
		position: absolute;
		inset: 0 var(--space-24);
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: var(--on-accent);
	}

	h2 {
		margin: 0;
		font: var(--weight-strong) var(--size-display) / 1 var(--font-name);
		white-space: nowrap;
		animation: fade var(--duration-appear) var(--title-delay) var(--ease-appear) both;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	/* 2. It comes back from above, seen from the top as on the map, and lands with a small
	   squash. */
	.head {
		flex: none;
		width: 64px;
		height: 64px;
		transform-origin: 50% 100%;
		animation: drop var(--drop) var(--drop-delay) var(--drop-ease) both;
	}

	@keyframes drop {
		0% {
			transform: translateY(-96px);
		}

		72% {
			transform: translateY(3px) scaleY(0.93);
		}

		100% {
			transform: none;
		}
	}

	/* 3. It becomes the logo: the body grows into the head, the visor widens, the bay and the
	   round eyes fade, and the happy eyes and the smile are drawn. */
	.head-body {
		animation: body var(--face) var(--face-delay) var(--ease-move) both;
	}

	@keyframes body {
		from {
			x: 16px;
			y: 14px;
			width: 32px;
			height: 36px;
			rx: 9px;
			stroke-width: 1.5px;
		}
	}

	.head-visor {
		animation: visor var(--face) var(--face-delay) var(--ease-move) both;
	}

	@keyframes visor {
		from {
			x: 20px;
			y: 18px;
			width: 24px;
			height: 11px;
			rx: 5.5px;
		}
	}

	.head-bay,
	.head-dot {
		opacity: 0;
		animation: gone var(--face-gone) var(--face-delay) both;
	}

	@keyframes gone {
		from {
			opacity: 1;
		}
	}

	.head-line {
		stroke-dasharray: 1;
		animation: draw var(--smile) var(--smile-delay) var(--ease-appear) both;
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			opacity: 0;
		}

		15% {
			opacity: 1;
		}
	}

	/* The level and its maps, in the teal of the maps that have passed, then its numbers right
	   under it, as one block of two lines: facts, never a score, in the size of the text. */
	.level,
	.numbers {
		margin: 0 var(--space-24);
		color: var(--weak);
	}

	.level {
		margin-top: var(--space-16);
		font-size: var(--size-title);
	}

	.numbers {
		font-size: var(--size-lead);
	}

	b {
		color: var(--text);
		font-weight: var(--weight-strong);
	}

	.passed {
		color: var(--passed-text);
		font-weight: var(--weight-strong);
	}

	/* What the learner used: a comment and the words of the editor across the whole width, each
	   on its chip, as a word in a sentence. More room under the last chips than above the
	   comment, whose line keeps about 5 pixels of its own above its letters: 20 pixels tuned by
	   eye before the main button (decided on 2026-12-05). */
	.used {
		margin-top: var(--space-16);
		padding: var(--space-12) var(--space-24) 20px;
		background: var(--goal-bubble);
		font: var(--weight-code) var(--size-code) / var(--line-code) var(--font-code);
		font-variant-ligatures: none;
	}

	.used p {
		margin: 0;
	}

	ul {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-6);
		margin: var(--space-4) 0 0;
		padding: 0;
		list-style: none;
	}

	/* Its color is the one of its class (`wordColor`), or the one of the text. */
	code {
		padding: 0 var(--space-4);
		border-radius: var(--radius);
		background: var(--code-chip);
		font: inherit;
		white-space: nowrap;
	}

	/* The two other choices share the bottom of the panel, without a line: **Stay on this level**
	   in the tone of the header, **All levels** in the tone of the header under the pointer, so
	   that they read as two buttons. Under the pointer, both take the soft amber, a hint of the
	   main button above them: neither takes the tone of the other (decided on 2026-12-05). */
	.others {
		display: flex;
		background: var(--band);
	}

	.other {
		display: grid;
		flex: 1;
		place-items: center;
		height: 38px;
		padding: 0;
		border: 0;
		background: none;
		color: var(--text);
		font: inherit;
		font-weight: var(--weight-control);
		text-decoration: none;
		cursor: pointer;
	}

	.levels {
		background: var(--band-hover);
	}

	.other:hover {
		background: var(--accent-soft);
	}

	/* Nothing moves for a learner who asked for less motion: the panel is there at once, as it
	   ends. */
	@media (prefers-reduced-motion: reduce) {
		.success,
		.stroke,
		.crossing,
		h2,
		.head,
		.head * {
			animation: none;
		}
	}
</style>
