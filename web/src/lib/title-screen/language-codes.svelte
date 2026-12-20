<!-- The choice of the language on the title screen (see Title screen in specs.md): the code of
     each language, beside the gear, the one of the page in the color of the text and in bold,
     the other in gray, a dot between them. Each says its language, in that language, in its tip
     and to a screen reader, so that a learner who doesn't read the one shown finds theirs. A
     click reloads the page in the language chosen, the screen at rest (see Interface language in
     specs.md). -->
<script lang="ts">
	import { LANGUAGE, LANGUAGES, languageMessage, t } from '#lib/i18n.ts';
	import { chooseLanguage } from '#lib/settings/current-settings.svelte.ts';
</script>

<div class="languages" role="group" aria-label={t('settings-language')}>
	{#each LANGUAGES as language, index (language)}
		{#if index > 0}
			<span aria-hidden="true">·</span>
		{/if}
		<!-- Its code is its tag in capitals, which its name, in its tip, starts with (*FR*,
		     *Français*): a screen reader hears the name, which holds what is shown. -->
		<button
			type="button"
			class="code"
			lang={language}
			title={t(languageMessage(language))}
			aria-label={t(languageMessage(language))}
			aria-pressed={language === LANGUAGE}
			onclick={() => {
				chooseLanguage(language, 'screen');
			}}
		>
			{language.toUpperCase()}
		</button>
	{/each}
</div>

<style>
	/* Quieter than the gear beside it, as small as a label, as the mock-up draws it. */
	.languages {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		color: var(--weak);
		font-size: var(--size-small);
	}

	/* As high as the gear, filled under the pointer as it is. */
	.code {
		height: var(--band-item-height);
		padding: 0 var(--space-6);
		border: 0;
		border-radius: var(--radius);
		background: none;
		color: var(--weak);
		font-weight: var(--weight-control);
		letter-spacing: var(--tracking-label);
	}

	.code:hover {
		background: var(--band-hover);
		color: var(--text);
	}

	.code[aria-pressed='true'] {
		color: var(--text);
		font-weight: var(--weight-strong);
	}
</style>
