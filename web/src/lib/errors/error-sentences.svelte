<!-- What an error says, as a console lists it (see An error in docs/design-system.md): its family,
     then a space, then what happened in this program in extra-bold, and the rule under it. Shared
     by the console of a level (console/console-panel.svelte) and the one of an example of the
     manual (manual/example-console.svelte), each of which places it beside the line of the error,
     in the font of the code. The bubble of the editor writes the same for CodeMirror, out of
     Svelte (editor/checks.ts). -->
<script lang="ts">
	import type { ErrorText } from './error-text.ts';

	interface Props {
		text: ErrorText;
	}

	let { text }: Props = $props();
</script>

<span>
	{#if text.family}
		<span class="error-family">{text.family}:</span>
	{/if}
	<strong>{text.title}</strong><br />{text.rule}
</span>

<style>
	strong {
		font-weight: var(--weight-code-strong);
	}
</style>
