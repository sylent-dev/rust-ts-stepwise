<!-- The manual, at the section of its address (see Manual in specs.md). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import ManualPage from '#lib/manual/manual-page.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>
		{t('tab-title', {
			page: t('manual-tab-title', {
				section: t('manual-section-title', {
					number: data.section.number,
					title: data.section.text.title
				})
			})
		})}
	</title>
</svelte:head>

<ManualPage manual={data.manual} section={data.section} levels={data.levels} />
