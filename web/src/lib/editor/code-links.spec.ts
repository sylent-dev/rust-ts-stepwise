import { describe, expect, it } from 'vitest';
import { type HeldKeys, holdsLinkKey } from './code-links.ts';

/** The keys of an event, none held but those named. */
function held(keys: Partial<HeldKeys>): HeldKeys {
	return { ctrlKey: false, metaKey: false, shiftKey: false, altKey: false, ...keys };
}

describe('holdsLinkKey', () => {
	it('is Ctrl alone, and Cmd alone on a computer of Apple', () => {
		expect(holdsLinkKey(held({ ctrlKey: true }), 'other')).toBe(true);
		expect(holdsLinkKey(held({ ctrlKey: true }), 'chromeos')).toBe(true);
		expect(holdsLinkKey(held({ metaKey: true }), 'mac')).toBe(true);
	});

	it('is not the key of the other kind of computer, where Ctrl and a click opens a menu', () => {
		expect(holdsLinkKey(held({ metaKey: true }), 'other')).toBe(false);
		expect(holdsLinkKey(held({ ctrlKey: true }), 'mac')).toBe(false);
		expect(holdsLinkKey(held({ ctrlKey: true, metaKey: true }), 'mac')).toBe(false);
	});

	it('is not the key with Shift, which selects up to the pointer, nor with Alt', () => {
		expect(holdsLinkKey(held({ ctrlKey: true, shiftKey: true }), 'other')).toBe(false);
		expect(holdsLinkKey(held({ ctrlKey: true, altKey: true }), 'other')).toBe(false);
		expect(holdsLinkKey(held({}), 'other')).toBe(false);
	});
});
