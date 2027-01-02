<!-- The technical inspection of the robot, projected to the class (see Numbers of the class in
     specs.md): the garage, on a white stage, and a card beside it, which asks for the files, then,
     once the robot has come in and parked, shows the points one by one and the report, and becomes
     the bubble of the robot for its last words (inspection.ts). -->
<script lang="ts">
	import GarageFilm from '#lib/garage/garage-film.svelte';
	import { t } from '#lib/i18n.ts';
	import { type CardMove, isStill, travels } from './card-motion.ts';
	import ClassCard from './class-card.svelte';
	import type { ClassFiles } from './class-files.ts';
	import type { ClassPoint } from './class-points.ts';
	import { cueOf, inspectedAt, type InspectionStep, LAST_WORD, stepAfter } from './inspection.ts';
	import PointStrokes from './point-strokes.svelte';
	import PointText from './point-text.svelte';
	import ReportText from './report-text.svelte';
	import { type Start, startOf } from './start.ts';
	import StartText from './start-text.svelte';
	import { replyMessage } from './texts.ts';
	import WordsText from './words-text.svelte';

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
		/** The robot is parked: the film leaves its place to the first point. */
		onparked: () => void;
	}

	let {
		files,
		held,
		points,
		step = $bindable(),
		hidden,
		button = $bindable(),
		onchoose,
		onparked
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
			case 'film':
				return undefined;
			case 'point':
				if (!step.inspected) return t('class-inspect');
				return step.place + 1 < points.length ? t('class-next-point') : t('class-see-report');
			case 'report':
				return t('class-end');
			case 'words':
				return step.word === LAST_WORD ? undefined : t(replyMessage(step.word));
		}
	});

	const move: CardMove = $derived(
		step.kind !== 'point' ? 'changes' : step.inspected ? 'grows' : 'follows'
	);

	const look = $derived(
		step.kind === 'report' ? 'report' : step.kind === 'words' ? 'bubble' : 'card'
	);

	function onaction() {
		if (step.kind === 'files' && start !== 'ready') onchoose();
		else step = stepAfter(step, points.length, isStill()) ?? step;
	}
</script>

<div class="stage" {hidden}>
	<div class="garage"><GarageFilm cue={cueOf(step)} paused={hidden} {onparked} /></div>
	{#if step.kind !== 'film'}
		<!-- As it goes, the card says what it said. -->
		<div class="beside" in:travels={'up'} out:travels={'down'}>
			<ClassCard
				bind:button
				{action}
				{onaction}
				about={step.kind === 'files' ? files : step}
				{move}
				{look}
			>
				{#if step.kind === 'files'}
					<StartText {files} {held} />
				{:else if step.kind === 'words'}
					<WordsText word={step.word} />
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
	{/if}
</div>

<style>
	/* What is projected: white in both themes, its card sized after it (class-card.svelte). */
	.stage {
		position: relative;
		container-type: size;
		display: grid;
		place-items: end;
		/* Never scrolled, by the focus of a button that comes up from under it. */
		overflow: clip;
		background: var(--stage);
	}

	.stage[hidden] {
		display: none;
	}

	.garage {
		position: absolute;
		inset: 0;
	}

	/* The garage leaves this place to the card (BESIDE_CARD in garage/film.ts). */
	.beside {
		position: relative;
		margin-right: 3cqw;
	}
</style>
