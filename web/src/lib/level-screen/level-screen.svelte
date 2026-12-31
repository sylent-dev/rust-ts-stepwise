<!-- The level screen, and the sandbox, the level screen without goal (see Level screen in
     specs.md): under its header, the code on the left on the whole height, the map on top on the
     right, the console and the variables under it. The blocks meet without any line, each zone in
     its own tone. A route gives it what it plays on, and it wires the rest:
     the same for a level and for the sandbox. The code of each level is saved as the learner
     changes it, with its breakpoints, and comes back with the level, until **Restore starting
     code** puts the level back in its first state (see Code editor in specs.md), or **Clear all
     progress** every level, here or in another tab (see Settings in specs.md). **Run** plays that
     code on the map shown, at the speed of the settings, which **Run › Speed** chooses (see Running
     a program in specs.md), and pauses it on its breakpoints; the editor lights the line of its
     next step, and marks the line where an error stopped it, and its three controls stand in the
     corner of the code. The status bar, under the code, says where the program stands, in the color
     of its state. The console shows the log of the last **Run**: what the program printed and the
     error that stopped it, or the errors that kept it from starting, a click on one putting the
     cursor at its place. The variables panel shows the calls of the program and their variables;
     its tab opens by itself at a pause (see Variables panel in specs.md). **Help › Keyboard
     shortcuts** lists the shortcuts of the screen in a
     panel. A run plays its sounds while the setting **Sounds** is on (see Sounds in specs.md).
     A level of more than one map shows a tab per map above it; showing another map ends the
     program as **Reset** does, the console kept. Once a program of a level has ended, the console
     says how its goals went, and a map passed is kept in the progress, its tab teal while the code
     is the one that passed it (see Variants in specs.md). The header of a level names its chapter
     and its number, draws the bar of the progress, and its menu **Level** leads to the levels
     beside it while they are open. The bubble of the goal of a level opens by itself the first
     time the learner opens the level; its place and its number in the header open it, and
     **Level › Goal**; a program that starts, or the command menu, closes it, so that it hides
     neither the robot nor the menu. Each program that **Run** starts is a try, kept in the
     progress: at the end of the third that fails, the robot offers the hint of the level, once,
     which then waits in the bubble of the goal under **Show hint** (see Goal in specs.md). Once a
     program makes the level done, the success panel shows, when the robot has hopped; once every
     level is done, it leads to the panel of the robot driving licence. The button
     **Legend**, above the map, and **Help › Legend of the map** open the legend of the map shown,
     which takes the place of the bubble of the goal and of the command menu, and the other way
     round; a program that starts closes it. Its button carries a dot until the legend of a level
     that brings new elements has been seen, which the progress keeps (see Map in specs.md). F1,
     and **Help › Manual beside the code**, open the drawer of the manual over the map and the
     panels, at the word of the language at the cursor of the code, or at the entry chosen in the
     command menu, or on its search, and close it once it is open; Ctrl+click on a word opens it
     too, and puts the cursor at the declaration of a name of the program (see Code editor and
     Manual in specs.md; word-leads.ts); a program that starts closes the drawer, so that the map
     shows. The rules between what opens beside the work are those of `Bubbles`
     (bubbles.svelte.ts). -->
