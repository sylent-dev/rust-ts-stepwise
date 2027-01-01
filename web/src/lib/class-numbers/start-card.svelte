<!-- The card that asks for the files of a class, then says what it has read of them (start.ts). No
     file is named, as no learner is. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { LEFT_OUT, type LeftOut } from '#lib/journal/journal-file.ts';
	import ClassCard from './class-card.svelte';
	import { type ClassFiles, FEWEST_JOURNALS } from './class-files.ts';
	import { startOf } from './start.ts';
	import { leftOutMessage } from './texts.ts';

	interface Props {
		files: ClassFiles;
		/** Whether files are held over the window. */
		held: boolean;
		/** The button, for the one that gives it the focus. */
		button?: HTMLButtonElement | undefined;
		/** Asks the browser for files. */
		onchoose: () => void;
		/** Goes on to the numbers. */
		onstart: () => void;
	}

	let { files, held, button = $bindable(), onchoose, onstart }: Props = $props();

	const start = $derived(startOf(files));
	const count = $derived(files.journals.length);

	const actions = {
		waiting: t('class-choose'),
		none: t('class-choose-others'),
		few: t('class-add'),
		ready: t('class-levels')
	};

	/** What a card that has read files adds: how many it still needs, then why some are left out. */
	const notes = $derived([
		...(start === 'few' ? [t('class-few', { fewest: FEWEST_JOURNALS })] : []),
		...LEFT_OUT.map((reason) => ({ reason, count: countOf(reason) }))
			.filter((left) => left.count > 0)
			.map((left) => t(leftOutMessage(left.reason), { count: left.count })),
		...(start === 'none' ? [t('class-none')] : [])
	]);

	function countOf(reason: LeftOut): number {
		return files.leftOut.filter((left) => left === reason).length;
	}
</script>

<ClassCard
	bind:button
	action={actions[start]}
	onaction={() => {
		if (start === 'ready') onstart();
		else onchoose();
	}}
>
	<div class="start" class:is-read={start !== 'waiting'}>
		<h1>{t('class-card-title')}</h1>
		{#if held}
			<p>{t('class-drop')}</p>
			<small>{t('class-private')}</small>
		{:else if start === 'waiting'}
			<p>{t('class-ask')}</p>
			<small>{t('class-private')}</small>
		{:else}
			<b>{count}</b>
			<p>{start === 'ready' ? t('class-ready') : t('class-journals', { count })}</p>
			{#each notes as note (note)}<small>{note}</small>{/each}
		{/if}
	</div>
</ClassCard>

<style>
	.start {
		display: grid;
		justify-items: center;
		gap: 2.4cqh;
		padding: 6cqh 2cqw 5.4cqh;
		font-family: var(--font-projected);
		text-align: center;
		text-wrap: balance;
	}

	h1,
	p {
		margin: 0;
	}

	h1 {
		font: var(--weight-projected) 5.6cqh/1.15 var(--font-projected);
	}

	p {
		font-size: 3.9cqh;
		font-weight: var(--weight-projected);
		line-height: 1.25;
	}

	small {
		color: var(--stage-weak);
		font-size: 2.7cqh;
		font-weight: var(--weight-strong);
		line-height: 1.35;
	}

	/* Once files are read, the card has the sizes and the spaces of the cards of the numbers. */
	.is-read {
		gap: 0;
	}

	.is-read h1,
	.is-read p {
		font-size: 4.6cqh;
	}

	.is-read b {
		margin-top: 4cqh;
		font: var(--weight-strong) 20.4cqh/1 var(--font-name);
	}

	.is-read p {
		margin-top: -0.5cqh;
	}

	.is-read small {
		margin-top: 1cqh;
	}

	.is-read p + small {
		margin-top: 2cqh;
	}
</style>
