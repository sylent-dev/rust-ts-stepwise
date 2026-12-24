<!-- A panel in the middle of the screen, over a veil that covers it (see Settings in specs.md):
     its title, × in its corner, then what it holds. Escape, × or a click on the veil closes it; a
     confirmation has no ×, its **Cancel** does it (confirmation.svelte). The veil keeps the keys
     in the panel, and gives the focus back once it closes (veil.svelte). It is there at once,
     without a motion, but for one that `rises` (see Motion in docs/design-system.md). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n.ts';
	import IconButton from './icon-button.svelte';
	import Veil from './veil.svelte';

	interface Props {
		title: string;
		/** Whether it shows. The panel closes itself, and says so here. */
		open: boolean;
		/** Its width, in pixels: the one of its drawing in the mock-up. */
		width: number;
		/** Whether × closes it, in its corner: not on a confirmation, which has **Cancel**. */
		cross?: boolean;
		/** The element that says what the panel is about, under its title, for a screen reader. */
		describedby?: string;
		/**
		 * Whether it interrupts to ask before an action, as a confirmation: a screen reader
		 * announces it as an alert, and reads what describes it.
		 */
		alert?: boolean;
		/**
		 * Whether it rises a little as it fades in with its veil, as the success panel rises: only
		 * for a panel opened once in a while, never in the middle of the work.
		 */
		rises?: boolean;
		children: Snippet;
	}

	let {
		title,
		open = $bindable(),
		width,
		cross = true,
		describedby,
		alert = false,
		rises = false,
		children
	}: Props = $props();

	const id = $props.id();
</script>

<!-- The browser gives the focus to what asks for it (`autofocus`), or else to the first thing that
     takes the keys, the cross of the settings. -->
<Veil bind:open labelledby="{id}-title" {describedby} {alert} fades={rises}>
	<div class="panel" class:rises style:width="{width}px">
		<h2 id="{id}-title">{title}</h2>
		{#if cross}
			<div class="close">
				<IconButton
					icon="close"
					label={t('panel-close')}
					zone="pop"
					onclick={() => (open = false)}
				/>
			</div>
		{/if}
		{@render children()}
	</div>
</Veil>

<style>
	/* The sides of a panel; what it holds gives the room under it. */
	.panel {
		position: relative;
		box-sizing: border-box;
		padding: var(--space-16) var(--space-24) 0;
		border: var(--pop-border);
		background: var(--pop);
		box-shadow: var(--pop-shadow);
	}

	/* A title on two lines, as a long question, has two lines of about the same length. */
	h2 {
		margin: 0;
		font: var(--weight-strong) var(--size-title) / var(--line-title) var(--font-text);
		text-wrap: balance;
	}

	/* From 10 pixels below, as the success panel; the veil fades it in. */
	.rises {
		animation: rise var(--duration-appear) var(--ease-appear);
	}

	@keyframes rise {
		from {
			transform: translateY(10px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rises {
			animation: none;
		}
	}

	/* The cross stands at the same distance from the top and the right borders. */
	.close {
		position: absolute;
		top: var(--space-6);
		right: var(--space-6);
	}
</style>
