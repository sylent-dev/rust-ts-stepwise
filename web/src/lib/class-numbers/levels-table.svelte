<!-- The levels of a class, for the teacher, after the session: where the game blocks (see Numbers of
     the class in specs.md). Every level in the order of the path, the numbers on the right of their
     column; the amber is on the programs of the three levels that took the most. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { levelMessage, type LevelEntry } from '#lib/levels/levels.ts';
	import InlineText from '#lib/manual/inline-text.svelte';
	import type { Section } from '#lib/manual/manual.ts';
	import type { Journal } from '#lib/journal/journal.ts';
	import { FEWEST_JOURNALS } from './class-files.ts';
	import { classLevels, hardestLevels } from './level-numbers.ts';
	import { averageText, errorName, timeText } from './texts.ts';

	interface Props {
		journals: readonly Journal[];
		/** The levels of the website, in their order. */
		levels: readonly LevelEntry[];
		manual: readonly Section[];
	}

	let { journals, levels, manual }: Props = $props();

	const numbers = $derived(
		classLevels(
			journals,
			levels.map(({ name }) => name)
		)
	);
	const hardest = $derived(hardestLevels(numbers.levels));
	const numberOf = $derived(new Map(levels.map(({ name, number }) => [name, number])));
</script>

<table>
	<thead>
		<tr>
			<th scope="col">{t('class-level')}</th>
			<th scope="col">{t('class-done')}</th>
			<th scope="col"><span>{t('class-programs')}</span></th>
			<th scope="col"><span>{t('class-time')}</span></th>
			<th scope="col"><span>{t('class-hints')}</span></th>
			<th scope="col">{t('class-error')}</th>
		</tr>
	</thead>
	<tbody>
		{#each numbers.levels as level (level.name)}
			{@const error = level.error && errorName(manual, level.error)}
			<tr class:is-hard={hardest.has(level.name)}>
				<th scope="row">
					<span class="number">{numberOf.get(level.name)}</span>{t(
						levelMessage(level.name, 'title')
					)}
				</th>
				<td>
					<span class="share" style:--share={level.done / level.opened}></span>{level.done} / {level.opened}
				</td>
				<td>{averageText(level.programs)}</td>
				<td>{level.time === undefined ? '–' : timeText(level.time)}</td>
				<td>{level.hints}</td>
				<td>
					{#if error}
						<span class="family"><InlineText inlines={error.family} /></span>
						{#if error.title}<InlineText inlines={error.title} />{/if}
					{:else}–{/if}
				</td>
			</tr>
		{/each}
	</tbody>
</table>
{#if numbers.fewLevels > 0}
	<p>{t('class-few-levels', { count: numbers.fewLevels, fewest: FEWEST_JOURNALS })}</p>
{/if}

<style>
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}

	th,
	td {
		padding: 0 var(--space-24) 0 0;
		font-weight: inherit;
		text-align: left;
	}

	thead th {
		padding-bottom: var(--space-8);
		color: var(--weak);
		font-weight: var(--weight-control);
		line-height: var(--line-title);
		vertical-align: bottom;
	}

	/* The title of a column of numbers goes on two lines, narrower than its column would be. */
	thead span {
		display: inline-block;
		max-width: 90px;
		text-wrap: balance;
	}

	/* One line for each level, 30 pixels high as the mock-up draws them. */
	tbody :is(th, td) {
		height: 30px;
		border-top: 1px solid var(--progress-track);
		white-space: nowrap;
	}

	:is(th, td):is(:nth-child(3), :nth-child(4), :nth-child(5)) {
		text-align: right;
	}

	:is(th, td):last-child {
		padding: 0 0 0 var(--space-16);
	}

	thead th:last-child {
		padding-bottom: var(--space-8);
	}

	.number {
		display: inline-block;
		width: 30px;
		color: var(--weak);
	}

	/* The share of the journals that finished the level, of those that opened it. */
	.share {
		display: inline-block;
		width: 120px;
		height: 8px;
		margin-right: var(--space-12);
		border-radius: var(--radius);
		background: linear-gradient(
			to right,
			var(--weak) calc(var(--share) * 100%),
			var(--progress-track) 0
		);
	}

	.is-hard td:nth-child(3) {
		color: var(--accent-text);
		font-weight: var(--weight-strong);
	}

	tbody td:last-child {
		color: var(--weak);
	}

	.family {
		margin-right: var(--space-4);
		color: var(--text);
	}

	p {
		margin: var(--space-16) 0 0;
		color: var(--weak);
	}
</style>
