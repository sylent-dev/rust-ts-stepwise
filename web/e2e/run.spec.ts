// Running a program on the level screen (see Running a program in specs.md): the controls, the
// line lit in the editor, the status bar and the console, wired to the program that runs.
import {
	codeOf,
	control,
	cursorOf,
	expect,
	followLitLines,
	holdClock,
	lineOf,
	litLine,
	openSandbox,
	panelOf,
	pausedLine,
	stateOf,
	stepsRun,
	test,
	writeCode
} from './test-support.ts';

test.beforeEach(async ({ page }) => {
	await openSandbox(page);
});

test('Run lights each line as it runs, then the program ends', async ({ page }) => {
	await writeCode(page, 'forward()\nturn_right()\nforward()\n');
	const lit = await followLitLines(page);
	await holdClock(page);

	await control(page, 'Run').click();
	await expect(stateOf(page)).toHaveText('Running · Reset to edit');
	await page.clock.runFor(5000);
	await expect(stateOf(page)).toHaveText('Ended');

	expect(await lit()).toEqual(['1 forward()', '2 turn_right()', '3 forward()']);
	await expect(litLine(page)).toHaveCount(0);
	expect(await stepsRun(page)).toBe(3);
	await expect(control(page, 'Run')).toBeVisible();
});

test('Pause holds the program on its line, and Step runs the next one', async ({ page }) => {
	await writeCode(page, 'while true:\n    turn_right()\n');
	await control(page, 'Run').click();
	await control(page, 'Pause').click();

	await expect(stateOf(page)).toHaveText(/^Paused at line [12] · Reset to edit$/);
	const paused = await pausedLine(page);
	const steps = await stepsRun(page);
	await expect(litLine(page)).toHaveText(paused === 1 ? 'while true:' : '    turn_right()');
	// At the normal speed, two steps a second: a program that went on would be seen.
	await page.waitForTimeout(1200);
	expect(await stepsRun(page)).toBe(steps);
	await expect(control(page, 'Resume')).toBeVisible();

	await page.keyboard.press('F10');
	const next = paused === 1 ? 2 : 1;
	await expect(stateOf(page)).toHaveText(`Paused at line ${next} · Reset to edit`);
	await expect(litLine(page)).toHaveText(next === 1 ? 'while true:' : '    turn_right()');
	expect(await stepsRun(page)).toBe(steps + 1);

	await control(page, 'Reset').click();
	await expect(stateOf(page)).toHaveText('Ready');
	await expect(litLine(page)).toHaveCount(0);
});

test('An error that stops the program is in the console, and its click shows its line', async ({
	page
}) => {
	await writeCode(page, 'print("start")\nlet zero = 0\nprint(10 / zero)\n');
	// The cursor on the first line, away from the error.
	await lineOf(page, 1).click();
	await expect(cursorOf(page)).toHaveText(/^Ln 1, /);

	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(stateOf(page)).toHaveText('Error at line 3');
	const consolePanel = panelOf(page, 'Console');
	await expect(consolePanel).toContainText('start');
	const error = consolePanel.getByRole('button', { name: /^Ln 3 / });
	await expect(error).toContainText('ValueError: The program divided by zero.');

	await error.click();
	await expect(cursorOf(page)).toHaveText(/^Ln 3, /);
	await expect(codeOf(page)).toBeFocused();
});

test('An error of the console opens its entry of the manual, in amber, in the tab of the manual, the code keeping the keyboard', async ({
	page,
	context
}) => {
	await writeCode(page, 'let zero = 0\nprint(10 / zero)\n');
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(stateOf(page)).toHaveText('Error at line 2');
	const consolePanel = panelOf(page, 'Console');
	const error = consolePanel.getByRole('button', { name: /^Ln 2 / });
	const link = consolePanel.getByRole('link', {
		name: 'Read the manual (opens in another browser tab)'
	});
	await expect(link).toHaveAttribute('href', /\/manual\/errors#division-by-zero$/);
	await expect(link).toHaveAttribute('target', 'stepwise-manual');

	// Beside the button, which Tab reaches first: the button keeps its two sentences alone.
	await expect(error).toHaveAccessibleName(
		/^Ln 2 ValueError: The program divided by zero\. .* right\.$/
	);
	await error.focus();
	await page.keyboard.press('Tab');
	await expect(link).toBeFocused();

	// In the amber of a text, as a link of the manual, in the text under the pointer, the error lit
	// whole: Day Desk, the theme of a light browser.
	await expect(link).toHaveCSS('color', 'rgb(138, 90, 0)');
	await link.hover();
	await expect(link).toHaveCSS('color', 'rgb(27, 32, 40)');
	await expect(consolePanel.locator('.error')).toHaveCSS('background-color', 'rgb(211, 217, 225)');

	// A click beside the link, under the line of the error, still puts the cursor on its line.
	await lineOf(page, 1).click();
	const box = await link.boundingBox();
	if (!box) throw new Error('the link has no box');
	await page.mouse.click(box.x - 20, box.y + box.height / 2);
	await expect(cursorOf(page)).toHaveText(/^Ln 2, /);
	await expect(codeOf(page)).toBeFocused();

	const [manual] = await Promise.all([context.waitForEvent('page'), link.click()]);
	await expect(manual).toHaveURL(/\/manual\/errors#division-by-zero$/);
	await expect(manual.getByRole('heading', { level: 1 })).toHaveText('9. Errors');
	await expect(codeOf(page)).toBeFocused();
});

test('An error found before running links to its entry, and an error without one to the part of its family', async ({
	page
}) => {
	await writeCode(page, 'forwrd()\nbreak\n');
	await page.keyboard.press('ControlOrMeta+Enter');
	const links = panelOf(page, 'Console').getByRole('link');
	await expect(links).toHaveCount(2);
	expect(await links.evaluateAll((all) => all.map((link) => link.getAttribute('href')))).toEqual([
		expect.stringMatching(/\/manual\/errors#misspelled-name$/),
		expect.stringMatching(/\/manual\/errors#syntaxerror$/)
	]);
});
