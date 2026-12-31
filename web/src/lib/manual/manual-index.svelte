<!-- The list of the sections in the drawer of the manual (see Manual in specs.md; mock-up: section
     Manual of docs/mockups/interface.html): whole, a picture and a title per section, then folded
     beside the text into its pictures, which stay where they were. Folded, a picture under the
     pointer, or that the keyboard is on, shows the menu of its section beside it: its name, then its
     parts (section-menu.svelte.ts). The section and the part being read are marked. Its links are
     those of the page: the drawer follows them itself (manual-drawer.svelte). One stop of Tab: the
     arrows go from a section to the next, to its parts and back. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { t } from '#lib/i18n.ts';
	import InlineText from './inline-text.svelte';
	import { type Section, type SectionName, sectionTitle } from './manual.ts';
	import { manualPath } from './manual-link.ts';
	import { SectionMenu } from './section-menu.svelte.ts';
	import SectionPicture from './section-picture.svelte';

	interface Props {
		/** The sections of the manual, in their order. */
		manual: readonly Section[];
		/** Whether it shows whole, rather than folded into its pictures. */
		whole: boolean;
		/** The section being read, and its part; none as long as nothing has been read. */
		here: { readonly section: SectionName; readonly part: string | undefined } | undefined;
		/** ↑ on the first section: back to what stands above the list. */
		onup: () => void;
	}

	let { manual, whole, here, onup }: Props = $props();

	const menu = new SectionMenu();

	// No menu beside the whole list, nor a former one as it folds again.
	$effect(() => {
		if (whole) menu.close();
	});

	let root = $state<HTMLElement>();

	/** The section that the keyboard was on last, since the place read last changed. */
	let visited = $derived<SectionName | undefined>(here?.section);

	/** The one stop of Tab: that section, or else the first one. */
	const stop = $derived(visited ?? manual[0]?.name);

	/** Gives the keyboard to the list: to the section read, or to the first one. */
	export function focus() {
		root?.querySelector<HTMLElement>('.section[tabindex="0"]')?.focus();
	}

	/**
	 * Where the menu of each section stands: on the row of its picture, or higher when its parts
	 * wouldn't hold under it, so that its name is always its first line (the owner, 2026-12-31).
	 */
	function placed(row: HTMLElement) {
		const box = row.querySelector<HTMLElement>('.menu');
		if (!box || !root) return;
		const over = row.offsetTop + box.offsetHeight - root.clientHeight;
		box.style.top = `${Math.min(0, -over).toString()}px`;
	}

	// Measured once the menu shows, before it is drawn.
	$effect(() => {
		if (menu.shown === undefined) return;
		const row = root?.querySelector<HTMLElement>(`[data-section="${menu.shown}"]`);
		if (row) placed(row);
	});

	/**
	 * Whether the keyboard is on a part of the menu shown, which then stays whatever the pointer
	 * does: the keyboard would be lost with it. While another window has it, no link matches
	 * `:focus-visible`, but the part is still the one that it comes back to.
	 */
	function holdsKeyboard(): boolean {
		const link = document.activeElement;
		if (!link?.matches('.part') || !root?.contains(link)) return false;
		return link.matches(':focus-visible') || !document.hasFocus();
	}

	/**
	 * The pointer over the row of a section: over its picture or its menu, never over its title,
	 * which goes as the list folds. A finger, which rests on nothing, shows no menu.
	 */
	function onpointermove(event: PointerEvent, name: SectionName) {
		if (whole || event.pointerType === 'touch' || holdsKeyboard()) return;
		if (!(event.target instanceof Element && event.target.closest('.picture, .menu'))) return;
		menu.point(name, event.clientX);
	}

	/** The keyboard on a section: its menu shows, but for a click, which chooses it. */
	function onfocus(event: FocusEvent, name: SectionName) {
		visited = name;
		const link = event.currentTarget;
		if (!whole && link instanceof HTMLElement && link.matches(':focus-visible')) menu.show(name);
	}

	/**
	 * The keyboard leaves the list: its menu goes. It stays when the window alone loses the
	 * keyboard (Alt+Tab), its link being still the active one, which has it again on the way back.
	 */
	function onfocusout(event: FocusEvent) {
		if (event.target === document.activeElement) return;
		if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return;
		menu.close();
	}

	/** The link `step` places further than `link` among `links`, none past an end. */
	function beside(links: NodeListOf<HTMLElement> | undefined, link: EventTarget, step: 1 | -1) {
		const all = [...(links ?? [])];
		return all[all.findIndex((one) => one === link) + step];
	}

	/** The arrows on a section: to the next one, to the one before or above the list, to its parts. */
	function onsectionkey(event: KeyboardEvent, name: SectionName) {
		const link = event.currentTarget;
		if (!link || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		const sections = root?.querySelectorAll<HTMLElement>('.section');
		if (event.key === 'ArrowDown') beside(sections, link, 1)?.focus();
		else if (event.key === 'ArrowUp') {
			const before = beside(sections, link, -1);
			if (before) before.focus();
			else onup();
		} else if (event.key === 'ArrowRight' && !whole) {
			menu.show(name);
			void tick().then(() =>
				root?.querySelector<HTMLElement>(`[data-section="${name}"] .part`)?.focus()
			);
		} else return;
		event.preventDefault();
	}

	/** The arrows on a part: to the next one, to the one before; ← or Escape, back to the section. */
	function onpartkey(event: KeyboardEvent) {
		const link = event.currentTarget;
		if (!(link instanceof HTMLElement)) return;
		if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
		const row = link.closest('.row');
		const parts = row?.querySelectorAll<HTMLElement>('.part');
		if (event.key === 'ArrowDown') beside(parts, link, 1)?.focus();
		else if (event.key === 'ArrowUp') beside(parts, link, -1)?.focus();
		else if (event.key === 'ArrowLeft' || event.key === 'Escape') {
			row?.querySelector<HTMLElement>('.section')?.focus();
		} else return;
		event.preventDefault();
	}
</script>

<nav
	class="index"
	class:folded={!whole}
	class:swaps={menu.swaps}
	aria-label={t('manual-sections')}
	bind:this={root}
	onpointerenter={() => {
		menu.enter();
	}}
	onpointerleave={() => {
		if (!holdsKeyboard()) menu.leave();
	}}
	{onfocusout}
>
	<ul>
		{#each manual as section (section.name)}
			{@const read = here?.section === section.name}
			<!-- Each in the language of its section, as its text. -->
			<li
				class="row"
				lang={section.language}
				data-section={section.name}
				onpointermove={(event) => {
					onpointermove(event, section.name);
				}}
			>
				<a
					class="section"
					class:read
					class:pointed={menu.shown === section.name}
					href={resolve(manualPath({ section: section.name }))}
					tabindex={stop === section.name ? 0 : -1}
					aria-current={read ? 'page' : undefined}
					onclick={() => {
						menu.choose(section.name);
					}}
					onfocus={(event) => {
						onfocus(event, section.name);
					}}
					onkeydown={(event) => {
						onsectionkey(event, section.name);
					}}
				>
					<span class="picture"><SectionPicture name={section.name} /></span>
					<span class="title">{sectionTitle(section)}</span>
				</a>
				<div class="menu" hidden={menu.shown !== section.name}>
					<!-- The same link as the picture, which a screen reader has read. -->
					<a
						class="name"
						href={resolve(manualPath({ section: section.name }))}
						tabindex="-1"
						aria-hidden="true"
						onclick={() => {
							menu.choose(section.name);
						}}>{sectionTitle(section)}</a
					>
					<ul>
						{#each section.text.parts as part (part.anchor)}
							{@const inView = read && here.part === part.anchor}
							<li>
								<a
									class="part"
									class:read={inView}
									href={resolve(manualPath({ section: section.name, anchor: part.anchor }))}
									tabindex="-1"
									aria-current={inView ? 'location' : undefined}
									onclick={() => {
										menu.choose(section.name);
									}}
									onkeydown={onpartkey}><InlineText inlines={part.title} /></a
								>
							</li>
						{/each}
					</ul>
				</div>
			</li>
		{/each}
	</ul>
</nav>

<style>
	/* Over the text, as wide as the drawer, then as its column of pictures: `--rail`, given by the
	   drawer, whose height is that of the container of the rows. */
	.index {
		position: absolute;
		z-index: 2;
		inset: 0 auto 0 0;
		box-sizing: border-box;
		width: 100%;
		overflow: hidden auto;
		background: linear-gradient(
			to right,
			var(--manual-column) var(--rail),
			var(--band) var(--rail)
		);
		transition: width var(--duration-appear) var(--ease-appear);
	}

	/* The menus go past the column. */
	.index.folded {
		width: var(--rail);
		overflow: visible;
	}

	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	a {
		color: var(--text);
		text-decoration: none;
	}

	/* The ten rows fill the drawer of a window of 720 pixels, 61 pixels each, tuned by the owner on
	   the mock-up (2026-12-31), and less once the banner of the storage takes some of its height. */
	.row {
		--row: max(44px, min(61px, 10cqh));

		position: relative;
		height: var(--row);
	}

	.section {
		display: flex;
		align-items: center;
		height: 100%;
		overflow: hidden;
		white-space: nowrap;
	}

	.picture {
		align-self: stretch;
		flex: none;
		display: grid;
		place-items: center;
		width: var(--rail);
	}

	.title {
		padding-left: var(--space-16);
		font-size: var(--size-lead);
		font-weight: var(--weight-control);
		transition: opacity var(--duration-fade) var(--ease-appear);
	}

	/* Folded, a title goes from sight alone: it names its picture to a screen reader. */
	.folded .title {
		opacity: 0;
	}

	/* The section read, and the one under the pointer or the keyboard: all in amber, without a gray
	   behind it (the owner, 2026-12-31). */
	.section:is(:hover, :focus-visible, .pointed, .read) {
		--picture-main: var(--accent-text);
		--picture-second: var(--picture-second-lit);
		--picture-key: var(--accent-text);
		--picture-outline: var(--accent-text);

		color: var(--accent-text);
	}

	.section.read .title {
		font-weight: var(--weight-strong);
	}

	/* The menu slides in from the left as it fades in, and goes back the same way in six tenths of
	   that time, as the menus of the header; it changes at once from a picture to the next (see
	   Motion in docs/design-system.md). A browser that doesn't know these rules shows and hides it
	   at once; Firefox shows its way in alone, as for those menus. It stands at the edge of the
	   column, where the list, still folding, may not be yet. Its corners, 2 pixels, and its way,
	   12, the room between a picture and that edge, were tuned by the owner on the mock-up
	   (2026-12-31). */
	.menu {
		position: absolute;
		z-index: 3;
		top: 0;
		left: var(--rail);
		min-width: 190px;
		overflow: hidden;
		background: var(--pop);
		border-radius: 2px;
		box-shadow: var(--pop-shadow);
		white-space: nowrap;
		transition:
			opacity var(--duration-appear) var(--ease-appear),
			transform var(--duration-appear) var(--ease-appear),
			display var(--duration-appear) allow-discrete;
	}

	.menu[hidden] {
		/* Written here too: the rule of the browser gives way to any `display` of ours. */
		display: none;
		opacity: 0;
		transform: translateX(-12px);
		pointer-events: none;
		transition-duration: calc(var(--duration-appear) * 0.6);
	}

	@starting-style {
		.menu:not([hidden]) {
			opacity: 0;
			transform: translateX(-12px);
		}
	}

	.swaps .menu {
		transition: none;
	}

	@media (prefers-reduced-motion: reduce) {
		.index,
		.title,
		.menu {
			transition: none;
		}
	}

	/* The name of the section, on amber as the magnifier of the search, on the row of its picture. */
	.name {
		display: flex;
		align-items: center;
		height: var(--row);
		padding: 0 var(--space-24) 0 var(--space-16);
		background: var(--accent);
		color: var(--on-accent);
		font-weight: var(--weight-strong);
	}

	.name:hover {
		background: var(--accent-hover);
	}

	.menu ul {
		padding: var(--space-8) 0;
	}

	/* A part under the pointer: the gray of the field of the search, darker than the menu. */
	.part {
		display: block;
		padding: var(--space-6) var(--space-24) var(--space-6) var(--space-16);
		font-size: var(--size-small);
	}

	.part:is(:hover, :focus-visible) {
		background: var(--field);
	}

	.part.read {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
	}

	.part :global(code) {
		font: var(--weight-code) var(--size-code-small) var(--font-code);
	}
</style>
