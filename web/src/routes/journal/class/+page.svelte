<!-- The page of the numbers of the class, at /journal/class (see Numbers of the class in specs.md):
     an address that the teacher types, since no screen leads there. -->
<script lang="ts">
	import ClassPage from '#lib/class-numbers/class-page.svelte';
	import { t } from '#lib/i18n.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{t('tab-title', { page: t('class-title') })}</title>
</svelte:head>

<ClassPage levels={data.levels} manual={data.manual} />
