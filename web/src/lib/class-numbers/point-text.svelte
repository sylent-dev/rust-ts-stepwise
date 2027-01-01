<!-- What the card says of a point of the inspection: the part of the robot, the clue, and the number
     of the class, which counts up as it comes; then, once inspected, what was counted, or the name
     that the number is about. The class guesses in between. -->
<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { Tween } from 'svelte/motion';
	import { t } from '#lib/i18n.ts';
	import { COUNTING_TIME, isStill } from './card-motion.ts';
	import type { ClassPoint } from './class-points.ts';
	import { answerText, numberText, partMessage } from './texts.ts';

	interface Props {
		/** The point, the same as long as this block shows. */
		point: ClassPoint;
		/** Its place among the points, from 0. */
		place: number;
		/** How many points the inspection has. */
		points: number;
		/** Whether the card says what its number counts. */
		inspected: boolean;
	}

	let { point, place, points, inspected }: Props = $props();

	const part = $derived(t(partMessage(point.name)));
	const number = $derived(numberText(point.value));
	const answer = $derived(answerText(point));

	// svelte-ignore state_referenced_locally (the block is made again for another point)
	const counted = new Tween(isStill() ? point.value : 0, {
		duration: COUNTING_TIME,
		easing: cubicOut
	});
	$effect(() => {
		void counted.set(point.value);
	});
	// The answer never waits for the number, which is then there whole.
	const counting = $derived(!inspected && counted.current !== point.value);
</script>

<div class="point">
	<span class="said">{t('class-point', { point: place + 1, points })}</span>
	<h1 style:--chars={part.length} data-line>{part}</h1>
	<!-- The number is there at once, for a screen reader and for its width: what counts up is drawn
	     over it, and doesn’t shake where it is centered. -->
	<p class="number" class:counting style:--chars={number.length} data-line>
		{number}{#if counting}<span aria-hidden="true">{numberText(Math.round(counted.current))}</span
			>{/if}
	</p>
	{#if inspected}<p class="answer" style:--chars={answer.length} data-line>{answer}</p>{/if}
</div>

<style>
	.point {
		--aside: 2.4cqw;
		/* What the texts have of the width of the card (class-card.svelte). */
		--room: calc(var(--card-width) - 2 * var(--aside));
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 var(--aside) 6cqh;
		text-align: center;
		white-space: nowrap;
	}

	h1,
	p {
		margin: 0;
	}

	/* Each text is as large as the owner tuned it, as long as it holds in the width of the card,
	   whatever the shape of the window: a figure takes about 0.57 times its size, a letter 0.55. */
	h1 {
		margin-top: 6.5cqh;
		font: var(--weight-projected) min(4.6cqh, calc(var(--room) / (var(--chars) * 0.55))) / 1.1
			var(--font-projected);
	}

	.number {
		position: relative;
		margin-top: 4cqh;
		font: var(--weight-strong) min(20.4cqh, calc(var(--room) / (var(--chars) * 0.57))) / 1
			var(--font-name);
	}

	.counting {
		color: transparent;
	}

	.counting span {
		position: absolute;
		left: 0;
		color: var(--world-ink);
	}

	.answer {
		margin-top: -0.5cqh;
		font: var(--weight-projected) min(4.6cqh, calc(var(--room) / (var(--chars) * 0.55))) / 1.15
			var(--font-projected);
	}
</style>
