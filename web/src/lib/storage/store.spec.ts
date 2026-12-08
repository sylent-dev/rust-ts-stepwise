import { describe, expect, it, vi } from 'vitest';
import { keyOf, openStore, type Backend } from './store.ts';
import { memoryBackend } from './test-support.ts';

/** A storage that still reads what it holds, and refuses every save: it is full. */
function full(held: Record<string, string> = {}): Backend {
	return {
		...memoryBackend(held),
		setItem: () => {
			throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
		}
	};
}

/** The store of a storage, with the calls that report a refusal. */
function open(backend: Backend) {
	const onRefused = vi.fn();
	return { store: openStore(() => backend, onRefused), onRefused };
}

describe('keyOf', () => {
	it('starts every key with the name of Stepwise', () => {
		expect(keyOf('settings')).toBe('stepwise.settings');
	});
});

describe('a store', () => {
	it('reads back the fields it saved, under the key of their name', () => {
		const backend = memoryBackend();
		const { store, onRefused } = open(backend);
		store.write('settings', 1, { theme: 'night-desk' });
		expect(store.read('settings', 1)).toEqual({ theme: 'night-desk', version: 1 });
		expect(Object.keys(backend.held)).toEqual(['stepwise.settings']);
		expect(onRefused).not.toHaveBeenCalled();
	});

	it('keeps the version it is given, whatever the fields say', () => {
		const { store } = open(memoryBackend());
		store.write('settings', 2, { version: 7 });
		expect(store.read('settings', 2)).toEqual({ version: 2 });
	});

	it('saves over an older version, and never over a newer one', () => {
		const backend = memoryBackend({ 'stepwise.code': '{"levels":{},"version":1}' });
		const { store, onRefused } = open(backend);
		store.write('code', 2, { levels: { first: 'forward()' } });
		expect(store.read('code', 2)).toEqual({ levels: { first: 'forward()' }, version: 2 });
		store.write('code', 1, { levels: {} });
		expect(store.read('code', 2)).toEqual({ levels: { first: 'forward()' }, version: 2 });
		expect(onRefused).not.toHaveBeenCalled();
	});

	it.each([
		['damaged', '{"levels":{'],
		['without a version', '{"levels":{}}'],
		['of a version that is no number', '{"levels":{},"version":"3"}']
	])('saves over what can’t be read: %s', (_, held) => {
		const backend = memoryBackend({ 'stepwise.code': held });
		open(backend).store.write('code', 1, { levels: {} });
		expect(backend.held['stepwise.code']).toBe('{"levels":{},"version":1}');
	});

	it('leaves nothing behind when it opens', () => {
		const backend = memoryBackend();
		open(backend);
		expect(backend.held).toEqual({});
	});

	it('reads nothing where nothing was saved', () => {
		expect(open(memoryBackend()).store.read('settings', 1)).toBeUndefined();
	});

	it('ignores what was saved with another version, and leaves it there', () => {
		const backend = memoryBackend({ 'stepwise.settings': '{"theme":"night-desk","version":2}' });
		expect(open(backend).store.read('settings', 1)).toBeUndefined();
		expect(backend.held['stepwise.settings']).toBe('{"theme":"night-desk","version":2}');
	});

	it.each([
		['damaged', '{"theme":"night-de'],
		['empty', ''],
		['a text', '"night-desk"'],
		['a list', '[1]'],
		['nothing', 'null'],
		['without version', '{"theme":"night-desk"}'],
		['with a version that is a text', '{"theme":"night-desk","version":"1"}']
	])('ignores a value that is %s', (_, value) => {
		const { store, onRefused } = open(memoryBackend({ 'stepwise.settings': value }));
		expect(store.read('settings', 1)).toBeUndefined();
		expect(onRefused).not.toHaveBeenCalled();
	});

	it('removes what is saved under a name, whatever its version, and that alone', () => {
		const backend = memoryBackend({
			'stepwise.code': '{"levels":{},"version":7}',
			'stepwise.settings': '{"theme":"night-desk","version":1}'
		});
		const { store, onRefused } = open(backend);
		store.remove('code');
		expect(backend.held).toEqual({ 'stepwise.settings': '{"theme":"night-desk","version":1}' });
		// Nothing saved under a name: nothing to remove, and nothing said.
		store.remove('code');
		expect(Object.keys(backend.held)).toEqual(['stepwise.settings']);
		expect(onRefused).not.toHaveBeenCalled();
	});

	it('replaces what it couldn’t read at the next save', () => {
		const { store } = open(memoryBackend({ 'stepwise.settings': '{"theme":"night-de' }));
		store.write('settings', 1, { theme: 'day-desk' });
		expect(store.read('settings', 1)).toEqual({ theme: 'day-desk', version: 1 });
	});
});

describe('a store whose browser refuses to save', () => {
	it('reports a storage that the browser doesn’t hand, reads nothing and saves nothing', () => {
		const onRefused = vi.fn();
		const store = openStore(() => {
			throw new DOMException('The operation is insecure.', 'SecurityError');
		}, onRefused);
		expect(onRefused).toHaveBeenCalledOnce();
		expect(store.read('settings', 1)).toBeUndefined();
		store.write('settings', 1, { theme: 'night-desk' });
		expect(store.read('settings', 1)).toBeUndefined();
		store.remove('settings');
		// Reported once, when it opened: a save or a removal says nothing more.
		expect(onRefused).toHaveBeenCalledOnce();
	});

	it('reports a browser without storage', () => {
		const onRefused = vi.fn();
		// eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- a browser without storage hands `null` where its types promise one
		const store = openStore(() => null as unknown as Backend, onRefused);
		expect(onRefused).toHaveBeenCalledOnce();
		expect(store.read('settings', 1)).toBeUndefined();
		store.write('settings', 1, {});
		store.remove('settings');
		expect(onRefused).toHaveBeenCalledOnce();
	});

	it('reports a storage already full as it opens, and still reads what it holds', () => {
		const { store, onRefused } = open(
			full({ 'stepwise.settings': '{"theme":"night-desk","version":1}' })
		);
		expect(onRefused).toHaveBeenCalledOnce();
		expect(store.read('settings', 1)).toEqual({ theme: 'night-desk', version: 1 });
	});

	it('reports a removal that the browser refuses', () => {
		const backend = memoryBackend({ 'stepwise.progress': '{"levels":{},"version":1}' });
		const { store, onRefused } = open(backend);
		backend.removeItem = () => {
			throw new DOMException('The operation is insecure.', 'SecurityError');
		};
		store.remove('progress');
		expect(onRefused).toHaveBeenCalledOnce();
	});

	it('reports the first save that fails, when the storage fills up during a visit', () => {
		const backend = memoryBackend();
		const { store, onRefused } = open(backend);
		backend.setItem = () => {
			throw new DOMException('The quota has been exceeded.', 'QuotaExceededError');
		};
		expect(onRefused).not.toHaveBeenCalled();
		store.write('settings', 1, { theme: 'night-desk' });
		expect(onRefused).toHaveBeenCalledOnce();
		expect(store.read('settings', 1)).toBeUndefined();
	});

	it('reads nothing from a storage that throws when it is read', () => {
		const backend: Backend = {
			...memoryBackend(),
			getItem: () => {
				throw new DOMException('The operation is insecure.', 'SecurityError');
			}
		};
		expect(open(backend).store.read('settings', 1)).toBeUndefined();
	});
});
