<!-- The level chosen, on the right of the home screen (see Home screen in specs.md): its chapter,
     its number and its title, its goal, and one button at the bottom, **Play**, or **Locked**,
     greyed, on a level locked, whose goal gives way to the level to finish first. Only **Play**
     opens the level, so that the learner reads the goal first. The scene of its map and the tiles
     of its maps come at step 21h2b, the field of a code at step 21i. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { Shortcut } from '#lib/shell/commands.ts';
	import BarButton from '#lib/shell/bar-button.svelte';
	import MarkedText from '#lib/shell/marked-text.svelte';

	interface Props {
		/** Its chapter: `4. Look and decide`. */
		chapter: string;
		/** The level: `18. Paint a square`. */
		level: string;
		/** Its goal, with its marks; on a level locked, the level to finish first. */
		text: string;
		/** The keys of the shortcuts that its goal may name, as the bubble of the goal draws them. */
		shortcuts: ReadonlyMap<string, Shortcut>;
		locked: boolean;
		onplay: () => void;
	}

	let { chapter, level, text, shortcuts, locked, onplay }: Props = $props();

	const heading = $props.id();
</script>

<aside class="panel" aria-labelledby={heading}>
	<p class="chapter">{chapter}</p>
	<h2 id={heading}>{level}</h2>
	<p class="goal"><MarkedText {text} {shortcuts} /></p>
	<div class="bottom">
		{#if locked}
			<button type="button" class="locked" disabled>{t('home-locked')}</button>
		{:else}
			<BarButton alone onclick={onplay}>{t('home-play')}</BarButton>
		{/if}
	</div>
</aside>

<style>
	/* As large as the mock-up draws it, beside the path, on the surface of a panel. */
	.panel {
		flex: none;
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 360px;
		height: 640px;
		padding: var(--space-16);
		background: var(--surface);
		box-shadow: var(--map-shadow);
	}

	.chapter {
		margin: 0;
		color: var(--weak);
		font-size: var(--size-small);
	}

	h2 {
		margin: var(--space-2) 0 var(--space-12);
		color: var(--text);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	.goal {
		margin: 0;
		line-height: var(--line-text);
	}

	/* Its one button, at the bottom of the panel, 50 pixels high as **Play**. */
	.bottom {
		margin-top: auto;
	}

	.locked {
		display: block;
		width: 100%;
		height: 50px;
		padding: 0;
		border: 0;
		border-radius: var(--radius);
		background: var(--hover);
		color: var(--weak);
		font: inherit;
		font-size: var(--size-lead);
	}
</style>