<script lang="ts">
	import { untrack } from 'svelte';
	import { on } from 'svelte/events';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { differsFromStart, type LevelCode } from '#lib/code/code.ts';
	import { CommandMenu } from '#lib/command-menu/command-menu.svelte.ts';
	import { ConsoleLog } from '#lib/console/console-log.svelte.ts';
	import { keepCode, openingCode, restoreCode } from '#lib/code/current-code.ts';
	import type { Outcome } from '#lib/core/core.ts';
	import { kept } from '#lib/core/core-ready.svelte.ts';
	import CodeEditor from '#lib/editor/code-editor.svelte';
	import { codeLinks } from '#lib/editor/code-links.ts';
	import type { CodeChange, Editing } from '#lib/editor/edits.ts';
	import GoalBubble from '#lib/goal/goal-bubble.svelte';
	import HintOffer from '#lib/goal/hint-offer.svelte';
	import { t } from '#lib/i18n.ts';
	import { noteInJournal } from '#lib/journal/current-journal.svelte.ts';
	import LicencePanel from '#lib/licence/licence-panel.svelte';
	import { closesDrawer, type DrawerView, lookedUp } from '#lib/manual/drawer-view.ts';
	import { loadManual, type Section } from '#lib/manual/manual.ts';
	import ManualDrawer from '#lib/manual/manual-drawer.svelte';
	import {
		MANUAL_TAB,
		type ManualPlace,
		opensLink,
		placeOfAddress,
		writtenPlace
	} from '#lib/manual/manual-link.ts';
	import { wordPlace } from '#lib/manual/word-places.ts';
	import { PASSED_TIME } from '#lib/map/actions.ts';
	import { loadFailed } from '#lib/page/startup.svelte.ts';
	import { currentPlatform } from '#lib/platform.ts';
	import {
		keepGoalSeen,
		keepHintOffered,
		keepHintShown,
		keepLegendSeen,
		keepPass,
		keepTry,
		levelProgress,
		onCleared
	} from '#lib/progress/current-progress.svelte.ts';
	import {
		hintEarned,
		mapsPassedWith,
		mapToTry,
		offersHint,
		type LevelsDone
	} from '#lib/progress/progress.ts';
	import { chooseSpeed, settings } from '#lib/settings/current-settings.svelte.ts';
	import SettingsButton from '#lib/settings/settings-button.svelte';
	import { soundsWhileOn } from '#lib/settings/sounds-while-on.ts';
	import AboutPanel from '#lib/shell/about-panel.svelte';
	import Confirmation from '#lib/shell/confirmation.svelte';
	import { currentScreen, panelShown } from '#lib/shell/current-screen.svelte.ts';
	import Header from '#lib/shell/header.svelte';
	import MenuBar from '#lib/shell/menu-bar.svelte';
	import Place from '#lib/shell/place.svelte';
	import ScreenShortcuts from '#lib/shell/screen-shortcuts.svelte';
	import ShortcutsPanel from '#lib/shell/shortcuts-panel.svelte';
	import { rowKeys } from '#lib/shell/shortcuts.ts';
	import SuccessPanel from '#lib/success/success-panel.svelte';
	import { leadsToLicence, successOf, type Success } from '#lib/success/success.ts';
	import { Bubbles } from './bubbles.svelte.ts';
	import { editorNotes } from './editor-notes.ts';
	import { levelCommands, type Side } from './level-commands.ts';
	import { levelMenus, type LevelScreenKind } from './level-menus.ts';
	import { goalNotes, passedNote } from './level-notes.ts';
	import { levelShortcuts } from './level-shortcuts.ts';
	import { LockFlash } from './lock-flash.svelte.ts';
	import MapBlock from './map-block.svelte';
	import MapRow from './map-row.svelte';
	import { newCommandRows } from './new-commands.ts';
	import { PanelTabs } from './panel-tabs.svelte.ts';
	import Panels from './panels.svelte';
	import type { Playground } from './playground.ts';
	import { programHappening } from './program-happening.ts';
	import { Program } from './program.ts';
	import RunControls from './run-controls.svelte';
	import type { SpeedSetting } from './speeds.ts';
	import { statusState } from './status.ts';
	import StatusBar from './status-bar.svelte';
	import { type LeadingWord, wordLeadAt } from './word-leads.ts';

	/** A level has a number, the sandbox none. */
	type Props = {
		/** Which screen it is: its menus. */
		screen: LevelScreenKind;
		/** The place of the screen, in its header: the title of the level, or the sandbox. */
		title: string;
		/** What the screen plays on; nothing until the core is ready. */
		playground?: Playground;
		/** Shows another map of the level, by its number, which its tab names. */
		onchoosemap?: (map: number) => void;
	} & (
		| {
				screen: 'level';
				/** The number of the level, before its title where a sentence names it. */
				number: number;
				/** The title of its chapter, above its own in the header. */
				chapter: string;
				/** Its goal, a marked text, which its bubble says. */
				goal: string;
				/** Its hint, a marked text, which the learner earns by trying; none for some levels. */
				hint: string | undefined;
				/** The levels done, and how many there are: the bar of the progress. */
				progress: LevelsDone;
				/** The numbers of the levels before and after it, while they are open. */
				beside: Partial<Record<Side, number>>;
				/**
				 * The level after it, as a sentence names it (`19. Two squares`), while it is open:
				 * **Next level** of the success panel leads there.
				 */
				next: string | undefined;
		  }
		| {
				screen: 'sandbox';
				number?: undefined;
				chapter?: undefined;
				goal?: undefined;
				hint?: undefined;
				progress?: undefined;
				beside?: undefined;
				next?: undefined;
		  }
	);

	let {
		screen,
		title,
		playground,
		onchoosemap,
		number,
		chapter,
		goal,
		hint,
		progress,
		beside,
		next
	}: Props = $props();

	/** The stable name of the level shown, or of the sandbox; nothing until the core is ready. */
	const shownName = $derived(playground?.name);

	/**
	 * The console of the level shown, which the programs of its maps write: showing another map
	 * keeps what it says, and another level starts it anew.
	 */
	const log = $derived(shownName === undefined ? undefined : new ConsoleLog());

	/** The editor shown; nothing until the core is ready. */
	let editing = $state.raw<Editing>();

	/** Which of the console and the variables the panels under the map show, below 1,600 pixels. */
	const tabs = new PanelTabs();

	/** The command menu, in the editor of the level shown. */
	const commandMenu = new CommandMenu();

	/**
	 * What opens beside the work without blocking it: the bubble of the goal, the offer of the
	 * hint, the legend of the map and the command menu, with the rules between them.
	 */
	const bubbles = new Bubbles(commandMenu);

	/** Whether the bubble of the goal takes the keyboard as it shows: the keys opened it. */
	let goalKeys = $state(false);

	/**
	 * The lines of the breakpoints of the code shown, which the program reads at each of its
	 * frames: a breakpoint set while it runs pauses it at once.
	 */
	const breakpointLines = $derived(new Set(editing?.breakpoints));

	/**
	 * The sounds of the programs of the screen, on a channel of their own: an example played in
	 * the drawer of the manual stops its own sounds alone, and the other way round.
	 */
	const programSounds = soundsWhileOn();

	/**
	 * The program of the screen: the code of the editor, played on the map shown. A program of
	 * its own for each map, made with it, so that the map never draws the program of another
	 * one, and freed with its run once another one has taken its place or the screen closes; at
	 * rest until **Run** or **Step**. It reads the speed of the settings at each of its frames,
	 * so a speed chosen while it runs is followed at once. An error of the bridge while it runs
	 * is one that the application didn't foresee: the page says it, in place of the screen (see
	 * Error handling in specs.md).
	 */
	const program = kept(() => {
		const ground = playground;
		// Made out of the reach of the signals: only another map makes another program.
		return (
			ground &&
			untrack(
				() =>
					new Program(ground, () => editing?.text, {
						log,
						rate: () => settings.speed,
						breakpoints: () => breakpointLines,
						onStart: () => {
							editing?.settleBreakpoints();
							tabs.started();
							bubbles.programStarted();
						},
						onTry: () => {
							if (screen === 'level') keepTry(ground.name);
						},
						onTryEnded: (passed) => {
							if (!passed) tryFailed(ground.name);
						},
						onEnded: (ended) => {
							noteInJournal(programHappening(ground, ended));
						},
						onListed: () => {
							tabs.listed();
						},
						onStopped: (outcome, code) => {
							ended(ground, outcome, code);
						},
						onBroken: loadFailed,
						sounds: programSounds
					})
			)
		);
	});

	/**
	 * Whether the last map passed has done the level, every map passed with its code: decided as
	 * the program ends, as the console says it, so that the status bar says the same. The bar reads
	 * it only for a map passed, which comes with it.
	 */
	let levelDone = $state(false);

	/**
	 * A program of a map of a level has ended, without error: the console says how its goals
	 * went, and a map passed is kept in the progress. The sandbox has no goal.
	 */
	function ended(ground: Playground, outcome: Outcome, code: string) {
		const { name, mapNumber, mapCount } = ground;
		if (mapNumber === undefined || mapCount === undefined) return;
		switch (outcome.type) {
			case 'goals-not-met':
				log?.note(goalNotes(outcome.goals));
				break;
			case 'passed': {
				const before = progress;
				const wasDone = levelProgress(name).done;
				const kept = keepPass(name, mapNumber, code, mapCount);
				if (kept.done && !wasDone) noteInJournal({ type: 'level-done', level: name });
				const passed = mapsPassedWith(kept, code);
				levelDone = mapToTry(passed, mapCount) === undefined;
				log?.note([passedNote(mapNumber, mapCount, passed)]);
				if (levelDone) awaitSuccess(mapCount, code, before);
				break;
			}
			case 'ended':
			case 'failed':
				break;
		}
	}

	/** What the success panel says, once it has shown; nothing before. */
	let success = $state.raw<Success>();

	/** Whether the success panel shows. */
	let successOpen = $state(false);

	/** Whether the panel of the licence shows, which the success panel opens. */
	let licenceOpen = $state(false);

	/** The success panel that waits for the hop of the robot; nothing while none waits. */
	let successWait: ReturnType<typeof setTimeout> | undefined;

	/**
	 * The program that has made the level done shows the success panel once the robot has hopped,
	 * at every speed (see Level screen in specs.md). The learner may take the hand back meanwhile:
	 * **Reset**, another map, **Run** or **Step**, a change of the code, or a panel still open
	 * over the screen (the settings, a confirmation), and the panel doesn't come, the level
	 * staying done: over a confirmation, **Next level** would leave it open on the next level.
	 * `maps` is how many maps the level has, `code` the code that made it done, and `before` the levels
	 * done before it: the panel leads to the licence once this one completes them.
	 */
	function awaitSuccess(maps: number, code: string, before: LevelsDone | undefined) {
		clearTimeout(successWait);
		const done = program.current;
		successWait = setTimeout(() => {
			successWait = undefined;
			const current = program.current;
			if (number === undefined || current !== done || current?.status !== 'ended') return;
			if (editing?.text !== code || panelShown()) return;
			const licence = before && progress ? leadsToLicence(before, progress, number) : false;
			success = successOf({ number, title, maps, next, licence }, code, current.played.steps);
			// The panel gives the keyboard back to what held it as it opened: the code.
			editing.focus();
			successOpen = true;
		}, PASSED_TIME);
	}

	// A success panel still waiting is forgotten with the screen.
	$effect(() => () => {
		clearTimeout(successWait);
	});

	/**
	 * A try of the level `name` has failed, an error, a goal not met or a code refused: from the
	 * third, the robot offers the hint, once, and the offer is kept as made as soon as it shows. It
	 * takes the place of the bubble of the goal, and of the command menu, which it would cover.
	 */
	function tryFailed(name: string) {
		if (hint === undefined || !offersHint(levelProgress(name))) return;
		keepHintOffered(name);
		bubbles.offerHint();
	}

	/**
	 * The hint in the bubble of the goal, once the learner has earned it, and whether they have
	 * asked for it; nothing before, nor for a level without hint.
	 */
	const goalHint = $derived.by(() => {
		if (hint === undefined || shownName === undefined) return undefined;
		const level = levelProgress(shownName);
		if (level.hintShown) return { text: hint, shown: true };
		return hintEarned(level) ? { text: hint, shown: false } : undefined;
	});

	/** Keeps that the learner has asked for the hint of the level shown: it stays shown. */
	function askHint() {
		if (shownName === undefined) return;
		keepHintShown(shownName);
		noteInJournal({ type: 'hint-shown', level: shownName });
	}

	/**
	 * The learner accepts the offer of the hint: the bubble of the goal opens with the hint shown,
	 * and takes the keyboard when the keys accepted it.
	 */
	function acceptHint(byKeys: boolean) {
		askHint();
		bubbles.openGoal();
		goalKeys = byKeys;
	}

	/** The maps that the code as it is now has passed, whose tabs are teal. */
	const passedMaps = $derived(
		playground && editing
			? mapsPassedWith(levelProgress(playground.name), editing.text)
			: new Set<number>()
	);

	const id = $props.id();

	/** The id of the block of the map, which the tabs of the maps show. */
	const mapPanel = `${id}-map`;

	/** The id of the bubble of the goal, which its place and its number open. */
	const goalId = `${id}-goal`;

	/** The id of the legend of the map, which its button opens. */
	const legendId = `${id}-legend`;

	/** The tabs of the maps of a level of more than one map: how many, and the one shown. */
	const mapTabs = $derived(
		playground?.mapNumber !== undefined &&
			playground.mapCount !== undefined &&
			playground.mapCount > 1
			? { count: playground.mapCount, shown: playground.mapNumber }
			: undefined
	);

	/** The speed of the programs: a setting, which the menu **Run** reads and chooses. */
	const speed: SpeedSetting = {
		get current() {
			return settings.speed;
		},
		choose: chooseSpeed
	};

	// The tabs under the map follow the program: a pause shows the variables, an error the console.
	$effect(() => {
		const status = program.current?.status;
		if (status) untrack(() => tabs.follow(status));
	});

	// A run is paused while a message takes the place of the screen, and stays so once the screen
	// is back (see Error handling in specs.md).
	$effect(() => {
		if (!currentScreen.shows) program.current?.pause();
	});

	/**
	 * The line where an error stopped the program, once the robot has shown it; nothing until
	 * the next **Run** or **Reset**, nor for a program that ended without error.
	 */
	const failedLine = $derived.by(() => {
		const outcome = program.current?.played.outcome;
		return outcome?.type === 'failed' ? outcome.error.span.line : undefined;
	});

	/**
	 * Whether the learner is typing in the code: the controls grow pale, until the mouse moves,
	 * the keyboard reaches one of them, or the program starts, whose code no one types in. A
	 * mouse that stays still gives no movement: a browser may tell that it moved when the code
	 * scrolls under it, as it does while the learner types.
	 */
	let typing = $state(false);

	function onpointermove(event: PointerEvent) {
		if (event.movementX !== 0 || event.movementY !== 0) typing = false;
	}

	/**
	 * The flash of the status bar, when the learner tries to change the code while it is locked:
	 * it ends once the code is free again, so that its reason never shows over a code that can
	 * be changed.
	 */
	const lockFlash = new LockFlash();

	$effect(() => {
		if (program.current?.locked) typing = false;
		else lockFlash.end();
	});

	/** What the status bar says of the program of the map shown. */
	const status = $derived.by(() => {
		const current = program.current;
		return statusState(
			current && {
				status: current.status,
				line: current.played.line,
				atBreakpoint: current.played.atBreakpoint,
				outcome: current.played.outcome
			},
			playground?.mapNumber,
			levelDone
		);
	});

	/**
	 * The page closes, reloads or is left for another website: its program ends, as **Reset** does,
	 * so that the session journal writes it down before the page goes. A page that the browser brings
	 * back as it was (Back) then shows the map at its start.
	 */
	function leavePage() {
		program.current?.reset();
	}

	// Heard twice, the second time for nothing as a rule: on a slow computer, Firefox at times cuts
	// short, without an error, the code that a closing tab runs, and still calls what listens next
	// (14 closings out of 252, none out of 144 once heard twice, measured on 2026-12-31).
	$effect(() => {
		const stops = [true, false].map((capture) => on(window, 'pagehide', leavePage, { capture }));
		return () => {
			for (const stop of stops) stop();
		};
	});

	/** Whether the confirmation of **Restore starting code** shows. */
	let restoring = $state(false);

	/**
	 * Whether the panel of the keyboard shortcuts shows. A program keeps running under it, as
	 * under the settings: only the shortcuts of the screen go silent.
	 */
	let showingShortcuts = $state(false);

	/** Whether the panel **About Stepwise** shows. */
	let showingAbout = $state(false);

	/**
	 * What the drawer of the manual shows while it is open (`bubbles.drawer`): the place that F1
	 * looked up, or the one that a link of the drawer leads to. It stays once the drawer closes:
	 * F1 on no word opens it there again, on its search.
	 */
	let drawerView = $state.raw<DrawerView>();

	/** The manual, read the first time the drawer opens; nothing until then. */
	let manual = $state.raw<readonly Section[]>();

	/** The block of the drawer, which says whether the keyboard is in it as it closes. */
	let drawerZone = $state<HTMLElement>();

	/**
	 * Writes down in the session journal that the learner opens the manual, in the drawer or in its
	 * tab, at `place`, or on its search or at its start without one; or asks for another place from
	 * the level while it is open.
	 */
	function noteManual(where: 'drawer' | 'tab', place: ManualPlace | undefined) {
		if (shownName === undefined) return;
		noteInJournal({
			type: 'manual-opened',
			level: shownName,
			in: where,
			place: place && writtenPlace(place)
		});
	}

	/**
	 * A click, the middle button or Enter on a link of the screen that opens the manual in its tab,
	 * whichever block holds it: the menu **Help**, an error, the goal, the legend, the command menu.
	 * The tab may show the manual already, on another place of the same section, and tell nothing of
	 * it.
	 */
	function followManualLink({ target, button }: MouseEvent) {
		if (!opensLink(button)) return;
		const link =
			target instanceof Element
				? target.closest<HTMLAnchorElement>(`a[target="${MANUAL_TAB}"]`)
				: null;
		if (!link) return;
		noteManual('tab', placeOfAddress(link.href, new URL(resolve('manual'), location.href).href));
	}

	/**
	 * Opens the drawer of the manual on a view, or shows it there, for a word of the code or a key
	 * of the learner. A manual that can't be read is an error that the application didn't foresee:
	 * the page says it.
	 */
	function showDrawer(view: DrawerView) {
		// On its search, the place under it is the one read last, which the learner didn't ask.
		noteManual('drawer', view.keys === 'search' ? undefined : view.place);
		drawerView = view;
		// Read once: the same promise each time, until the manual is there.
		if (manual === undefined) void loadManual().then((read) => (manual = read), loadFailed);
		bubbles.openDrawer();
	}

	/**
	 * F1, or **Help › Manual beside the code**. While the command menu is open, the drawer opens at
	 * the entry of the word chosen in it, or on its search for a name of the program, which the
	 * manual doesn't know. Otherwise, at the word of the language at the cursor of the code
	 * (word-leads.ts), its text taking the keyboard; on anything else, a name of the program
	 * included, on its search, over the whole list of the sections, the place it showed last under
	 * it, if any. Once it is open, F1 closes it, but for a learner back in the code on another
	 * word (`closesDrawer`).
	 */
	function lookUp() {
		const menu = commandMenu.showing();
		if (menu) {
			const { chosen } = menu;
			showDrawer(
				lookedUp(chosen?.kind === 'word' ? wordPlace(chosen.notion) : undefined, drawerView)
			);
			return;
		}
		// The drawer open, the cursor counts only for a learner back in the code.
		const place = !bubbles.drawer || editing?.hasFocus() ? placeAtCursor() : undefined;
		if (bubbles.drawer && drawerView && closesDrawer(place, drawerView)) bubbles.close('drawer');
		else showDrawer(lookedUp(place, drawerView));
	}

	/** The place in the manual of the word of the language at the cursor of the code. */
	function placeAtCursor(): ManualPlace | undefined {
		const lead = editing && wordLeadAt(editing.text, editing.cursorLine(), 'cursor');
		return lead?.kind === 'manual' ? lead.place : undefined;
	}

	/**
	 * Ctrl+click on a word of the code that leads somewhere (word-leads.ts): a word of the language
	 * opens the drawer at its place, the code keeping the keyboard and its cursor; a name of the
	 * program puts the cursor at its declaration. The command menu closes, as a click in the code
	 * closes it, so that one help shows at a time, as F1 from the menu does.
	 */
	function followWord(lead: LeadingWord) {
		commandMenu.close();
		if (lead.kind === 'declaration') editing?.showPlace(lead.at);
		else showDrawer({ place: lead.place, keys: 'code' });
	}

	// The drawer closes while the keyboard is in it, whatever closes it (Escape, ×, **Run** pressed
	// in it): the keyboard goes back to the code, before the browser drops it as the drawer goes.
	$effect.pre(() => {
		if (!bubbles.drawer && drawerZone?.contains(document.activeElement)) editing?.focus();
	});

	/**
	 * The code of the level shown, as the editor holds it, with its breakpoints: what is saved,
	 * and what is compared with the starting code. Nothing while the screen has no editor.
	 */
	function shownCode(): LevelCode | undefined {
		return editing && { text: editing.text, breakpoints: editing.breakpoints };
	}

	/**
	 * Whether the code of the level that the menu **Level** opens takes the keyboard once its
	 * editor is there, as any row of a menu gives the keyboard back to the code. A plain field,
	 * not a `$state`: the effect below must wait for the editor of the new level, and a signal set
	 * here would run it at once, on the editor that is leaving.
	 */
	let focusArrivingCode = false;

	/** Opens the level on `side` of the one shown, while it is open. */
	function goTo(side: Side) {
		const to = beside?.[side];
		if (to === undefined) return;
		focusArrivingCode = true;
		void goto(resolve(`levels/${String(to)}`));
	}

	// The editor of the level shown has just arrived, one per level (`{#key}` below). The bubble of
	// the goal opens by itself the first time the learner opens a level, and never again, and the
	// bubbles of another level close (see Level screen in specs.md). The code then takes the
	// keyboard, so that the learner may type at once while the goal shows, as when the menu
	// **Level** opened the level. One effect, so that no order between two effects carries the
	// field.
	$effect(() => {
		const arrived = editing;
		if (!arrived) return;
		untrack(() => {
			const name = shownName;
			const first = screen === 'level' && name !== undefined && !levelProgress(name).goalSeen;
			if (name !== undefined) noteInJournal({ type: 'level-opened', level: name });
			bubbles.levelArrived(first);
			if (first) keepGoalSeen(name);
			if (first || focusArrivingCode) {
				focusArrivingCode = false;
				arrived.focus();
			}
		});
	});

	/**
	 * The place of the level or its number opens the bubble of the goal, or closes it; the bubble
	 * takes the keyboard when the keys opened it.
	 */
	function toggleGoal(byKeys: boolean) {
		if (bubbles.goal) {
			bubbles.close('goal');
			return;
		}
		bubbles.openGoal();
		goalKeys = byKeys;
	}

	/**
	 * Opens the legend of the map (see `Bubbles` for what it closes). The legend of a level is
	 * kept as seen, which takes the dot off its button.
	 */
	function openLegend() {
		bubbles.openLegend();
		if (screen === 'level' && shownName !== undefined && !levelProgress(shownName).legendSeen) {
			keepLegendSeen(shownName);
		}
	}

	/**
	 * Whether the button **Legend** carries its dot: the level shown brings new elements, and its
	 * legend hasn't been seen yet. The sandbox brings none.
	 */
	const legendDot = $derived(
		playground !== undefined &&
			playground.newElements.length > 0 &&
			!levelProgress(playground.name).legendSeen
	);

	/** The computer that the page runs on, whose keys the shortcuts and Ctrl+click follow. */
	const platform = currentPlatform();

	/** The commands of the screen: the rows of its menus run them, and its shortcuts. */
	const commands = levelCommands(
		{
			hasGoal: () => goal !== undefined,
			showGoal: () => {
				bubbles.openGoal();
			},
			canGoTo: (side) => beside?.[side] !== undefined,
			goTo,
			editing: () => editing,
			canRestore: () => {
				const code = shownCode();
				return (
					code !== undefined &&
					playground !== undefined &&
					differsFromStart(code, playground.startingCode)
				);
			},
			confirmRestore: () => {
				restoring = true;
			},
			program: () => program.current,
			lookUp,
			hasLegend: () => playground !== undefined,
			showLegend: openLegend,
			showShortcuts: () => {
				showingShortcuts = true;
			},
			showAbout: () => {
				showingAbout = true;
			},
			canOpenCommands: () => editing !== undefined && program.current?.locked !== true,
			toggleCommands: () => {
				bubbles.toggleMenu();
			}
		},
		platform
	);

	/**
	 * The keys of the shortcuts of the screen, by the name of their row, which the column **New** of
	 * the goal shows under each command that the level brings.
	 */
	const shortcutKeys = $derived(rowKeys(levelShortcuts(commands, platform)));

	/**
	 * What the level shown brings, as the column **New** of its goal shows it, the commands with
	 * their keys; nothing until the core has read it, nor in the sandbox.
	 */
	const brought = $derived(
		playground?.brought && {
			words: playground.brought.words,
			commands: newCommandRows(playground.brought.commands, shortcutKeys)
		}
	);

	/** Keeps the code of the level shown, with its breakpoints, as it is now. */
	function keepShown() {
		const code = shownCode();
		if (playground && code) keepCode(playground.name, code);
	}

	/**
	 * Keeps the code of the level shown, at each change that the learner makes to it, and the
	 * errors that the console lists at their places in it.
	 */
	function onchange(change: CodeChange) {
		keepShown();
		program.current?.follow(change);
	}

	/**
	 * Puts the level shown back in its first state, once the learner has confirmed: its code is
	 * forgotten, and the screen starts again on its starting code.
	 */
	function restore() {
		if (!playground) return;
		restoreCode(playground.name);
		startAgain(playground);
	}

	/**
	 * Starts the screen again on the starting code of what it plays on, its code forgotten: its
	 * program ends, as by **Reset**, and the editor opens again on that code, without breakpoints
	 * and with nothing to undo. The console forgets what it said of the code that is gone.
	 */
	function startAgain(ground: Playground) {
		program.current?.restore();
		editing?.reopen(ground.startingCode);
	}

	// Every level back in its first state, by **Clear all progress** here or in another tab, which
	// forgot their code: a level starts again on its starting code, while the sandbox keeps its own.
	// What the screen shows of the progress before goes with it: the offer of a hint earned by the
	// tries cleared, and the success panel, whose next level is locked again in another tab, or
	// still waiting. What the screen derives from the progress follows it by itself.
	$effect(() =>
		onCleared(() => {
			if (!playground || screen !== 'level') return;
			startAgain(playground);
			bubbles.close('offer');
			clearTimeout(successWait);
			successWait = undefined;
			successOpen = false;
		})
	);

	/** What the confirmation asks: a level is named by its number and its title. */
	const restoreQuestion = $derived(
		number === undefined
			? t('restore-question-sandbox')
			: t('restore-question-level', { level: t('screen-level', { number, title }) })
	);

	/** What the confirmation says is lost. */
	const restoreLost = $derived(
		number === undefined ? t('restore-lost-sandbox') : t('restore-lost-level')
	);
