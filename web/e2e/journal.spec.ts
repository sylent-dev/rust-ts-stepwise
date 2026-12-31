// The session journal (see Session journal in specs.md), while it runs: what the screens write
// down, in the order it happens, as the browser keeps it. No screen starts it yet: each test puts
// a journal just started in the browser. What an event holds and the limit of the journal are held
// by the unit tests (src/lib/journal); here, the wiring of the screens, and what only a real
// browser does: a page that goes away while a program runs.
import type { Locator, Page } from '@playwright/test';
import {
	codeOf,
	control,
	cursorOf,
	drawerOf,
	drawerTextOf,
	expect,
	levelsDone,
	menuName,
	openLevelWith,
	openSandbox,
	panelOf,
	stateOf,
	test,
	writeCode
} from './test-support.ts';

/** The key under which the browser keeps the journal. */
const KEY = 'stepwise.journal';

/** The first level, whose goal is three cells away on a corridor of five. */
const FIRST = 'first-steps';

/** A level of three maps, by its number, its stable name and the one of the level before it. */
const THREE_MAPS = { number: 13, name: 'always-left', levelBefore: 'where-is-the-wall' };

/** The programs of the first level. */
const PASSING = 'forward()\nforward()\nforward()\n';
const BUMPING = 'forward()\nforward()\nforward()\nforward()\nforward()\n';

/** A program that never ends, whatever the map. */
const ENDLESS = 'while true:\n    turn_left()\n';

/** Puts a journal just started in the browser, before the test opens its screen. */
async function startJournal(page: Page): Promise<void> {
	await page.goto('levels');
	await page.evaluate((key) => {
		const journal = {
			session: 'a7f3c29e51b04d68',
			startedAt: '2027-01-21T13:02:00.000Z',
			events: [],
			version: 1
		};
		localStorage.setItem(key, JSON.stringify(journal));
	}, KEY);
}

/** An event as the tests read it. */
type Kept = Record<string, unknown>;

/** Whether what the browser keeps is a journal, a list of events. */
function isJournal(saved: unknown): saved is { events: Kept[] } {
	return (
		typeof saved === 'object' && saved !== null && 'events' in saved && Array.isArray(saved.events)
	);
}

/** The events that the browser keeps, but for their identifiers and their times. */
async function eventsOf(page: Page): Promise<Kept[]> {
	const saved = await page.evaluate(
		(key) => JSON.parse(localStorage.getItem(key) ?? 'null') as unknown,
		KEY
	);
	if (!isJournal(saved)) throw new Error('The browser keeps no journal.');
	return saved.events.map((event) => {
		const { id, at, startedAt, ...kept } = event;
		expect(id).toMatch(/^[0-9a-f]{8}$/);
		for (const time of kept.type === 'program' ? [at, startedAt] : [at]) {
			expect(time).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
		}
		return kept;
	});
}

/** The events of one type that the browser keeps. */
async function eventsOfType(page: Page, type: string): Promise<Kept[]> {
	return (await eventsOf(page)).filter((event) => event.type === type);
}

/** The first level opens, its goal seen and its progress as `saved` says. */
async function openFirstLevel(
	page: Page,
	{ saved = {}, instant = true }: { saved?: Kept; instant?: boolean } = {}
): Promise<void> {
	await openLevelWith(page, 1, { [FIRST]: { goalSeen: true, ...saved } }, { instant });
}

/** Writes `code` and runs it, until the status bar says how it ended. */
async function runCode(page: Page, code: string, ended: string | RegExp): Promise<void> {
	await writeCode(page, code);
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText(ended);
}

/** Runs a program that never ends, at the normal speed, until its control offers **Pause**. */
async function runEndless(page: Page): Promise<void> {
	await writeCode(page, ENDLESS);
	await control(page, 'Run').click();
	await expect(control(page, 'Pause')).toBeVisible();
}

test('Nothing is written while the journal is off', async ({ page }) => {
	await openFirstLevel(page);
	await runCode(page, PASSING, /level done/);
	expect(await page.evaluate((key) => localStorage.getItem(key), KEY)).toBeNull();
});

