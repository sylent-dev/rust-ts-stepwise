// The script of `src/app.html` that watches the application start, and shows a message of the
// page when it can't (see Error handling in specs.md). It runs before the application and can't
// share its code: these tests run it in a browser made for them.

import { describe, expect, it } from 'vitest';
import page from '../../app.html?raw';
import { pageScripts, runPageScript } from './test-support.ts';

/** The scripts written in the page itself; this one hands `stepwisePage` to the application. */
const script = pageScripts(page).find((text) => text.includes('stepwisePage')) ?? '';

/** The attributes of an element, by their names alone, as much of them as the script uses. */
function attributes() {
	const names = new Set<string>();
	return {
		setAttribute: (name: string) => void names.add(name),
		removeAttribute: (name: string) => void names.delete(name),
		has: (name: string) => names.has(name)
	};
}

/**
 * A text of a message, written in each of `languages`, English first, a span for each, as the
 * page is filled (lib/page/page-fill.ts); `unreadable`, a text that the script can't search,
 * as an error of the browser would leave it.
 */
function textIn(languages: readonly string[], unreadable = false) {
	const spans = languages.map((language) => ({ language, ...attributes() }));
	return {
		children: spans,
		querySelector: (selector: string) => {
			if (unreadable) throw new TypeError('The text can’t be searched.');
			return spans.find(({ language }) => selector === `[lang="${language}"]`) ?? null;
		},
		/** The languages that show, the others hidden. */
		get shown() {
			return spans.filter((span) => !span.has('hidden')).map(({ language }) => language);
		}
	};
}

/** An element of the page, as much of it as the script uses, holding `texts`. */
function element(texts: ReturnType<typeof textIn>[] = []) {
	return {
		...attributes(),
		querySelectorAll: (selector: string) => (selector === '.page-texts' ? texts : []),
		textContent: '',
		onclick: () => {}
	};
}

interface Options {
	/** Whether the browser has WebAssembly. */
	webAssembly?: boolean;
	/** Where the files of the website are, as a link of the page resolves it. */
	home?: { host: string; pathname: string };
	/** The language of the page, which its script gave it. */
	language?: string;
	/** The languages that each text of the two messages is written in. */
	written?: readonly string[];
	/** Whether the texts of the messages can't be searched. */
	unreadable?: boolean;
}

/** A failure as the browser hands it to the page. */
type Reason = { name: string; message: string } | undefined;

/** Opens the page in a browser made for the test, up to the end of its script. */
function openPage({
	webAssembly = true,
	home = { host: 'stepwise.example', pathname: '/' },
	language = 'en',
	written = ['en'],
	unreadable = false
}: Options = {}) {
	const text = () => textIn(written, unreadable);
	const texts = {
		old: [text(), text()],
		failed: [text(), text(), text()]
	};
	const elements: Record<string, ReturnType<typeof element>> = {
		'page-old': element(texts.old),
		'page-failed': element(texts.failed),
		'page-address': element(),
		'page-retry': element()
	};
	// The two messages are written hidden.
	elements['page-old']?.setAttribute('hidden');
	elements['page-failed']?.setAttribute('hidden');

	const listeners: Record<string, (event: { error?: Reason; reason?: Reason }) => void> = {};
	const timers = new Map<number, { callback: () => void; delay: number }>();
	let reloads = 0;

	const window: {
		addEventListener: (type: string, listener: (typeof listeners)[string]) => void;
		stepwisePage?: { started(): void; failed(): void };
	} = {
		addEventListener: (type, listener) => {
			listeners[type] = listener;
		}
	};
	const browser = {
		window,
		document: {
			documentElement: { getAttribute: (name: string) => (name === 'lang' ? language : null) },
			getElementById: (id: string) => elements[id] ?? null,
			createElement: () => ({ href: '', ...home })
		},
		location: { reload: () => void (reloads += 1) },
		setTimeout: (callback: () => void, delay: number) => {
			timers.set(timers.size + 1, { callback, delay });
			return timers.size;
		},
		clearTimeout: (timer: number) => void timers.delete(timer),
		// Named even when it is missing: the script would find the one of Node.js otherwise.
		WebAssembly: webAssembly ? {} : undefined
	};
	runPageScript(script, browser);

	return {
		/** The message that shows: `old`, `failed`, or none. */
		get shown() {
			const names = ['old', 'failed'].filter((name) => !elements[`page-${name}`]?.has('hidden'));
			return names.join('+');
		},
		get address() {
			return elements['page-address']?.textContent;
		},
		/** The languages that each text of the two messages shows in. */
		get languages() {
			return [...texts.old, ...texts.failed].map((text) => text.shown);
		},
		get reloads() {
			return reloads;
		},
		/** The delays the page waits for, in milliseconds. */
		get waits() {
			return [...timers.values()].map(({ delay }) => delay);
		},
		/** The browser reads the rest of the page: the application comes after the script. */
		readApplication() {
			const application = element();
			elements['page-application'] = application;
			return application;
		},
		error: (reason: Reason) => listeners.error?.({ error: reason }),
		rejection: (reason: Reason) => listeners.unhandledrejection?.({ reason }),
		/** Time passes: what the page waited for happens. */
		wait() {
			const pending = [...timers.values()];
			timers.clear();
			for (const { callback } of pending) callback();
		},
		started: () => window.stepwisePage?.started(),
		failed: () => window.stepwisePage?.failed(),
		retry: () => elements['page-retry']?.onclick()
	};
}

/** What each browser says of a file of the application that didn't come. */
const MISSING_FILE: [string, string][] = [
	['Chrome', 'Failed to fetch dynamically imported module: https://stepwise.example/_app/start.js'],
	['Firefox', 'error loading dynamically imported module: https://stepwise.example/_app/start.js'],
	['Safari', 'Importing a module script failed.']
];