</script>

<ScreenShortcuts commands={Object.values(commands)} />
<svelte:window {onpointermove} onclick={followManualLink} onauxclick={followManualLink} />
<div class="level-screen" class:with-progress={progress !== undefined}>
	<Header {progress} back="home">
		<MenuBar menus={levelMenus(screen, commands, speed)} />
		<!-- The bubble of the goal follows the place that opens it, for the keys. -->
		<Place
			{title}
			{chapter}
			{number}
			goal={goal === undefined
				? undefined
				: { open: bubbles.goal, bubble: goalId, toggle: toggleGoal }}
		/>
		{#if goal !== undefined}
			<GoalBubble
				bind:open={
					() => bubbles.goal, (open) => (open ? bubbles.openGoal() : bubbles.close('goal'))
				}
				bind:takeKeys={goalKeys}
				id={goalId}
				{title}
				{goal}
				hint={goalHint}
				{brought}
				manual={playground?.manual}
				onshowhint={askHint}
				onstart={() => {
					bubbles.close('goal');
					editing?.focus();
				}}
			/>
		{/if}
		{#if hint !== undefined}
			<HintOffer
				bind:open={
					() => bubbles.offer, (open) => (open ? bubbles.offerHint() : bubbles.close('offer'))
				}
				manual={playground?.manual}
				onaccept={acceptHint}
				onleave={() => {
					// Accepted by the keys, the offer gives them to the bubble of the goal instead:
					// `goalKeys` is still true here, since the bubble takes the keys in an `$effect`,
					// which runs after the `$effect.pre` of the offer that calls `onleave`.
					if (!goalKeys) editing?.focus();
				}}
			/>
		{/if}
		{#snippet end()}
			<SettingsButton gear />
		{/snippet}
	</Header>
	<main>
		<div class="code" class:beside-drawer={bubbles.drawer}>
			<div class="editor-zone">
				{#if playground}
					<!-- One editor per level, whichever of its maps is shown: the code belongs to the
					     level, which its name tells from the others. It opens on the code saved for
					     the level and its breakpoints, read once as the editor is made. Its code can't
					     be changed while its program runs or is paused; its breakpoints can. -->
					{#key playground.name}
						{@const opening = openingCode(playground.name, playground.startingCode)}
						<!-- Room under the last line for the controls, and as much again above them. -->
						<CodeEditor
							--below="calc(var(--control-side) + 2 * var(--space-12))"
							text={opening.text}
							lockedCode={playground.lockedCode}
							breakpoints={opening.breakpoints}
							explain={editorNotes()}
							parts={[
								commandMenu.parts(commands['look-up'].shortcut),
								codeLinks(
									{
										find: (code, place) => wordLeadAt(code, place, 'pointer'),
										follow: followWord
									},
									platform
								)
							]}
							locked={program.current?.locked}
							next={program.current?.played.line}
							failed={failedLine}
							bind:editing
							{onchange}
							onbreakpoints={keepShown}
							ontype={() => (typing = true)}
							onrefuse={() => {
								lockFlash.refuse();
							}}
						/>
					{/key}
					<!-- A click on a control keeps the focus where it was: only the keyboard brings
					     it there. -->
					<div class="corner" onfocusin={() => (typing = false)}>
						<RunControls {commands} action={program.current?.action ?? 'run'} pale={typing} />
					</div>
				{/if}
			</div>
			<StatusBar
				{status}
				errors={editing?.errors ?? 0}
				steps={program.current?.played.steps ?? 0}
				{speed}
				cursor={editing?.cursor}
				flash={lockFlash}
				onerrors={() => program.current?.listErrors()}
			/>
		</div>
		<div class="map">
			<MapRow
				tabs={mapTabs && {
					count: mapTabs.count,
					shown: mapTabs.shown,
					passed: passedMaps,
					panel: mapPanel,
					onchoose: (map: number) => onchoosemap?.(map)
				}}
				legend={playground && {
					id: legendId,
					elements: playground.elements,
					fresh: playground.newElements,
					dot: legendDot
				}}
				bind:legendOpen={
					() => bubbles.legend, (open) => (open ? openLegend() : bubbles.close('legend'))
				}
			/>
			<MapBlock
				scene={program.current?.played}
				goals={playground?.goals}
				id={mapPanel}
				tab={mapTabs && `${mapPanel}-tab-${String(mapTabs.shown)}`}
			/>
		</div>
		<div class="panels">
			<Panels
				{tabs}
				{log}
				calls={program.current?.played.calls}
				onshow={(at: number) => editing?.showPlace(at)}
				onchoose={(index: number) => program.current?.showCall(index)}
			/>
		</div>
		{#if bubbles.drawer && drawerView}
			<div class="drawer" bind:this={drawerZone}>
				<ManualDrawer
					{manual}
					view={drawerView}
					onfollow={(place: ManualPlace) => (drawerView = { place, keys: 'text' })}
					onclose={() => {
						bubbles.close('drawer');
					}}
					escapeTaken={() => commandMenu.takesEscape()}
				/>
			</div>
		{/if}
	</main>
</div>
<Confirmation
	bind:open={restoring}
	question={restoreQuestion}
	lost={restoreLost}
	action={t('restore-action')}
	onconfirm={restore}
/>
{#if success}
	<SuccessPanel
		bind:open={successOpen}
		{success}
		onnext={() => {
			goTo('next');
		}}
		onlicence={() => (licenceOpen = true)}
	/>
{/if}
<!-- After the success panel, which closes first, and gives the keyboard back to the code. -->
<LicencePanel bind:open={licenceOpen} />
<ShortcutsPanel
	bind:open={showingShortcuts}
	title={commands['keyboard-shortcuts'].label}
	columns={levelShortcuts(commands, platform)}
/>
<AboutPanel bind:open={showingAbout} />

<style>
	/* The crossing of the two columns: the code takes half the window and stops growing at about
	   80 characters, two fifths of a screen of 1920 pixels. The place of the level stays above
	   it, in the header (shell/place.svelte). The screen has no box of its own: the body lays out
	   its header and its main block (styles/base.css). */
	.level-screen {
		display: contents;
		--crossing: min(50%, 768px);
		--header: var(--header-height);
	}

	/* A level draws the bar of the progress, which makes its header taller. */
	.with-progress {
		--header: var(--header-height-with-progress);
	}

	/* The panels are 216 pixels high, 250 from 1600 pixels wide, where they stand side by side,
	   as in the mock-up. The map takes the height of the window left under the header, and keeps
	   it under the banner of a browser that refuses to save: the panels give the banner its
	   height (see Error handling in specs.md). */
	main {
		--panels: 216px;
		--map-row: calc(100vh - var(--header) - var(--panels));
		display: grid;
		grid-template-columns: var(--crossing) minmax(0, 1fr);
		grid-template-rows: minmax(0, var(--map-row)) minmax(0, 1fr);
	}

	@media (min-width: 1600px) {
		main {
			--panels: 250px;
		}
	}

	/* The code on the whole height, its status bar under it. What opens from the code, the tip
	   of an error or the command menu, stands over the map and the panels beside it, which come
	   later in the page. Each block has its place in the grid: the drawer of the manual, placed
	   over the map and the panels, would take it from them otherwise. */
	.code {
		position: relative;
		z-index: var(--layer-code);
		display: flex;
		flex-direction: column;
		grid-column: 1;
		grid-row: 1 / 3;
		min-width: 0;
		min-height: 0;
		background: var(--surface);
	}

	/* The editor scrolls its code by itself; the controls float in its corner, and don't scroll
	   with it. */
	.editor-zone {
		position: relative;
		flex: 1;
		min-height: 0;
	}

	.corner {
		position: absolute;
		right: var(--space-12);
		bottom: var(--space-12);
	}

	/* The shadow of the drawer of the manual, which stands under the code: the code casts it on
	   itself, from a box just past its right edge, wider than the blur of the shadow, so that its
	   tips and its command menu open over it. Clipped to the code: no shadow over the drawer
	   under the box, nor over the header above it (64 pixels, past the reach of the shadow, tuned
	   by eye). */
	.beside-drawer::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 100%;
		width: 100px;
		box-shadow: var(--drawer-shadow);
		clip-path: inset(0 100% 0 -64px);
		pointer-events: none;
	}

	.map {
		display: flex;
		flex-direction: column;
		grid-column: 2;
		grid-row: 1;
		min-width: 0;
		min-height: 0;
	}

	.panels {
		grid-column: 2;
		grid-row: 2;
		min-height: 0;
		background: var(--band);
	}

	/* The drawer of the manual, over the map and the panels, under the column of the code, whose
	   tips and command menu, wider than the column, open over it (see Manual in specs.md). */
	.drawer {
		grid-column: 2;
		grid-row: 1 / 3;
		z-index: var(--layer-drawer);
		min-width: 0;
		min-height: 0;
	}
</style>