test('A level writes that it opens, how each program ends, its hint asked, and that it is done, once', async ({
	page
}) => {
	await startJournal(page);
	await openFirstLevel(page, { saved: { tries: 1 } });
	await runCode(page, 'foward()\nforward()\n', 'Ready');
	await runCode(page, BUMPING, /^Error at line/);
	await page.getByRole('button', { name: 'hint', exact: true }).click();
	await runCode(page, PASSING, /level done/);
	const onLevel = { level: FIRST, type: 'program', map: 1, by: 'run' };
	const passed = { ...onLevel, end: 'passed', errors: [], steps: 3, cells: 3 };
	const events = [
		{ level: FIRST, type: 'level-opened' },
		{ ...onLevel, end: 'refused', errors: ['unknown-function'], steps: 0, cells: 0 },
		{ ...onLevel, end: 'error', errors: ['bump'], steps: 5, cells: 4 },
		{ level: FIRST, type: 'hint-shown' },
		passed,
		{ level: FIRST, type: 'level-done' }
	];
	await expect.poll(() => eventsOf(page)).toEqual(events);

	// A level done already passes again without a word, and a reload opens it once more.
	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await runCode(page, PASSING, /level done/);
	await expect
		.poll(() => eventsOf(page))
		.toEqual([...events, { level: FIRST, type: 'level-opened' }, passed]);
});

test('A program that the learner stops is written down: by Reset, by another map, by another screen', async ({
	page
}) => {
	const { number, name, levelBefore } = THREE_MAPS;
	await startJournal(page);
	await openLevelWith(page, number, { ...levelsDone([levelBefore]), [name]: { goalSeen: true } });
	await runEndless(page);
	await control(page, 'Reset').click();
	await control(page, 'Run').click();
	await page.getByRole('tab', { name: 'Map 2' }).click();
	await control(page, 'Run').click();
	await expect(control(page, 'Pause')).toBeVisible();
	await page.getByTitle('All levels').click();
	await expect(codeOf(page)).toHaveCount(0);
	// The steps that it had run are left out: they depend on the computer.
	const stopped = { level: name, type: 'program', by: 'run', end: 'stopped', errors: [], cells: 0 };
	await expect
		.poll(() => eventsOfType(page, 'program'))
		.toMatchObject([
			{ ...stopped, map: 1 },
			{ ...stopped, map: 1 },
			{ ...stopped, map: 2 }
		]);
	// Showing another map opens no level.
	expect(await eventsOfType(page, 'level-opened')).toEqual([{ level: name, type: 'level-opened' }]);
});

test.describe('A page that goes away while a program runs', () => {
	/** The ends of the programs that the browser keeps. */
	const endsOf = async (page: Page) =>
		(await eventsOfType(page, 'program')).map(
			({ level, end }) => `${String(level)} ${String(end)}`
		);

	test('writes that it stops as the page reloads', async ({ page }) => {
		await startJournal(page);
		await openSandbox(page);
		await runEndless(page);
		await page.reload();
		await expect(codeOf(page)).toBeVisible();
		expect(await endsOf(page)).toEqual(['sandbox stopped']);
	});

	test('writes that it stops as the tab closes', async ({ page, context }) => {
		await startJournal(page);
		await openSandbox(page);
		await runEndless(page);
		const other = await context.newPage();
		await other.goto('levels');
		await page.close({ runBeforeUnload: true });
		await expect.poll(() => endsOf(other)).toEqual(['sandbox stopped']);
	});

	// A browser that keeps the page whole (its back/forward cache) says so by the same event, then
	// brings it back as it was: the browsers of the tests load it again instead, so the test sends
	// the event itself. A page truly brought back is tried by hand.
	test('leaves a page that works, its map at its start, should the browser bring it back', async ({
		page
	}) => {
		await startJournal(page);
		await openSandbox(page);
		await runEndless(page);
		await page.evaluate(() => {
			window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true }));
		});
		await expect(stateOf(page)).toHaveText('Ready');
		expect(await endsOf(page)).toEqual(['sandbox stopped']);
		// Another program runs, and has an end of its own.
		await control(page, 'Run').click();
		await expect(control(page, 'Pause')).toBeVisible();
		await control(page, 'Reset').click();
		expect(await endsOf(page)).toEqual(['sandbox stopped', 'sandbox stopped']);
	});
});

