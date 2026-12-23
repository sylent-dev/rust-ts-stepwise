/* eslint-disable */
// @ts-nocheck -- temporary: records why the scroll of the manual stops in the CI.
import { test } from '@playwright/test';
const variants = {
	'as it is': {},
	'no address written': { noReplace: true },
	'address written later': { lateReplace: true },
	'no fill before': { oneFill: true },
	'waits 2 s first': { wait: 2000 },
	'opened without anchor': { noAnchor: true }
};
for (const [name, v] of Object.entries(variants)) {
	test(`trace ${name}`, async ({ page }) => {
		await page.addInitScript((v) => {
			window.log = [];
			const say = (x) => { const t = document.querySelector('main'); window.log.push(`${Math.round(performance.now())}:${x}:${t ? `${t.scrollTop}/${t.scrollHeight - t.clientHeight}` : '-'}`); };
			document.addEventListener('scroll', (e) => say(`scroll ${e.target.className ?? 'doc'}`), true);
			document.addEventListener('scrollend', (e) => say(`END ${e.target.className ?? 'doc'}`), true);
			for (const n of ['hashchange', 'popstate', 'focus', 'blur', 'resize']) addEventListener(n, () => say(n), true);
			addEventListener('keydown', (e) => say(`key ${e.key}`), true);
			for (const n of ['scrollIntoView', 'scrollTo', 'scroll', 'scrollBy']) { const was = Element.prototype[n]; Element.prototype[n] = function (...a) { say(`${n} on ${this.id || this.className} ${JSON.stringify(a)}`); return was.apply(this, a); }; }
			const top = Object.getOwnPropertyDescriptor(Element.prototype, 'scrollTop');
			Object.defineProperty(Element.prototype, 'scrollTop', { get() { return top.get.call(this); }, set(x) { say(`scrollTop= ${x} on ${this.className}`); top.set.call(this, x); } });
			const rep = history.replaceState.bind(history);
			history.replaceState = (a, b, c) => { say(`replaceState ${String(c)}`); if (v.noReplace && window.armed) return; if (v.lateReplace && window.armed) { setTimeout(() => rep(a, b, c), 1500); return; } rep(a, b, c); };
			const into = () => { const t = document.querySelector('main article'); if (!t) { setTimeout(into, 5); return; } new ResizeObserver(() => say(`article ${t.getBoundingClientRect().height}`)).observe(t); };
			into();
			document.fonts.addEventListener('loadingdone', () => say('fonts done'));
		}, v);
		await page.goto(v.noAnchor ? 'manual/loops' : 'manual/loops#break');
		const field = page.getByRole('combobox');
		await page.locator('#break').waitFor();
		if (v.noAnchor) await page.evaluate(() => { document.querySelector('main').scrollTop = 748; });
		if (v.wait) await page.waitForTimeout(v.wait);
		if (!v.oneFill) await field.fill('turn left');
		await field.fill('loop');
		await page.getByRole('option').first().waitFor();
		await page.evaluate(() => { window.armed = true; });
		await field.press('Enter');
		await page.waitForTimeout(2500);
		const top = await page.getByRole('main').evaluate((t) => t.scrollTop);
		const log = await page.evaluate(() => window.log);
		const from = log.findIndex((x) => x.includes('key Enter'));
		console.log(`@@ ${top === 0 ? 'FINE' : 'STUCK'} ${name} | ${top} | ${(top === 0 ? log.slice(from, from + 8) : log).join('  ')}`);
	});
}
