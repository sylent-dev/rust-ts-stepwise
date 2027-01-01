<!-- The technical inspection of the robot, projected to the class (see Numbers of the class in
     specs.md): one card on a white stage, which asks for the files, then shows the points one by one
     and the report (inspection.ts). -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import type { CardMove } from './card-motion.ts';
	import ClassCard from './class-card.svelte';
	import type { ClassFiles } from './class-files.ts';
	import type { ClassPoint } from './class-points.ts';
	import { inspectedAt, type InspectionStep, stepAfter } from './inspection.ts';
	import PointStrokes from './point-strokes.svelte';
	import PointText from './point-text.svelte';
	import ReportText from './report-text.svelte';
	import { type Start, startOf } from './start.ts';
	import StartText from './start-text.svelte';

	interface Props {
		files: ClassFiles;
		/** Whether files are held over the window. */
		held: boolean;
		/** The points of the class. */
		points: readonly ClassPoint[];
		/** Where the inspection stands. */
		step: InspectionStep;
		/** Whether something else shows in its place: it stays where it stands. */
		hidden: boolean;
		/** The button of the card, for the one that gives it the focus. */
		button?: HTMLButtonElement | undefined;
		/** Asks the browser for files. */
		onchoose: () => void;
	}

	let {
		files,
		held,
		points,
		step = $bindable(),
		hidden,
		button = $bindable(),
		onchoose
	}: Props = $props();

	const start = $derived(startOf(files));

	/** The button of the card of the files. */
	const startActions = {
		waiting: t('class-choose'),
		none: t('class-choose-others'),
		few: t('class-add'),
		ready: t('class-start')
	} satisfies Record<Start, string>;

	const action = $derived.by(() => {
		switch (step.kind) {
			case 'files':
				return startActions[start];
			case 'point':
				if (!step.inspected) return t('class-inspect');
				return stepAfter(step, points.length).kind === 'report'
					? t('class-see-report')
					: t('class-next-point');
			case 'report':
				return t('class-end');
		}
	});

	const move: CardMove = $derived(
		step.kind !== 'point' ? 'changes' : step.inspected ? 'grows' : 'follows'
	);

	function onaction() {
		if (step.kind === 'files' && start !== 'ready') onchoose();
		else step = stepAfter(step, points.length);
	}
</script>

<div class="stage" {hidden}>
	<ClassCard
		bind:button
		{action}
		{onaction}
		about={step.kind === 'files' ? files : step}
		{move}
		wide={step.kind === 'report'}
	>
		{#if step.kind === 'files'}
			<StartText {files} {held} />
		{:else}
			<!-- The same strokes from a point to the next: one that fills goes on to its end. -->
			<PointStrokes
				points={points.length}
				done={inspectedAt(step, points.length)}
				here={step.kind === 'point' ? step.place : undefined}
			/>
			{#if step.kind === 'report'}
				<ReportText {points} />
			{:else}
				{@const point = points[step.place]}
				{#key step.place}
					{#if point}
						<PointText
							{point}
							place={step.place}
							points={points.length}
							inspected={step.inspected}
						/>
					{/if}
				{/key}
			{/if}
		{/if}
	</ClassCard>
</div>

<style>
	/* What is projected: white in both themes, its card sized after it (class-card.svelte). */
	.stage {
		container-type: size;
		display: grid;
		place-items: end center;
		overflow: hidden;
		background: var(--stage);
	}

	.stage[hidden] {
		display: none;
	}
</style>
