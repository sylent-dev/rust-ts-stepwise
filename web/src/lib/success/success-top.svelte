<!-- The top of the success panel (see Level screen in specs.md): as the panel appears, in about two
     seconds and blocking nothing, the robot crosses it from right to left, its eyes lit, painting
     an amber stroke behind it, and leaves; the title appears on the stroke; the robot comes back
     from above, lands against the right end of the stroke and turns into the head of the logo. A
     learner who asked for less motion sees the end at once. The reference is the section *Success
     panel* of docs/mockups/interface.html. -->
<script lang="ts">
	import { robotToLogoLitDrawing, worldElements } from '#lib/elements.ts';

	interface Props {
		/** The title of the panel. */
		title: string;
		/** The identifier of the title, which names the panel for a screen reader. */
		titleId: string;
	}

	let { title, titleId }: Props = $props();
</script>

<div class="top">
	<div class="stroke"></div>
	<div class="heading">
		<h2 id={titleId}>{title}</h2>
		<!-- The robot that becomes the logo, its eyes lit: drawn as it ends, the logo, so that it
		     stays when nothing moves; the animations below start from the robot. Its tracks end
		     hidden under the head. -->
		<!-- eslint-disable-next-line svelte/no-at-html-tags -- a drawing of the application, never a text that comes from outside -->
		<div class="head" aria-hidden="true">{@html robotToLogoLitDrawing}</div>
	</div>
	<!-- After the title, so that the robot leaves in front of the title that appears behind it. -->
	<div class="crossing">
		<img src={worldElements.robot} alt="" />
		<img src={worldElements.eyesLit} alt="" />
	</div>
</div>

<style>
	/* The top of the panel, in three acts. Without animation, only the end shows: the stroke,
	   the title, the logo. The scene keeps a timing of its own, which no token holds (see Motion
	   in docs/design-system.md): the stroke painted in one second, its title once the robot has
	   passed, the head that drops in 550 milliseconds on a curve of its own, then its face. */
	.top {
		--paint: 1s;
		--paint-delay: 0.1s;
		--title-delay: 0.75s;
		--drop: 0.55s;
		--drop-delay: 1.15s;
		--drop-ease: cubic-bezier(0.3, 0.7, 0.4, 1);
		--face: 0.5s;
		--face-delay: 1.65s;
		--face-gone: 0.3s;
		--smile: 0.35s;
		--smile-delay: 1.9s;

		position: relative;
		height: 76px;
	}

	/* 1. The robot enters by the right and leaves by the left, the stroke behind it, rounded as
	   the brush by half its height. Both have the same timing, and the left end of the stroke is
	   always under the center of the robot. */
	.stroke {
		position: absolute;
		top: 0;
		right: 0;
		width: calc(100% + 40px);
		height: 76px;
		border-radius: 38px 0 0 38px;
		background: var(--accent);
		animation: paint var(--paint) var(--paint-delay) var(--ease-stroke) both;
	}

	@keyframes paint {
		from {
			width: 0;
		}
	}

	.crossing {
		position: absolute;
		top: 6px;
		left: -72px;
		width: 64px;
		height: 64px;
		transform: rotate(-90deg);
		animation: cross var(--paint) var(--paint-delay) var(--ease-stroke) both;
	}

	@keyframes cross {
		from {
			left: calc(100% - 32px);
		}
	}

	.crossing img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}

	/* The title is aligned on the text of the panel, and appears once the robot has passed; the
	   head lands against the right end, at the same place whatever the length of the title. */
	.heading {
		position: absolute;
		inset: 0 var(--space-24);
		display: flex;
		align-items: center;
		justify-content: space-between;
		color: var(--on-accent);
	}

	h2 {
		margin: 0;
		font: var(--weight-strong) var(--size-display) / 1 var(--font-name);
		white-space: nowrap;
		animation: fade var(--duration-appear) var(--title-delay) var(--ease-appear) both;
	}

	@keyframes fade {
		from {
			opacity: 0;
		}
	}

	/* 2. It comes back from above, seen from the top as on the map, and lands with a small
	   squash. */
	.head {
		flex: none;
		width: 64px;
		height: 64px;
		transform-origin: 50% 100%;
		animation: drop var(--drop) var(--drop-delay) var(--drop-ease) both;
	}

	.head :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	@keyframes drop {
		0% {
			transform: translateY(-96px);
		}

		72% {
			transform: translateY(3px) scaleY(0.93);
		}

		100% {
			transform: none;
		}
	}

	/* 3. It becomes the logo: the body grows into the head, the visor widens, the bay and the
	   round eyes fade, and the happy eyes and the smile are drawn. The bay and the round eyes are
	   drawn hidden, as they end. */
	.head :global(.body) {
		animation: body var(--face) var(--face-delay) var(--ease-move) both;
	}

	@keyframes body {
		from {
			x: 16px;
			y: 14px;
			width: 32px;
			height: 36px;
			rx: 9px;
			stroke-width: 1.5px;
		}
	}

	.head :global(.visor) {
		animation: visor var(--face) var(--face-delay) var(--ease-move) both;
	}

	@keyframes visor {
		from {
			x: 20px;
			y: 18px;
			width: 24px;
			height: 11px;
			rx: 5.5px;
		}
	}

	.head :global(:is(.bay, .eye)) {
		animation: gone var(--face-gone) var(--face-delay) var(--ease-appear) both;
	}

	@keyframes gone {
		from {
			opacity: 1;
		}
	}

	.head :global(.line) {
		stroke-dasharray: 1;
		animation: draw var(--smile) var(--smile-delay) var(--ease-appear) both;
	}

	@keyframes draw {
		from {
			stroke-dashoffset: 1;
			opacity: 0;
		}

		15% {
			opacity: 1;
		}
	}

	/* Nothing moves for a learner who asked for less motion: the top is there at once, as it
	   ends. The shapes of the head are named as their animations name them, so that this rule,
	   which comes after them, weighs as much and wins. */
	@media (prefers-reduced-motion: reduce) {
		.stroke,
		.crossing,
		h2,
		.head,
		.head :global(:is(.body, .visor, .bay, .eye, .line)) {
			animation: none;
		}
	}
</style>
