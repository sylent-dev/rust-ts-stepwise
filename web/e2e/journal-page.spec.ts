// The page of the session journal, at /journal, and its mark on the screens (see Session journal in
// specs.md): started, exported and cleared there, it runs in every tab, and in the memory of the
// page alone where the browser refuses to keep it. What the screens write down is in
// journal.spec.ts.
import { readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { JOURNAL_KEY, saveJournal } from './journal-support.ts';
import {
	codeOf,
	control,
	downloadFrom,
	expect,
	openSandbox,
	stateOf,
	test,
	titleScreen,
	writeCode
} from './test-support.ts';

/** The mark of the journal, on the screen shown. */
function markOf(page: Page): Locator {
	return page.getByRole('link', { name: 'The session journal is running' });
}

/** What the page says of the journal that runs: its state, its buttons and its file. */
function journalOf(page: Page): Locator {
	return page.getByRole('region', { name: /^The journal is/ });
}

/** A button of the page of the journal. */
function button(
	page: Page,
	name: 'Start the journal' | 'Export the journal' | 'Clear the journal…'
): Locator {
	return page.getByRole('button', { name, exact: true });
}

/** The confirmation of **Clear the journal…**. */
function confirmationOf(page: Page): Locator {
	return page.getByRole('alertdialog', { name: 'Clear the journal?' });
}

/** Leads to the levels from the page of the journal, then to the sandbox, without a new page. */
async function goToSandbox(page: Page): Promise<void> {
	await journalOf(page).getByRole('link', { name: 'All levels' }).click();
	await page.getByRole('link', { name: 'Sandbox', exact: true }).click();
	await expect(codeOf(page)).toBeVisible();
}

/** Exports the journal: the name of its file, and what it holds. */
async function exported(page: Page): Promise<{ name: string; file: unknown }> {
	const download = await downloadFrom(page, () => button(page, 'Export the journal').click());
	const file: unknown = JSON.parse(readFileSync(await download.path(), 'utf8'));
	return { name: download.suggestedFilename(), file };
}

/** The storage of the browser refuses everything, as a rule of the school may ask. */
async function blockStorage(page: Page): Promise<void> {
	await page.addInitScript(() => {
		Object.defineProperty(window, 'localStorage', {
			get: () => {
				throw new DOMException('The operation is insecure.', 'SecurityError');
			}
		});
	});
}

test('Started on its page, the journal marks every tab until it is cleared there', async ({
	page,
	context
}) => {
	const other = await context.newPage();
	await other.goto('levels');
	await page.goto('journal');
	await expect(page).toHaveTitle('Session journal · Stepwise');
	await expect(page.getByText('It tests the game, not you.')).toBeVisible();
	for (const tab of [page, other]) await expect(markOf(tab)).toHaveCount(0);

	await button(page, 'Start the journal').click();
	await expect(journalOf(page)).toContainText('nothing written down yet: open a level');
	await expect(button(page, 'Export the journal')).toBeDisabled();
	await expect(markOf(page)).toHaveAttribute('aria-current', 'page');
	await expect(markOf(other)).toBeVisible();

	// What another tab writes is counted at once.
	await other.getByRole('link', { name: 'Sandbox', exact: true }).click();
	await expect(journalOf(page)).toContainText(/started at \d\d:\d\d · 1 event\b/);
	await expect(button(page, 'Export the journal')).toBeEnabled();

	await button(page, 'Clear the journal…').click();
	await expect(confirmationOf(page)).toContainText('Its only event will be erased');
	await confirmationOf(page).getByRole('button', { name: 'Cancel' }).click();
	await expect(journalOf(page)).toBeVisible();
	await button(page, 'Clear the journal…').click();
	await confirmationOf(page).getByRole('button', { name: 'Clear the journal' }).click();
	await expect(button(page, 'Start the journal')).toBeVisible();
	for (const tab of [page, other]) await expect(markOf(tab)).toHaveCount(0);
	expect(await page.evaluate((key) => localStorage.getItem(key), JOURNAL_KEY)).toBeNull();
});

test('The mark leads to the page of the journal from every screen', async ({ page }) => {
	await saveJournal(page);
	for (const address of ['', 'levels', 'levels/1', 'sandbox', 'manual']) {
		await page.goto(address);
		if (address === '') await titleScreen(page).click({ position: { x: 5, y: 300 } });
		await markOf(page).click();
		await expect(page).toHaveURL(/\/journal$/);
		await expect(journalOf(page)).toBeVisible();
	}
});

test('The file holds what was written down, and the journal goes on', async ({ page }) => {
	await saveJournal(page);
	await openSandbox(page);
	await writeCode(page, 'while true:\n    turn_left()\n');
	await control(page, 'Run').click();
	await expect(control(page, 'Pause')).toBeVisible();
	// The mark leaves the sandbox, whose program it stops: the page counts it at once.
	await markOf(page).click();
	await expect(journalOf(page)).toContainText('started on 21 January 2027 at');
	await expect(journalOf(page)).toContainText('· 2 events');
	const { name, file } = await exported(page);
	expect(name).toBe('stepwise-a7f3c2.json');
	await expect(journalOf(page)).toContainText(name);
	const opened = { level: 'sandbox', type: 'level-opened' };
	const stopped = { level: 'sandbox', type: 'program', end: 'stopped' };
	expect(file).toMatchObject({
		format: 2,
		session: 'a7f3c29e51b04d68',
		startedAt: '2027-01-21T13:02:00.000Z',
		full: false,
		events: [opened, stopped]
	});

	await goToSandbox(page);
	await markOf(page).click();
	expect((await exported(page)).file).toMatchObject({ events: [opened, stopped, opened] });
});

test('A journal full says so, on its page and in its file', async ({ page }) => {
	await saveJournal(page, { events: Array.from({ length: 3000 }, () => ({ type: 'of a test' })) });
	await page.goto('journal');
	const journal = page.getByRole('region', { name: /^The journal is full/ });
	await expect(journal).toContainText('· 3,000 events');
	await expect(journal.getByRole('status')).toHaveText(/writes down no more: export it\.$/);
	expect((await exported(page)).file).toMatchObject({ full: true });
});

test('A browser that blocks its storage keeps the journal while the page is open', async ({
	page
}) => {
	await blockStorage(page);
	await page.goto('journal');
	await button(page, 'Start the journal').click();
	await expect(journalOf(page).getByRole('status')).toHaveText(
		'This browser cannot keep the journal: export it before you close or reload this page.'
	);
	// The block that takes the keyboard says it too: a screen reader reads it as the journal starts.
	await expect(journalOf(page)).toBeFocused();
	await expect(journalOf(page)).toHaveAccessibleDescription(
		/^This browser cannot keep the journal/
	);
	// One warning for one browser: the banner of the progress is for the other screens.
	const banner = page.getByText(/^Your progress cannot be saved/);
	await expect(banner).toHaveCount(0);
	await goToSandbox(page);
	await expect(banner).toBeVisible();
	await writeCode(page, 'print(1)\n');
	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText(/^Ended/);
	await markOf(page).click();
	await expect(journalOf(page)).toContainText('· 2 events');
	expect((await exported(page)).file).toMatchObject({
		events: [{ type: 'level-opened' }, { type: 'program', end: 'ended' }]
	});

	// It goes with the page.
	await page.reload();
	await expect(button(page, 'Start the journal')).toBeVisible();
	await expect(markOf(page)).toHaveCount(0);
});

test('The keyboard starts the journal and clears it, and goes on from what has changed', async ({
	page
}) => {
	await page.goto('journal');
	await button(page, 'Start the journal').press('Enter');
	await expect(journalOf(page)).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(journalOf(page).getByRole('link', { name: 'All levels' })).toBeFocused();
	await button(page, 'Clear the journal…').press('Enter');
	await expect(confirmationOf(page)).toContainText('It has written down nothing yet');
	await page.keyboard.press('Enter');
	await expect(button(page, 'Start the journal')).toBeFocused();
});
