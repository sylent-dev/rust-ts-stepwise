<!-- The panel of the settings (see Settings in specs.md): a row per setting, its name and its
     sentence on the left, its control on the right. A change applies at once and is saved; a new
     language reloads the page, the panel opening again; the sounds turned on play the sound of a
     success once, so that the learner hears at once that they work, and how loud; the music
     turned on fades in, from the layout of the page, which follows the setting. **Clear all
     progress** stands alone at its end. -->
<script lang="ts">
	import { LANGUAGES, languageMessage, t, type Language } from '#lib/i18n.ts';
	import Panel from '#lib/shell/panel.svelte';
	import { pageSounds } from '#lib/sounds/page-sounds.ts';
	import ClearProgressButton from './clear-progress-button.svelte';
	import {
		chooseLanguage,
		chosenLanguage,
		chooseMusic,
		chooseSounds,
		chooseTheme,
		settings
	} from './current-settings.svelte.ts';
	import Segments from './segments.svelte';
	import {
		MUSIC,
		musicMessage,
		SOUNDS,
		soundsMessage,
		themeMessage,
		THEMES,
		type MusicValue,
		type SoundsValue
	} from './settings.ts';

	interface Props {
		open: boolean;
		/**
		 * Whether the language chosen takes the keyboard as the panel opens: the page has just
		 * reloaded in it, the panel opening again (see Interface language in specs.md).
		 */
		reopened?: boolean;
	}

	let { open = $bindable(), reopened = false }: Props = $props();

	const id = $props.id();

	/** Each language named in its own language, so that a learner who doesn't read one finds theirs. */
	const languages = LANGUAGES.map((language) => ({
		value: language,
		label: t(languageMessage(language)),
		lang: language
	}));

	/** Reloads the page in the language chosen, the panel opening again over the screen. */
	function chooseLanguageValue(language: Language) {
		chooseLanguage(language, 'settings');
	}

	const themes = THEMES.map((theme) => ({ value: theme, label: t(themeMessage(theme)) }));

	const sounds = SOUNDS.map((value) => ({ value, label: t(soundsMessage(value)) }));

	const music = MUSIC.map((value) => ({ value, label: t(musicMessage(value)) }));

	/** Turns the sounds on or off; on, the sound of a success plays once, in this tab alone. */
	function chooseSoundsValue(value: SoundsValue) {
		chooseSounds(value === 'on');
		if (value === 'on') pageSounds.play('success');
	}

	/** Turns the music on or off, in every tab where Stepwise is open. */
	function chooseMusicValue(value: MusicValue) {
		chooseMusic(value === 'on');
	}
</script>

<Panel title={t('settings-title')} bind:open width={500}>
	<div class="rows">
		<div class="row">
			<div>
				<b id="{id}-language">{t('settings-language')}</b>
				<p id="{id}-language-note">{t('settings-language-note')}</p>
			</div>
			<Segments
				labelledby="{id}-language"
				describedby="{id}-language-note"
				options={languages}
				value={chosenLanguage()}
				onchoose={chooseLanguageValue}
				focused={reopened}
			/>
		</div>
		<div class="row">
			<div>
				<b id="{id}-theme">{t('settings-theme')}</b>
				<p id="{id}-theme-note">{t('settings-theme-note')}</p>
			</div>
			<Segments
				labelledby="{id}-theme"
				describedby="{id}-theme-note"
				options={themes}
				value={settings.theme}
				onchoose={chooseTheme}
			/>
		</div>
		<div class="row">
			<b id="{id}-sounds">{t('settings-sounds')}</b>
			<Segments
				labelledby="{id}-sounds"
				options={sounds}
				value={settings.sounds ? 'on' : 'off'}
				onchoose={chooseSoundsValue}
			/>
		</div>
		<div class="row">
			<b id="{id}-music">{t('settings-music')}</b>
			<Segments
				labelledby="{id}-music"
				options={music}
				value={settings.music ? 'on' : 'off'}
				onchoose={chooseMusicValue}
			/>
		</div>
		<div class="row is-end">
			<ClearProgressButton />
		</div>
	</div>
</Panel>

<style>
	/* Under the title of the panel; each row has its own room above and under it. */
	.rows {
		margin-top: var(--space-8);
		padding-bottom: var(--space-8);
	}

	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-24);
		padding: var(--space-16) 0;
		border-top: 1px solid var(--hover);
	}

	/* **Clear all progress**, alone at the end of the panel, on the side of the controls. */
	.is-end {
		justify-content: flex-end;
	}

	b {
		font-weight: var(--weight-strong);
	}

	p {
		margin: var(--space-2) 0 0;
		color: var(--weak);
	}
</style>
