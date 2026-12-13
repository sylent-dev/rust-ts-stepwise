<!-- The shortcuts of a screen (see Level screen in specs.md): the one listener that hears them,
     on the whole window, so that a shortcut is the same wherever the keyboard is on the screen,
     in the code or not. A key that something took before it reaches the window is left to it, and
     so is the key of a command that edits the code, pressed in another text field, which edits
     that field: Ctrl+Z in the search of the manual. The screen hears nothing while it doesn't
     show, under a message in its place, nor under a panel, which keeps the keys. -->
<script lang="ts">
	import { currentPlatform } from '#lib/platform.ts';
	import { commandFor, runsOn, type ScreenCommand } from './commands.ts';
	import { screenInReach } from './current-screen.svelte.ts';

	let { commands }: { commands: readonly ScreenCommand[] } = $props();

	const platform = currentPlatform();

	/** Whether `target` is a text field, not the code, which CodeMirror writes in no field. */
	function isTextField(target: EventTarget | null): boolean {
		return target instanceof HTMLTextAreaElement || target instanceof HTMLInputElement;
	}

	function onkeydown(event: KeyboardEvent) {
		// A key that writes an accent in two presses is still being typed.
		if (event.defaultPrevented || event.isComposing) return;
		const command = commandFor(event, commands, platform);
		if (!command || !screenInReach()) return;
		if (command.editsText && isTextField(event.target)) return;
		// The shortcut of a command that doesn't run at this press, greyed or held down, stays
		// ours: the browser does nothing else with it.
		event.preventDefault();
		if (runsOn(event, command)) command.run();
	}
</script>

<svelte:window {onkeydown} />
