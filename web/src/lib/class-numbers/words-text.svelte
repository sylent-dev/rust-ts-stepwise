<!-- What the robot says at the end of the inspection, in its bubble: the last words of the session. -->
<script lang="ts">
	import { t } from '#lib/i18n.ts';
	import { LAST_WORD, type Word } from './inspection.ts';
	import { speechMessage } from './texts.ts';

	interface Props {
		word: Word;
	}

	let { word }: Props = $props();
</script>

{#key word}<p class:last={word === LAST_WORD} data-line>{t(speechMessage(word))}</p>{/key}

<style>
	/* As large as the owner tuned it, as long as its longest word holds in the width of the card,
	   whatever the shape of the window. */
	p {
		margin: 0;
		padding: 4.6cqh 1.8cqw 5cqh;
		font: var(--weight-projected) min(6.8cqh, 3.7cqw) / 1.18 var(--font-projected);
		text-align: center;
		text-wrap: balance;
	}

	/* The last one is larger. */
	.last {
		font-size: min(8.6cqh, 5.2cqw);
	}
</style>
