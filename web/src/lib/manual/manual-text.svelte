<!-- The text of a section of the manual (see Manual in specs.md), as the page shows it whole and the
     drawer of the level screen from the place it opens at (shown-text.ts): the title of the section,
     its lead and what it says before its first part; or a part, its heading, what it says and its
     entries; or an entry and those after it in its part; then the parts after that place. The
     column narrow enough to read; `--text-padding`, the room around it, 40 pixels by default.
     Its heading of a part and its first entry stand at its top when it starts with them. It
     speaks the language of its section, English in a page whose language doesn't translate it
     yet, so that a screen reader reads it in English. Its width, never the window's, lays out its
     entries and their examples: the container `manual-text`, the same in the page and in the
     drawer (see Narrow window in specs.md). `--raised`, the gray of its codes and of the cells that
     head a table, the one of a band by default, for a text on the surface of a page. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import InlineText from './inline-text.svelte';
	import ManualEntry from './manual-entry.svelte';
	import { type Section, sectionTitle } from './manual.ts';
	import type { Part } from './manual-section.ts';
	import type { ShownText } from './shown-text.ts';
	import TextBlocks from './text-blocks.svelte';

	interface Props {
		/** The section that the text is a part of. */
		section: Section;
		/** What it shows of the section. */
		shown: ShownText;
		/** What stands above it, as wide as it: the place where the text of the drawer starts. */
		above?: Snippet;
		/** What stands at its end, in the language of the page: where the drawer leads on. */
		end?: Snippet;
	}

	let { section, shown, above, end }: Props = $props();
</script>

{#snippet part({ anchor, title, blocks, entries }: Part)}
	<h2 id={anchor}><InlineText inlines={title} /></h2>
	<TextBlocks {blocks} />
	{#each entries as entry (entry.anchor)}
		<ManualEntry {entry} />
	{/each}
{/snippet}

<div class="laid-out">
	{@render above?.()}
	<article lang={section.language}>
		{#if shown.start.kind === 'section'}
			<h1>{sectionTitle(section)}</h1>
			{#if section.text.lead.length > 0}
				<p class="lead"><InlineText inlines={section.text.lead} sentence /></p>
			{/if}
			<TextBlocks blocks={section.text.blocks} />
		{:else if shown.start.kind === 'part'}
			{@render part(shown.start.part)}
		{:else}
			{#each shown.start.entries as entry (entry.anchor)}
				<ManualEntry {entry} />
			{/each}
		{/if}
		{#each shown.after as one (one.anchor)}
			{@render part(one)}
		{/each}
		{@render end?.()}
	</article>
</div>

<style>
	/* Inside the block that scrolls, never the block itself: Safari counts its scroll bar in its
	   width, and the layouts would change 6 pixels too late. */
	.laid-out {
		container: manual-text / inline-size;
	}

	/* The column narrow enough to read, 840 pixels at most, as example-width.ts counts it: the page
	   leaves the room on its right to the robot (manual-page.svelte). */
	article {
		box-sizing: border-box;
		max-width: 840px;
		padding: var(--text-padding, var(--space-40));
		font-size: var(--size-lead);
		line-height: var(--line-reading);
	}

	/* A text under 640 pixels, in a window under about 890 or in the drawer of a window of 1280: 16
	   pixels on its sides, so that most codes keep their map beside them. */
	@container manual-text (width < 640px) {
		article {
			padding-inline: var(--space-16);
		}
	}

	/* A text under 568 pixels, in a window under about 820, the smallest of the manual being 800: 12
	   pixels on its sides, so that the long condition of `return`, 59 characters, is never cut. */
	@container manual-text (width < 568px) {
		article {
			padding-inline: var(--space-12);
		}
	}

	h1 {
		margin: 0 0 var(--space-8);
		font: var(--weight-strong) var(--size-display) / var(--line-title) var(--font-text);
	}

	.lead {
		margin: 0 0 var(--space-12);
		color: var(--weak);
	}

	h2 {
		margin: var(--space-40) 0 var(--space-6);
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
	}

	/* A text that starts at a part, in the drawer: its heading at its top. */
	h2:first-child {
		margin-top: 0;
	}

	/* A part reached by its anchor stands a little under the top of the block, as an entry does. */
	[id] {
		scroll-margin-top: var(--space-16);
	}
</style>
