<!-- The page of the session journal, at /journal (see Session journal in specs.md): an address
     that the teacher types, since no screen leads there while the journal is off. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import JournalPage from '#lib/journal/journal-page.svelte';
</script>

<svelte:head>
	<title>{t('tab-title', { page: t('journal-title') })}</title>
</svelte:head>

<JournalPage />
