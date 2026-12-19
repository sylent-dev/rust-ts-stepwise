// The checks as the learner types (see Code editor in specs.md): the editor waits for the
// learner to stop typing, which needs a page and its clock.
import {
	codeOf,
	errorUnderlines,
	expect,
	openSandbox,
	test,
	underlineTip,
	writeCode
} from './test-support.ts';

test('A name mistyped is underlined a moment after the last key, and says why under the pointer, after its family', async ({
	page
}) => {
	await openSandbox(page);
	await writeCode(page, 'forward()\n');
	const waves = errorUnderlines(page);
	await expect(waves).toHaveCount(0);

	// A key every 100 ms: the check waits for half a second without a key.
	await codeOf(page).pressSequentially('forwrd()', { delay: 100 });
	expect(await waves.count()).toBe(0);
	await expect(waves).toHaveText('forwrd');

	await waves.hover();
	const tip = underlineTip(page);
	await expect(tip).toContainText('NameError: No function is named forwrd.');
	await expect(tip).toContainText('A call needs a function: a command, or one defined above it.');
});

test('The bubble of an error opens its entry of the manual, which the pointer reaches, the code keeping the keyboard', async ({
	page,
	context
}) => {
	await openSandbox(page);
	await writeCode(page, 'forwrd()\n');
	const wave = errorUnderlines(page);
	await expect(wave).toHaveText('forwrd');
	await wave.hover();
	const link = underlineTip(page).getByRole('link', {
		name: 'Read the manual (opens in another browser tab)'
	});
	await expect(link).toHaveAttribute('href', /\/manual\/errors#misspelled-name$/);
	await expect(link).toHaveAttribute('target', 'stepwise-manual');

	// The bubble stays as the pointer goes down to its link, in the amber of a text, the text under
	// the pointer: Day Desk, the theme of a light browser.
	await expect(link).toHaveCSS('color', 'rgb(138, 90, 0)');
	await link.hover();
	await expect(link).toHaveCSS('color', 'rgb(27, 32, 40)');
	const [manual] = await Promise.all([context.waitForEvent('page'), link.click()]);
	await expect(manual).toHaveURL(/\/manual\/errors#misspelled-name$/);
	await expect(codeOf(page)).toBeFocused();
});

test('The advice of a long line opens Short lines, in Conventions', async ({ page }) => {
	await openSandbox(page);
	await writeCode(page, `# ${'a'.repeat(84)}\n`);
	const dots = page.locator('.underline-long');
	await expect(dots).toHaveText('aaaaaa');
	await dots.hover();
	const tip = underlineTip(page);
	await expect(tip).toContainText('Lines of 80 characters at most are easier to read.');
	await expect(
		tip.getByRole('link', { name: 'Read the manual (opens in another browser tab)' })
	).toHaveAttribute('href', /\/manual\/conventions#short-lines$/);
});
