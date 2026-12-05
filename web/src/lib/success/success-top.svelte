<!-- The top of the success panel (see Level screen in specs.md): as the panel appears, in about two
     seconds and blocking nothing, the robot crosses it from right to left, its eyes lit, painting
     an amber stroke behind it, and leaves; the title appears on the stroke; the robot comes back
     from above, lands against the right end of the stroke and turns into the head of the logo. A
     learner who asked for less motion sees the end at once. The reference is the section *Success
     panel* of docs/mockups/interface.html. -->
<script lang="ts">
	import { worldElements } from '#lib/elements.ts';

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
		<!-- The robot that becomes the logo: the shapes of robot.svg and eyes-lit.svg, and
		     those of logo.svg, in the same grid of 64 units, in the colors of these drawings.
		     The attributes are the logo, so that it stays when nothing moves; the animations
		     below start from the robot. Its tracks end hidden under the head. -->
		<svg class="head" viewBox="0 0 64 64" aria-hidden="true">
			<rect x="11" y="15" width="8" height="34" rx="3" fill="#222935" />
			<rect x="45" y="15" width="8" height="34" rx="3" fill="#222935" />
			<rect
				class="head-body"
				x="6"
				y="11"
				width="52"
				height="44"
				rx="14"
				fill="#fff"
				stroke="#222935"
				stroke-width="3"
			/>
			<rect class="head-bay" x="21" y="32" width="22" height="15" rx="3.5" fill="#d5dbe3" />
			<rect class="head-visor" x="13" y="20" width="38" height="17" rx="8.5" fill="#222935" />
			<circle class="head-dot" cx="26.5" cy="23.5" r="3.4" fill="#ffd23f" />
			<circle class="head-dot" cx="37.5" cy="23.5" r="3.4" fill="#ffd23f" />
			<path
				class="head-line"
				pathLength="1"
				d="M19.5 30.5 Q24 24 28.5 30.5"
				fill="none"
				stroke="#3fc3ff"
				stroke-width="3.2"
				stroke-linecap="round"
			/>
			<path
				class="head-line"
				pathLength="1"
				d="M35.5 30.5 Q40 24 44.5 30.5"
				fill="none"
				stroke="#3fc3ff"
				stroke-width="3.2"
				stroke-linecap="round"
			/>
			<path
				class="head-line"
				pathLength="1"
				d="M23 43 Q32 50 41 43"
				fill="none"
				stroke="#222935"
				stroke-width="3"
				stroke-linecap="round"
			/>
		</svg>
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
	   round eyes fade, and the happy eyes and the smile are drawn. */
	.head-body {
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

	.head-visor {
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

	.head-bay,
	.head-dot {
		opacity: 0;
		animation: gone var(--face-gone) var(--face-delay) var(--ease-appear) both;
	}

	@keyframes gone {
		from {
			opacity: 1;
		}
	}

	.head-line {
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
	   ends. */
	@media (prefers-reduced-motion: reduce) {
		.stroke,
		.crossing,
		h2,
		.head,
		.head * {
			animation: none;
		}
	}
</style>
