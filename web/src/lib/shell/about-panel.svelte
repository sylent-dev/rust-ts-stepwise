<!-- The panel **About Stepwise** (see About Stepwise in specs.md): who made it, right under its
     title, with the address of their website, then how it is shared. The signature of the title
     screen and the last row of the menu **Help** open it. It rises as it opens, unlike the other
     panels (see Motion in docs/design-system.md). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import MarkedText from './marked-text.svelte';
	import Panel from './panel.svelte';

	/** Whether it shows. It closes itself, and says so here. */
	let { open = $bindable() }: { open: boolean } = $props();

	const id = $props.id();

	/** The website of the owner, a trainer, as the panel writes it. */
	const AUTHOR_SITE = 'www.sylent.art';
</script>

<Panel title={t('about-title')} bind:open width={440} describedby="{id}-text" rises>
	<div class="text" id="{id}-text">
		<p class="author">
			<MarkedText text={t('about-author')} />
			<span aria-hidden="true">·</span>
			<a href="https://{AUTHOR_SITE}/" target="_blank" rel="noopener">
				{AUTHOR_SITE}
				<span class="said">{t('screen-other-tab')}</span>
			</a>
		</p>
		<p>{t('about-sharing')}</p>
	</div>
</Panel>

<style>
	/* The panel gives no room under its last line. */
	.text {
		padding-bottom: var(--space-24);
	}

	p {
		margin: var(--space-16) 0 0;
	}

	/* A subtitle, close under the title: gray, the name in the color of the text. */
	.author {
		margin-top: 0;
		color: var(--weak);
	}

	.author :global(strong) {
		color: var(--text);
	}

	/* The amber of a link of the manual, never underlined (decided on 2026-12-24). */
	a {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
		text-decoration: none;
	}

	a:hover {
		color: var(--text);
	}
</style>
