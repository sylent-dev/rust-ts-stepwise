<!-- The title screen, the first one, at `/` (see Title screen in specs.md), under the banner of a
     browser that refuses to save. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import StorageBanner from '#lib/shell/storage-banner.svelte';
	import TitleScreen from '#lib/title-screen/title-screen.svelte';
</script>

<svelte:head>
	<title>{t('app-name')}</title>
</svelte:head>

<StorageBanner />
<TitleScreen />