const unreadable = { name: 'SyntaxError', message: "Unexpected token '?'" };

describe('the script that watches the application start', () => {
	it('is written for an old browser', () => {
		expect(script).not.toBe('');
		expect(script).not.toMatch(/=>|\b(const|let|class)\b|`|\?\.|\?\?|\.\.\.|catch\s*\{/);
	});

	it('shows no message while the application starts, nor once it runs', () => {
		const opened = openPage();
		expect(opened.shown).toBe('');
		opened.started();
		expect(opened.shown).toBe('');
		expect(opened.waits).toEqual([]);
	});

	it('says at once that a browser without WebAssembly is too old, whatever happens next', () => {
		const opened = openPage({ webAssembly: false });
		expect(opened.shown).toBe('old');
		const application = opened.readApplication();
		opened.started();
		opened.failed();
		expect(opened.shown).toBe('old');
		expect(application.has('inert')).toBe(true);
	});

	it.each(MISSING_FILE)(
		'says that Stepwise couldn’t load when a file doesn’t come in %s',
		(_, message) => {
			const opened = openPage();
			const application = opened.readApplication();
			opened.rejection({ name: 'TypeError', message });
			expect(opened.shown).toBe('failed');
			expect(application.has('inert')).toBe(true);
		}
	);

	it('takes its message away when the application runs after all', () => {
		const opened = openPage();
		const application = opened.readApplication();
		opened.rejection({ name: 'TypeError', message: MISSING_FILE[0]?.[1] ?? '' });
		opened.started();
		expect(opened.shown).toBe('');
		expect(application.has('inert')).toBe(false);
	});

	it('waits 3 seconds after an error, then says that the browser is too old', () => {
		const opened = openPage();
		opened.rejection(unreadable);
		expect(opened.shown).toBe('');
		expect(opened.waits).toEqual([3000]);
		opened.wait();
		expect(opened.shown).toBe('old');
	});

	it('waits once, however many errors follow', () => {
		const opened = openPage();
		opened.error(unreadable);
		opened.error(undefined);
		opened.rejection({ name: 'TypeError', message: 'undefined is not a function' });
		expect(opened.waits).toEqual([3000]);
	});

	it('says nothing when the application starts within those 3 seconds', () => {
		const opened = openPage();
		opened.error({ name: 'Error', message: 'an extension of the browser' });
		opened.started();
		expect(opened.waits).toEqual([]);
		opened.wait();
		expect(opened.shown).toBe('');
	});

	it('ignores what goes wrong once the application runs', () => {
		const opened = openPage();
		opened.started();
		opened.error(unreadable);
		opened.rejection({ name: 'TypeError', message: MISSING_FILE[0]?.[1] ?? '' });
		expect(opened.waits).toEqual([]);
		expect(opened.shown).toBe('');
	});

	it('keeps the message of a file that didn’t come when the wait ends', () => {
		const opened = openPage();
		opened.error(unreadable);
		opened.rejection({ name: 'TypeError', message: MISSING_FILE[1]?.[1] ?? '' });
		opened.wait();
		expect(opened.shown).toBe('failed');
	});

	it('takes the message of a browser too old away when the application starts late', () => {
		const opened = openPage();
		opened.error(unreadable);
		opened.wait();
		opened.started();
		expect(opened.shown).toBe('');
	});

	it('says that a file didn’t come even after it said that the browser is too old', () => {
		const opened = openPage();
		opened.error({ name: 'Error', message: 'an extension of the browser' });
		opened.wait();
		opened.rejection({ name: 'TypeError', message: MISSING_FILE[0]?.[1] ?? '' });
		expect(opened.shown).toBe('failed');
	});

	it('shows the message of a file that couldn’t load when the application asks for it', () => {
		const opened = openPage();
		const application = opened.readApplication();
		opened.started();
		opened.failed();
		expect(opened.shown).toBe('failed');
		expect(application.has('inert')).toBe(true);
	});

	// The page of an error asks for it before the root layout says that the application runs:
	// in Svelte, what a component holds is mounted before the component itself.
	it('keeps the message the application asked for, even before it says that it runs', () => {
		const opened = openPage();
		const application = opened.readApplication();
		opened.failed();
		opened.started();
		expect(opened.shown).toBe('failed');
		expect(application.has('inert')).toBe(true);
	});

	it.each([
		['stepwise.example', { host: 'stepwise.example', pathname: '/' }],
		['name.github.io/rust-ts-stepwise', { host: 'name.github.io', pathname: '/rust-ts-stepwise/' }]
	])('writes the address of the website, %s', (address, home) => {
		expect(openPage({ home }).address).toBe(address);
	});

	it('loads the page again at Try again', () => {
		const opened = openPage();
		opened.retry();
		expect(opened.reloads).toBe(1);
	});

	it.each(['en', 'fr'])(
		'keeps the texts of its messages in the language of the page, %s',
		(language) => {
			const opened = openPage({ language, written: ['en', 'fr'] });
			expect(opened.languages.flat()).toEqual(Array.from({ length: 5 }, () => language));
		}
	);

	it('keeps a text in English where the page speaks a language that doesn’t translate it yet', () => {
		const opened = openPage({ language: 'fr', written: ['en'] });
		expect(opened.languages.flat()).toEqual(Array.from({ length: 5 }, () => 'en'));
	});

	it('shows its messages in every language rather than none when their texts can’t be read', () => {
		const opened = openPage({ webAssembly: false, written: ['en', 'fr'], unreadable: true });
		expect(opened.shown).toBe('old');
		expect(opened.languages).toEqual(Array.from({ length: 5 }, () => ['en', 'fr']));
	});
});