test('The manual writes each place that the learner asks from the code, and where it opens', async ({
	page
}) => {
	await startJournal(page);
	await openSandbox(page);
	await writeCode(page, 'repeat 2:\n    forward()\n');
	/** F1 on the word at `cursor`, once `keys` have put it there from the start of the code. */
	const lookUp = async (cursor: string, ...keys: string[]) => {
		await codeOf(page).focus();
		for (const key of ['ControlOrMeta+Home', ...keys]) await page.keyboard.press(key);
		await expect(cursorOf(page)).toHaveText(cursor);
		await page.keyboard.press('F1');
	};
	await lookUp('Ln 1, Col 1');
	// The text takes the keyboard once the manual has loaded: back in the code before, the learner
	// would lose it again.
	await expect(drawerTextOf(page)).toBeFocused();
	// Another word, the drawer open; a link of the drawer adds nothing, nor does closing it.
	await lookUp('Ln 2, Col 11', 'ArrowDown', 'End', 'ArrowLeft', 'ArrowLeft', 'ArrowLeft');
	await drawerOf(page).getByRole('link', { name: 'Commands' }).first().click();
	await page.keyboard.press('Escape');
	await expect(drawerOf(page)).toBeHidden();

	// In its tab, at its start.
	const opening = page.waitForEvent('popup');
	await menuName(page, 'Help').click();
	await page.getByRole('menuitem', { name: 'Manual in a new tab' }).click();
	await (await opening).close();

	// From the home screen, without a level.
	await page.getByTitle('All levels').click();
	await page.getByRole('link', { name: 'Manual', exact: true }).click();
	await expect(page).toHaveURL(/manual/);
	const opened = { type: 'manual-opened' };
	await expect
		.poll(() => eventsOfType(page, 'manual-opened'))
		.toEqual([
			{ ...opened, level: 'sandbox', in: 'drawer', place: 'loops#repeat' },
			{ ...opened, level: 'sandbox', in: 'drawer', place: 'commands#forward' },
			{ ...opened, level: 'sandbox', in: 'tab' },
			{ ...opened, in: 'tab' }
		]);
});

test('The manual opened with the middle button is written down too, from an error and from the home screen', async ({
	page,
	context
}) => {
	await startJournal(page);
	await openSandbox(page);
	await writeCode(page, 'foward()\n');
	await control(page, 'Run').click();
	/** Presses the middle button on `link`, and closes the tab that it opens. */
	const openAside = async (link: Locator) => {
		const opening = context.waitForEvent('page');
		await link.click({ button: 'middle' });
		await (await opening).close();
	};
	await openAside(panelOf(page, 'Console').getByRole('link'));
	await page.getByTitle('All levels').click();
	await openAside(page.getByRole('link', { name: 'Manual', exact: true }));
	const opened = { type: 'manual-opened', in: 'tab' };
	await expect
		.poll(() => eventsOfType(page, 'manual-opened'))
		.toEqual([{ ...opened, level: 'sandbox', place: 'errors#misspelled-name' }, opened]);
});

test('A browser that refuses to keep the journal shows no banner, and loses nothing once it can', async ({
	page
}) => {
	await startJournal(page);
	await openFirstLevel(page);
	await page.evaluate((key) => {
		// eslint-disable-next-line @typescript-eslint/unbound-method -- called on the storage below
		const setItem = Storage.prototype.setItem;
		Object.assign(window, { full: true });
		Storage.prototype.setItem = function (this: Storage, name: string, value: string) {
			if (name === key && 'full' in window && window.full === true) throw new Error('full');
			setItem.call(this, name, value);
		};
	}, KEY);
	await runCode(page, BUMPING, /^Error at line/);
	await expect(page.getByText(/cannot be saved in this browser/)).toHaveCount(0);
	expect(await eventsOfType(page, 'program')).toEqual([]);
	await page.evaluate(() => Object.assign(window, { full: false }));
	await runCode(page, PASSING, /level done/);
	await expect
		.poll(async () => (await eventsOfType(page, 'program')).map(({ end }) => end))
		.toEqual(['error', 'passed']);
});
