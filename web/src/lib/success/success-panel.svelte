<!-- The success panel of a level (see Level screen in specs.md), in the middle of the screen over a
     veil. It rises, and the robot paints its top, where the title appears (success-top.svelte).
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
	import { t, tPieces } from '#lib/i18n.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import { releasedEnter } from '#lib/shell/release-enter.ts';
	import Veil from '#lib/shell/veil.svelte';
	import SuccessTop from './success-top.svelte';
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
		if (success.next === undefined) void goto(resolve('levels'));
		else onnext();
	}

	/** Enter goes on once let go, after a press on the main button itself (release-enter.ts). */
	const enter = releasedEnter(goOn);
</script>

<!-- A screen reader reads the level and the numbers as the panel opens, after its title. -->
<Veil bind:open labelledby="{id}-title" describedby="{id}-level {id}-numbers">
	<div class="success">
		<SuccessTop title={t('success-title', { number: success.number })} titleId="{id}-title" />
		<p class="level" id="{id}-level">
			{#each levelLine as piece, index (index)}{#if piece.kind === 'text'}{piece.text}{:else if piece.name === 'title'}<b
						>{piece.text}</b
					>{:else}<span class="passed">{piece.text}</span>{/if}{/each}
		</p>
		<p class="numbers" id="{id}-numbers">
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
				<a class="other levels" href={resolve('levels')}>{t('screen-home')}</a>
			{/if}
		</div>
	</div>
</Veil>

<style>
	/* The panel rises as it appears. */
	.success {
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

	/* Nothing moves for a learner who asked for less motion: the panel is there at once. */
	@media (prefers-reduced-motion: reduce) {
		.success {
			animation: none;
		}
	}
</style>
