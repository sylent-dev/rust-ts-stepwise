import { afterEach, describe, expect, it, vi } from 'vitest';
import { audioAllowed, pageAudio } from './page-audio.ts';

describe('the audio of the page', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('is allowed once the learner has pressed something on the page, not before', () => {
		vi.stubGlobal('navigator', { userActivation: { hasBeenActive: false } });
		expect(audioAllowed()).toBe(false);
		vi.stubGlobal('navigator', { userActivation: { hasBeenActive: true } });
		expect(audioAllowed()).toBe(true);
	});

	it('is allowed before a press where the browser says so', () => {
		const policy = (allowed: string) => ({
			userActivation: { hasBeenActive: false },
			getAutoplayPolicy: () => allowed
		});
		vi.stubGlobal('navigator', policy('allowed'));
		expect(audioAllowed()).toBe(true);
		vi.stubGlobal('navigator', policy('disallowed'));
		expect(audioAllowed()).toBe(false);
	});

	it('is allowed where the browser can’t tell: its context sleeps until the first press', () => {
		vi.stubGlobal('navigator', {});
		expect(audioAllowed()).toBe(true);
	});

	it('is one context, made at the first call, for the sounds and the music', () => {
		const made: object[] = [];
		vi.stubGlobal(
			'AudioContext',
			class {
				readonly state = 'suspended';

				constructor() {
					made.push(this);
				}
			}
		);
		const context = pageAudio();
		expect(context).toBeDefined();
		expect(pageAudio()).toBe(context);
		expect(made).toEqual([context]);
	});
});
