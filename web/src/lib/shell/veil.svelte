<!-- The veil over the screen, which holds a panel in its middle (see Settings in specs.md): a
     panel with a title (panel.svelte), or the success panel, which draws its own. Escape or a click
     on the veil closes it. It is the `dialog` of the browser, shown as a modal: the keys stay in
     it, the screen under the veil can't be clicked, and the focus goes back to what held it when
     it opened, once it closes. While a message takes the place of the screen, the dialog is
     closed: the browser draws it over everything and keeps the keys in it, so it would cover the
     message and block it. Under the message of a window too small, it opens again with the screen,
     what it holds kept; the one of the page itself stays until the page is loaded again. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { currentScreen } from './current-screen.svelte.ts';

	interface Props {
		/** Whether it shows. It closes itself, and says so here. */
		open: boolean;
		/** The element that names what it holds, for a screen reader: its title. */
		labelledby: string;
		/** The element that says what it holds is about, under its title, for a screen reader. */
		describedby?: string | undefined;
		/**
		 * Whether it interrupts to ask before an action, as a confirmation: a screen reader
		 * announces it as an alert, and reads what describes it.
		 */
		alert?: boolean;
		/** Whether it fades in, rather than being there at once. */
		fades?: boolean;
		/**
		 * What Escape and a click on the veil do, for a panel that may have something to leave before
		 * it closes, as the camera of the licence: the veil then closes by `open` alone.
		 */
		onleave?: () => void;
		/** What it holds, only while it is open. */
		children: Snippet;
	}

	let {
		open = $bindable(),
		labelledby,
		describedby,
		alert = false,
		fades = false,
		onleave = () => (open = false),
		children
	}: Props = $props();

	let dialog = $state<HTMLDialogElement>();

	/**
	 * Whether the dialog shows: the veil is open, on a screen that shows. A message has taken its
	 * place in a window too small, and once the page shows its own.
	 */
	const shown = $derived(open && currentScreen.shows);

	// The dialog follows `shown`, once what it holds is in the page: the browser gives the focus
	// to what asks for it (`autofocus`), or else to the first thing that takes the keys.
	$effect(() => {
		if (!dialog) return;
		if (!shown) dialog.close();
		else if (!dialog.open) dialog.showModal();
	});

	/** Whether the pointer went down on the veil itself: a click counts only from there. */
	let pressedVeil = false;

	/**
	 * A click on the veil closes it. A press that starts in the panel and ends on the veil is a
	 * click of the veil for the browser: it closes nothing. Nor does the second click of a double
	 * click on what opened the panel, which lands on the veil that covers it by then.
	 */
	function onclick(event: MouseEvent) {
		if (event.detail > 1) return;
		if (pressedVeil && event.target === event.currentTarget) onleave();
	}

	/**
	 * Escape closes the dialog by itself, unless the panel stays: the veil closes with it at once,
	 * not a moment later when the browser says so. A field of a file in the panel says `cancel` too,
	 * when the learner chooses none: that one closes nothing.
	 */
	function oncancel(event: Event) {
		if (event.target !== event.currentTarget) return;
		onleave();
		if (open) event.preventDefault();
	}

	/**
	 * The browser says that the dialog has closed, a moment after it did, whatever closed it. A
	 * veil opened again in that moment stays open, and so does one whose dialog closed with the
	 * screen, under a message in its place.
	 */
	function onclose() {
		if (!dialog?.open && shown) open = false;
	}
</script>

<dialog
	bind:this={dialog}
	class:fades
	role={alert ? 'alertdialog' : undefined}
	aria-labelledby={labelledby}
	aria-describedby={describedby}
	onpointerdown={(event) => (pressedVeil = event.target === event.currentTarget)}
	{onclick}
	{oncancel}
	{onclose}
>
	{#if open}
		{@render children()}
	{/if}
</dialog>

<style>
	/* The veil: the dialog itself, over the whole window, so that a click on it is a click
	   outside the panel. The browser draws a backdrop of its own behind it, left empty. */
	dialog {
		box-sizing: border-box;
		width: 100%;
		max-width: none;
		height: 100%;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: var(--veil);
		color: var(--text);
	}

	/* Only while it is open: a `display` written for the dialog would show it closed too. */
	dialog[open] {
		display: grid;
		place-items: center;
	}

	dialog::backdrop {
		background: none;
	}

	.fades[open] {
		animation: fade var(--duration-appear) var(--ease-appear);
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.fades[open] {
			animation: none;
		}
	}
</style>
