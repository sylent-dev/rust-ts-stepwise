// The manual of the website: its sections in their order, each a Markdown file of `web/manual/en/`
// named after the section, as its address names it (see Manual in specs.md and in
// docs/technical-choices.md).

import { t } from '#lib/i18n.ts';
import { markdownParser, readSection } from './read-section.ts';
import type { ManualSection } from './manual-section.ts';

/**
 * The sections in their order, by their names: the name of the file of each, and its address
 * (`/manual/commands`).
 */
export const SECTION_NAMES = [
	'your-first-program',
	'commands',
	'indentation-and-blocks',
	'conditions',
	'loops',
	'variables',
	'functions',
	'conventions',
	'errors',
	'the-map'
] as const;

/** The name of a section. */
export type SectionName = (typeof SECTION_NAMES)[number];

/** Whether `name` is the name of a section, as an address may hold anything. */
export function isSectionName(name: string): name is SectionName {
	return SECTION_NAMES.some((section) => section === name);
}

/** A section of the manual with its place among the others. */
export interface Section {
	readonly name: SectionName;
	/** Its number, from 1, as the list of the sections writes it before its title. */
	readonly number: number;
	readonly text: ManualSection;
}

/**
 * The name of a section, as the list of the sections, the title of its page and the search write
 * it: `2. Commands`.
 */
export function sectionTitle({ number, text }: Section): string {
	return t('manual-section-title', { number, title: text.title });
}

/** The files of a folder of the manual as Vite lists them: a way to read each, by its path. */
export type ManualFiles = Record<string, () => Promise<string>>;

/** The way to read the file of the section `name` among `files`. */
function fileOf(files: ManualFiles, name: string): () => Promise<string> {
	const file = Object.entries(files).find(([path]) => path.endsWith(`/${name}.md`))?.[1];
	return file ?? (() => Promise.reject(new Error(`manual: no file ${name}.md`)));
}

/**
 * Reads every section of `files`, in their order, the parser and the files fetched together. It
 * fails for a file that is missing or that the manual can't read (`readSection`), and the page says
 * so.
 */
export async function readManual(files: ManualFiles): Promise<Section[]> {
	const [parse, texts] = await Promise.all([
		markdownParser(),
		Promise.all(
			SECTION_NAMES.map(async (name) => ({ name, markdown: await fileOf(files, name)() }))
		)
	]);
	return texts.map(({ name, markdown }, index) => ({
		name,
		number: index + 1,
		text: readSection(name, markdown, parse)
	}));
}

// For Vite, a pattern that starts with `/` starts at the root of `web/`: the folder
// `web/manual/en/`, not the addresses `/manual/…` of the website.
const english = import.meta.glob<string>('/manual/en/*.md', { query: '?raw', import: 'default' });

/** The manual once read, or being read. */
let reading: Promise<readonly Section[]> | undefined;

/** The sections of the manual, in their order: read once, the first time a page asks. */
export function loadManual(): Promise<readonly Section[]> {
	reading ??= readManual(english);
	return reading;
}
