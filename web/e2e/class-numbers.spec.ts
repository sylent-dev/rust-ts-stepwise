// The page of the numbers of the class, at /journal/class (see Numbers of the class in specs.md): the
// files of the journals given to it, chosen or dropped, why some are left out, then the table of the
// levels. How the numbers are counted is in level-numbers.spec.ts.
import { readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { type ClassFile, fileOf, journalFile } from './class-support.ts';
import { codeOf, downloadFrom, expect, test } from './test-support.ts';

/** What the card says. */
function cardOf(page: Page): Locator {
	return page.getByRole('main').getByRole('status');
}

function button(page: Page, name: string): Locator {
	return page.getByRole('button', { name, exact: true });
}

/** The row of a level in the table, by its title. */
function rowOf(page: Page, title: string): Locator {
	return page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: title }) });
}

/** Chooses files with the button `name` of the card. */
async function choose(page: Page, name: string, files: readonly ClassFile[]): Promise<void> {
	const chooser = page.waitForEvent('filechooser');
	await button(page, name).click();
	await (await chooser).setFiles([...files]);
}

/** Holds files over the window, then lets go of them: what a browser does of files dropped. */
async function drag(
	page: Page,
	kind: 'dragover' | 'dragleave' | 'drop',
	files: readonly ClassFile[]
): Promise<void> {
	const given = files.map(({ name, buffer }) => ({ name, text: buffer.toString() }));
	const dataTransfer = await page.evaluateHandle((all) => {
		const transfer = new DataTransfer();
		for (const { name, text } of all) transfer.items.add(new File([text], name));
		return transfer;
	}, given);
	await page.getByRole('contentinfo').dispatchEvent(kind, { dataTransfer });
}

/** Four learners: a first level that they all finish, a second that stops two of them. */
function smallClass(): Promise<ClassFile[]> {
	const first = { level: 'first-steps', programs: 2, error: 'bump', done: true } as const;
	const second = { level: 'sunny-square', programs: 9, error: 'expected-colon' } as const;
	return Promise.all([
		journalFile(1, [first, { ...second, done: true, hint: true }]),
		journalFile(2, [first, { ...second, done: true }]),
		journalFile(3, [first, { ...second, done: false, hint: true }]),
		journalFile(4, [
			{ ...first, programs: 4 },
			{ ...second, done: false },
			{ ...first, level: 'two-sunny-squares' }
		])
	]);
}

test('The files chosen give the levels of the class, and the way back to the card', async ({
	page
}) => {
	await page.goto('journal/class');
	await expect(page).toHaveTitle('Numbers of the class · Stepwise');
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');
	await choose(page, 'Choose the files', await smallClass());
	await expect(cardOf(page)).toHaveText(/4\s*journals ready\s*$/);
	await button(page, 'Progress and statistics').click();

	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Progress and statistics');
	await expect(rowOf(page, 'First steps').getByRole('cell')).toHaveText([
		'4 / 4',
		'2.5',
		'2 min 00',
		'0',
		/^RobotError\s*A wall in the way$/
	]);
	await expect(rowOf(page, 'Sunny square').getByRole('cell')).toHaveText([
		'2 / 4',
		'9.0',
		'–',
		'2',
		/^SyntaxError\s*A missing :$/
	]);
	await expect(page.getByText('1 other level, opened by fewer than 3 learners')).toBeVisible();

	await button(page, 'Back to the inspection').click();
	await expect(button(page, 'Progress and statistics')).toBeFocused();
});

test('The files left out are counted with their reason, and none is named', async ({ page }) => {
	const [one, two, three] = await smallClass();
	if (!one || !two || !three) throw new Error('The class has four files.');
	const changed = fileOf('mine.json', three.buffer.toString().replace('"steps": 4', '"steps": 1'));
	const older = fileOf('older.json', three.buffer.toString().replace('"format": 2', '"format": 1'));
	const holiday = fileOf('holiday.json', 'Hello');
	await page.goto('journal/class');
	await choose(page, 'Choose the files', [holiday]);
	await expect(cardOf(page)).toContainText(/0\s*journals/);
	await expect(cardOf(page)).toContainText('Its name looks like stepwise-a7f3c2.json.');

	// Each file given again counts once, and the files are added to those before.
	await choose(page, 'Choose other files', [one, one, changed, older, holiday]);
	await expect(cardOf(page)).toContainText(/1\s*journal\s*At least 3 journals are needed/);
	await expect(cardOf(page)).toContainText('1 journal not counted: it comes from another version');
	await expect(cardOf(page)).toContainText(
		'1 journal not counted: it was changed after its export.'
	);
	await expect(cardOf(page)).toContainText('1 file not counted: it is not a journal');
	await expect(cardOf(page)).not.toContainText('holiday');
	await expect(button(page, 'Progress and statistics')).toHaveCount(0);

	await choose(page, 'Add files', [two, three]);
	await expect(cardOf(page)).toHaveText(/3\s*journals ready\s*$/);
});

test('The files dropped anywhere on the window are read, a text dropped is not', async ({
	page
}) => {
	const files = await smallClass();
	await page.goto('journal/class');
	await drag(page, 'dragover', files);
	await expect(cardOf(page)).toContainText('Drop the files here.');
	await drag(page, 'dragleave', files);
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');
	await drag(page, 'dragover', []);
	await expect(cardOf(page)).toContainText('Drag the journals of the class here.');

	await drag(page, 'dragover', files);
	await drag(page, 'drop', files);
	await expect(cardOf(page)).toHaveText(/4\s*journals ready\s*$/);

	// Dropped on the table, they lead back to the card, which says what they hold.
	await button(page, 'Progress and statistics').click();
	await drag(page, 'drop', [fileOf('holiday.json', 'Hello')]);
	await expect(cardOf(page)).toContainText(/4\s*journals ready\s*1 file not counted/);
	await expect(button(page, 'Progress and statistics')).toBeFocused();
});

test('The file that the page of the journal exports is read, without a request', async ({
	page
}) => {
	await page.goto('journal');
	await button(page, 'Start the journal').click();
	await page.getByRole('link', { name: 'All levels' }).click();
	await page.getByRole('link', { name: 'Sandbox', exact: true }).click();
	await expect(codeOf(page)).toBeVisible();
	await page.goto('journal');
	const download = await downloadFrom(page, () => button(page, 'Export the journal').click());
	const text = readFileSync(await download.path(), 'utf8');

	await page.goto('journal/class', { waitUntil: 'networkidle' });
	const requests: string[] = [];
	page.on('request', (request) => requests.push(request.url()));
	await choose(page, 'Choose the files', [fileOf(download.suggestedFilename(), text)]);
	await expect(cardOf(page)).toContainText(/1\s*journal\s*At least 3 journals are needed/);
	expect(requests).toEqual([]);
});
