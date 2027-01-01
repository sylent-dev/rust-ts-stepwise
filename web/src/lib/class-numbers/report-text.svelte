<!-- The report that ends the inspection: the points of the class at once, a line for each, what was
     counted and its number, or the part of the robot and the name that it is about. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { type ClassPoint, isNamed } from './class-points.ts';
	import { answerText, numberText, partMessage } from './texts.ts';

	interface Props {
		points: readonly ClassPoint[];
	}

	let { points }: Props = $props();

	const title = t('class-report');
</script>

<div class="report">
	<h1 style:--chars={title.length} data-line>{title}</h1>
	<dl>
		{#each points as point (point.name)}
			{@const answer = answerText(point)}
			<div data-line>
				{#if isNamed(point)}
					{@const part = t(partMessage(point.name))}
					<dt>{part}</dt>
					<dd class="name" style:--part-chars={part.length} style:--chars={answer.length}>
						{answer}
					</dd>
				{:else}
					<dt>{answer}</dt>
					<dd>{numberText(point.value)}</dd>
				{/if}
			</div>
		{/each}
	</dl>
</div>

<style>
	.report {
		--aside: 2.4cqw;
		--room: calc(var(--card-width) - 2 * var(--aside));
		/* The size of the words, which a window less wide makes smaller, to leave room for the names. */
		--word-size: min(3.3cqh, 1.8cqw);
		padding: 0 var(--aside) 2.6cqh;
	}

	h1 {
		margin: 3cqh 0 0;
		font: var(--weight-projected) min(4.6cqh, calc(var(--room) / (var(--chars) * 0.55))) / 1.1
			var(--font-projected);
		text-align: center;
	}

	dl {
		margin: 2.2cqh 0 0;
	}

	dl > div {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		height: 6.5cqh;
		border-top: max(1px, 0.2cqh) solid var(--stage-line);
		line-height: 6.4cqh;
		white-space: nowrap;
	}

	/* A message of what is counted starts with a small letter, as it follows its number on a card. */
	dt {
		/* Between the two weights of the projected cards, as the mock-up draws it. */
		font-family: var(--font-projected);
		font-size: var(--word-size);
		font-weight: 700;
	}

	dt::first-letter {
		text-transform: uppercase;
	}

	dd {
		margin: 0;
		font: var(--weight-strong) 4.6cqh/1 var(--font-name);
	}

	/* The name of a level stays on the line of its words, whatever its length and the shape of the
	   window: it has what they leave, a letter taking about half of its size. */
	.name {
		--left: calc(var(--room) - 2cqw - var(--part-chars) * 0.53 * var(--word-size));
		font: var(--weight-projected) min(3.6cqh, calc(var(--left) / (var(--chars) * 0.6))) / 1
			var(--font-projected);
	}
</style>
