<!-- The message of a window too small for a screen (see Error handling in specs.md): it says
     the size it needs and the size it has, which follows the window, then what can be done
     about it on this computer, and nothing that can't work; or asks for a computer under the
     width of a phone. -->
<script lang="ts">
	import { t, tAround } from '#lib/i18n.ts';
	import { currentPlatform } from '#lib/platform.ts';
	import { currentWindow } from './current-window.svelte.ts';
	import ScreenMessage from './screen-message.svelte';
	import { adviceMessage, windowAdvice } from './window-size.ts';

	/** A size as a message writes it: `1280 × 720`. */
	function size(width: number, height: number): string {
		return t('window-size', { width: String(width), height: String(height) });
	}

	// The size of the window is drawn in bold, inside its sentence, after the smallest window of
	// the screen: the manual's is smaller than the others'.
	const [before, after] = $derived(
		tAround('window-small-size', 'size', {
			least: size(currentWindow.smallest.width, currentWindow.smallest.height)
		})
	);
	const platform = currentPlatform();

	/** What to do about it, and only what can work. */
	const advice = $derived(windowAdvice(currentWindow.place, platform));
</script>

{#if currentWindow.fit === 'phone'}
	<ScreenMessage title={t('window-phone-title')} phone>
		<p>{t('window-phone-text')}</p>
	</ScreenMessage>
{:else}
	<ScreenMessage title={t('window-small-title')}>
		<p>{before}<b>{size(currentWindow.width, currentWindow.height)}</b>{after}</p>
		<p>{t(adviceMessage(advice), { platform })}</p>
	</ScreenMessage>
{/if}
