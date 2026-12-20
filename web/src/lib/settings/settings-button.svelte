<!-- What opens the settings (see Settings in specs.md): their name among the links of the home
     screen, a gear at the right end of the header of a level, or in the corner of the title
     screen, which has no header. It stays lit while its panel is open. The panel opens with the
     screen when the page has just reloaded in the language chosen there, and gives the keyboard
     back to its button as it closes, as it does once opened by it. -->
<script lang="ts">
	import { tick } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import IconButton from '#lib/shell/icon-button.svelte';
	import { reloadedFor } from './current-settings.svelte.ts';
	import SettingsPanel from './settings-panel.svelte';

	/** `gear`: drawn as a gear rather than written. */
	let { gear = false }: { gear?: boolean } = $props();

	/** Whether the panel opens with the screen, as the learner left it before a new language. */
	const reloadedOpen = reloadedFor() === 'settings';

	/** Whether the keyboard goes to the language chosen as the panel opens: once, until it closes. */
	let reopened = $state(reloadedOpen);

	let open = $state(reloadedOpen);

	/** What holds the button that opens the panel, or is that button. */
	let opener: HTMLElement | undefined = $state();

	/**
	 * Opens or closes the panel. Opened again by a reload, it gives the keyboard back to its button
	 * as it closes: the browser gives it back to what held it as the panel opened, and nothing did.
	 */
	function setOpen(value: boolean) {
		open = value;
		if (value || !reopened) return;
		reopened = false;
		// Once the veil has closed its dialog, at the next flush: until then, the screen under it
		// is inert and refuses the focus.
		void tick().then(() => {
			(opener?.querySelector('button') ?? opener)?.focus();
		});
	}
</script>

{#if gear}
	<div class="end" bind:this={opener}>
		<IconButton
			icon="gear"
			label={t('settings-title')}
			zone="band"
			aria-haspopup="dialog"
			aria-expanded={open}
			onclick={() => (open = true)}
		/>
	</div>
{:else}
	<button
		bind:this={opener}
		type="button"
		class="band-item"
		aria-haspopup="dialog"
		aria-expanded={open}
		onclick={() => (open = true)}
	>
		{t('settings-title')}
	</button>
{/if}
<SettingsPanel bind:open={() => open, setOpen} {reopened} />

<style>
	/* The gear stands at the right end of its header; the title screen places it itself. */
	.end {
		margin-left: auto;
	}
</style>
