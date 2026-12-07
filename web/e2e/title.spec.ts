// The title screen (see Title screen in specs.md): the first screen, at `/`, with the name of
// Stepwise and one button, **Play** until the learner has opened a level, then **Continue**, both
// leading to the home screen, at `/levels`, whose name leads back; the gear opens the settings.
// Its scene plays each time it opens, except for a learner who asked for less motion; these tests
// ask for less motion, except those of the scene.
import {
	expect,
	expectTitleAtRest,
	openLevelWith,
	sceneRobot,
	test,
	titleScreen
} from './test-support.ts';

test.use({ reducedMotion: 'reduce' });

test('At the first visit, Play opens the home screen, from a click or the keyboard', async ({
	page
}) => {
	await page.goto('');
	await expect(page).toHaveTitle('Stepwise');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Stepwise');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/levels$/);
	await expect(page).toHaveTitle('All levels · Stepwise');

	await page.goto('');
	await page.getByRole('button', { name: 'Play' }).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('Once a level has been opened, the title screen says Continue', async ({ page }) => {
	await openLevelWith(page, 1, {});
	await page.goto('');
	await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Play' })).toHaveCount(0);
	await page.getByRole('button', { name: 'Continue' }).click();
	await expect(page).toHaveURL(/\/levels$/);
});

test('The core loads while the title shows, before Play', async ({ page }) => {
	const core = page.waitForRequest(/\.wasm$/);
	await page.goto('');
	await core;
});

test('The settings alone leave Play', async ({ page }) => {
	await page.goto('');
	await page.evaluate(() => {
		localStorage.setItem('stepwise.settings', JSON.stringify({ speed: 'instant', version: 1 }));
	});
	await page.reload();
	await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
});

test('The gear opens the settings', async ({ page }) => {
	await page.goto('');
	await page.getByRole('button', { name: 'Settings' }).click();
	await expect(page.getByRole('dialog', { name: 'Settings' })).toBeVisible();
});

test('The name of the home screen leads back to the title screen', async ({ page }) => {
	await page.goto('levels');
	await page.getByTitle('Title screen').click();
	await expect(page.getByRole('button', { name: 'Play' })).toBeVisible();
	await expect(page).toHaveTitle('Stepwise');
});

test('For a learner who asked for less motion, the screen is there at once, without its scene', async ({
	page
}) => {
	await page.goto('');
	await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
	await expect(sceneRobot(page)).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Play' })).toHaveCSS('opacity', '1');
});

test.describe('The scene', () => {
	test.use({ reducedMotion: 'no-preference' });

	test('plays as the screen opens, then leaves it at rest, Play there', async ({ page }) => {
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
		await expect(sceneRobot(page)).toBeVisible();
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played', { timeout: 6000 });
		await expectTitleAtRest(page);
	});

	test('leaves the whole name when a frame comes late, the robot far past it', async ({ page }) => {
		// The clock stopped before the page opens, so that the frames move only by hand: a pause
		// asked once the scene plays could come after the time it names.
		await page.clock.install({ time: 0 });
		await page.clock.pauseAt(1000);
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
		await page.clock.runFor(300);
		// The next frame comes 2.5 seconds later, as after a tab left a moment.
		await page.clock.fastForward(2500);
		await page.clock.resume();
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
		await expectTitleAtRest(page);
	});

	test('ends at once when the window changes its size', async ({ page }) => {
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
		await page.setViewportSize({ width: 1400, height: 800 });
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
		await expectTitleAtRest(page);
	});

	test('ends at once at a click, which never plays while Play is hidden', async ({ page }) => {
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
		// A click where Play is going to be, still hidden.
		await page.getByRole('button', { name: 'Play' }).click({ force: true });
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
		await expect(page).not.toHaveURL(/\/levels$/);
		await expectTitleAtRest(page);
		await page.getByRole('button', { name: 'Play' }).click();
		await expect(page).toHaveURL(/\/levels$/);
	});

	test('ends at once at a key, and Tab still reaches Play', async ({ page }) => {
		await page.goto('');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
		await page.keyboard.press('Tab');
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'played');
		await expect(page.getByRole('button', { name: 'Play' })).toBeFocused();
	});

	test('plays again each time the screen opens', async ({ page }) => {
		await page.goto('levels');
		await page.getByTitle('Title screen').click();
		await expect(titleScreen(page)).toHaveAttribute('data-scene', 'playing');
	});
});
