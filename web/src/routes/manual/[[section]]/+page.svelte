<!-- The manual, at the section of its address (see Manual in specs.md). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import ManualPage from '#lib/manual/manual-page.svelte';
	import { screenFitsIn } from '#lib/shell/current-window.svelte.ts';
	import { SMALLEST_MANUAL_WINDOW } from '#lib/shell/window-size.ts';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// A page to read, which lays its text out again in a narrower window: it shows where the other
	// screens show their message (see Manual in specs.md).
	screenFitsIn(SMALLEST_MANUAL_WINDOW);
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
