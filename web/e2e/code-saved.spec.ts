// The code saved in the browser and the starting code given back (see Code editor in specs.md):
// what the tests of Vitest hold of the storage, here with a page that reloads and a key that the
// learner holds down.
import {
	codeOf,
	codeText,
	cursorOf,
	expect,
	expectCode,
	holdKey,
	leanOn,
	menuName,
	openSandbox,
	test,
	writeCode
} from './test-support.ts';

test.beforeEach(async ({ page }) => {
	await openSandbox(page);
});

test('The code typed comes back after a reload', async ({ page }) => {
	await writeCode(page, 'forward()\nturn_right()\n');
	const typed = await codeText(page);

	await page.reload();
	await expect(codeOf(page)).toBeVisible();
	await expectCode(page, typed);
});

test('A long code opens scrolled to its cursor, at its end', async ({ page }) => {
	await writeCode(page, `${'turn_left()\n'.repeat(59)}turn_right()\n`);
	await page.reload();
	await expect(cursorOf(page)).toHaveText('Ln 61, Col 1');
	await expect(page.locator('.cm-line', { hasText: 'turn_right()' })).toBeInViewport();
});

test('Restore starting code restores on a new press of Enter, and leaves nothing to undo', async ({
	page
}) => {
	const starting = await codeText(page);
	await writeCode(page, 'forward()\n');
	const typed = await codeText(page);

	// Enter held down on the row opens the confirmation, on its action, which the repeats of the
	// key never press.
	await menuName(page, 'Level').click();
	await page.keyboard.press('ArrowUp');
	await expect(page.getByRole('menuitem', { name: 'Restore starting code…' })).toBeFocused();
	await holdKey(page, 'Enter');
	const confirmation = page.getByRole('alertdialog', {
		name: 'Restore the starting code of the sandbox?'
	});
	const action = confirmation.getByRole('button', { name: 'Restore starting code' });
	await expect(action).toBeFocused();
	expect(await codeText(page)).toBe(typed);

	// A new press restores once let go: while it stays down, nothing happens.
	await leanOn(page, 'Enter');
	await expect(confirmation).toBeVisible();
	expect(await codeText(page)).toBe(typed);
	await page.keyboard.up('Enter');
	await expect(confirmation).toBeHidden();
	await expectCode(page, starting);
	await expect(codeOf(page)).toBeFocused();
	// The cursor at the end of the starting code, where the learner writes next.
	await expect(cursorOf(page)).toHaveText(`Ln ${String(starting.split('\n').length)}, Col 1`);

	// The code that was replaced can't come back.
	await page.keyboard.press('ControlOrMeta+Z');
	expect(await codeText(page)).toBe(starting);
	await menuName(page, 'Edit').click();
	await expect(page.getByRole('menuitem', { name: /^Undo/ })).toHaveAttribute(
		'aria-disabled',
		'true'
	);
});
