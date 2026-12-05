import { describe, expect, it } from 'vitest';
import { releasedEnter, type KeyPress } from './release-enter.ts';

/** A press of `key`, which counts what asked the browser not to act. */
function press(key: string, repeat = false): KeyPress & { prevented: number } {
	return {
		key,
		repeat,
		prevented: 0,
		preventDefault() {
			this.prevented += 1;
		}
	};
}

/** The handlers, and how many times they acted. */
function handlers() {
	const acted = { count: 0 };
	const enter = releasedEnter(() => {
		acted.count += 1;
	});
	return { enter, acted };
}

describe('releasedEnter', () => {
	it('acts once Enter is let go, after it went down on the button', () => {
		const { enter, acted } = handlers();
		const down = press('Enter');
		enter.onkeydown(down);
		expect(down.prevented).toBe(1);
		expect(acted.count).toBe(0);
		enter.onkeyup(press('Enter'));
		expect(acted.count).toBe(1);
	});

	it('does nothing for Enter held down before the button had the focus', () => {
		const { enter, acted } = handlers();
		enter.onfocus();
		enter.onkeydown(press('Enter', true));
		enter.onkeydown(press('Enter', true));
		enter.onkeyup(press('Enter'));
		expect(acted.count).toBe(0);
	});

	it('forgets a press when the button gets the focus again', () => {
		const { enter, acted } = handlers();
		enter.onkeydown(press('Enter'));
		enter.onfocus();
		enter.onkeyup(press('Enter'));
		expect(acted.count).toBe(0);
	});

	it('acts once per press', () => {
		const { enter, acted } = handlers();
		enter.onkeydown(press('Enter'));
		enter.onkeydown(press('Enter', true));
		enter.onkeyup(press('Enter'));
		enter.onkeyup(press('Enter'));
		expect(acted.count).toBe(1);
	});

	it('keeps a repeat of Space from acting, and leaves the other keys alone', () => {
		const { enter, acted } = handlers();
		const repeat = press(' ', true);
		enter.onkeydown(repeat);
		expect(repeat.prevented).toBe(1);
		const first = press(' ');
		enter.onkeydown(first);
		const tab = press('Tab');
		enter.onkeydown(tab);
		expect(first.prevented + tab.prevented).toBe(0);
		enter.onkeyup(press(' '));
		expect(acted.count).toBe(0);
	});
});
