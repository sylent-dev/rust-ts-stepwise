<!-- The field of the search of the manual (see Manual in specs.md; mock-up: section Manual of
     docs/mockups/interface.html), the magnifier on a small amber square at its start. The arrows
     move the result chosen, Enter opens it, Escape or × clears the search. The keyboard stays in
     the field, which a screen reader is told is a combobox, the result chosen being the one it
     reads. `--field-margin`, the room around it, that of the column of the sections by default. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import Icon from '#lib/icon.svelte';
	import IconButton from '#lib/shell/icon-button.svelte';
	import type { ManualSearch } from './manual-search.svelte.ts';

	interface Props {
		search: ManualSearch;
		/** Its text while it is empty. */
		placeholder: string;
		/** The field takes the keyboard. */
		onfocus?: () => void;
		/** ↓ while nothing is typed: to what stands under the field. */
		ondown?: () => void;
	}

	let { search, placeholder, onfocus, ondown }: Props = $props();

	let field = $state<HTMLInputElement>();

	/** Gives the keyboard to the field. */
	export function focus() {
		field?.focus();
	}

	/**
	 * Opens the result chosen as a click on its link would, so that the page scrolls to a place of
	 * the section shown itself, and SvelteKit leads to another section, the keyboard kept in the
	 * field (`data-sveltekit-reset`).
	 */
	function openChosen() {
		if (search.chosenId !== undefined) document.getElementById(search.chosenId)?.click();
	}

	function onkeydown(event: KeyboardEvent) {
		// A key that writes an accent in two presses is still being typed; a key held with another
		// is a shortcut of the screen (Ctrl+Enter runs the program) or selects the text of the
		// field.
		if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
			return;
		}
		switch (event.key) {
			case 'ArrowDown':
			case 'ArrowUp':
				if (search.searching) search.move(event.key === 'ArrowDown' ? 1 : -1);
				else if (event.key === 'ArrowDown' && ondown) ondown();
				else return;
				break;
			case 'Enter':
				if (!search.searching) return;
				openChosen();
				break;
			case 'Escape':
				if (search.query === '') return;
				search.clear();
				break;
			default:
				return;
		}
		event.preventDefault();
	}

	/** Empties the field, which keeps the keyboard. */
	function clear() {
		search.clear();
		focus();
	}
</script>

<div class="field">
	<!-- A press on the magnifier gives the keyboard to the field too. -->
	<label class="typing">
		<span class="magnifier"><Icon name="search" size={15} /></span>
		<input
			bind:this={field}
			bind:value={search.query}
			type="text"
			role="combobox"
			aria-label={t('manual-search')}
			aria-expanded={search.searching}
			aria-controls={search.listId}
			aria-autocomplete="list"
			aria-activedescendant={search.chosenId}
			{placeholder}
			spellcheck="false"
			autocomplete="off"
			oninput={() => {
				// New results: the first one chosen.
				search.chosen = 0;
			}}
			{onfocus}
			{onkeydown}
		/>
	</label>
	{#if search.query !== ''}
		<IconButton icon="close" zone="field" label={t('manual-search-clear')} onclick={clear} />
	{/if}
</div>

<style>
	/* A flat field, as the one of the codes, the magnifier on a small amber square at its start. */
	.field {
		flex: none;
		display: flex;
		align-items: center;
		height: 34px;
		margin: var(--field-margin, 0 var(--space-16) var(--space-12));
		padding-right: var(--space-6);
		overflow: hidden;
		background: var(--field);
		border-radius: var(--radius);
		color: var(--weak);
	}

	/* The magnifier and the text, which a press gives the keyboard to. */
	.typing {
		flex: 1;
		min-width: 0;
		display: flex;
		align-items: center;
		height: 100%;
	}

	.magnifier {
		flex: none;
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		background: var(--accent);
		color: var(--on-accent-weak);
	}

	input {
		position: relative;
		flex: 1;
		min-width: 0;
		height: 100%;
		margin-left: var(--space-8);
		padding: 0;
		background: none;
		border: 0;
		color: var(--text);
		font: var(--weight-control) var(--size-text) var(--font-text);
		/* The lowercase letters sit low in the font: the text is raised by 1.5 pixels to center
		   them, tuned by eye on the mock-up. */
		top: -1.5px;
	}

	input::placeholder {
		color: var(--weak);
	}

	/* The field stays flat, even with the focus, which its cursor shows. */
	input:focus-visible {
		outline: none;
	}
</style>
