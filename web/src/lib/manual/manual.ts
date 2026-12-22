// The manual of the website: its sections in their order, each a Markdown file of the folder of its
// language, `web/manual/<language>/`, named after the section, as its address names it (see Manual
// in specs.md and in docs/technical-choices.md). A section that a language doesn't translate yet
// is read in English.

import { LANGUAGE, t, type Language } from '#lib/i18n.ts';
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
	/**
	 * The language its file is written in: the one of the page, or English for a section that the
	 * language doesn't translate yet, which the page marks so that a screen reader reads it in
	 * English.
	 */
	readonly language: Language;
	readonly text: ManualSection;
}

/**
 * The name of a section, as the list of the sections, the title of its page and the search write
 * it: `2. Commands`.
 */
export function sectionTitle({ number, text }: Section): string {
	return t('manual-section-title', { number, title: text.title });
}

/**
 * The files of the manual as Vite lists them, those of every language: a way to read each, by its
 * path (`/manual/fr/loops.md`).
 */
export type ManualFiles = Readonly<Record<string, () => Promise<string>>>;

/**
 * The file of the section `name` among `files` in `language`, or else in English, with the
 * language it is written in.
 */
function fileOf(
	files: ManualFiles,
	language: Language,
	name: string
): { language: Language; read: () => Promise<string> } {
	for (const one of new Set<Language>([language, 'en'])) {
		const read = files[`/manual/${one}/${name}.md`];
		if (read) return { language: one, read };
	}
	return { language, read: () => Promise.reject(new Error(`manual: no file ${name}.md`)) };
}

/**
 * Reads every section of `files` in `language`, in their order, the parser and the files fetched
 * together: the file of a section in that language, or else in English. It fails for a section
 * without a file, or one that the manual can't read (`readSection`), and the page says so.
 */
export async function readManual(files: ManualFiles, language: Language): Promise<Section[]> {
	const [parse, texts] = await Promise.all([
		markdownParser(),
		Promise.all(
			SECTION_NAMES.map(async (name) => {
				const file = fileOf(files, language, name);
				return { name, language: file.language, markdown: await file.read() };
			})
		)
	]);
	return texts.map(({ name, language: written, markdown }, index) => ({
		name,
		number: index + 1,
		language: written,
		text: readSection(name, markdown, parse)
	}));
}

// For Vite, a pattern that starts with `/` starts at the root of `web/`: the folders
// `web/manual/<language>/`, not the addresses `/manual/…` of the website. Each file loads only when
// it is read: a learner downloads the sections of their language, and English for those that it
// doesn't translate yet.
const files: ManualFiles = import.meta.glob<string>('/manual/*/*.md', {
	query: '?raw',
	import: 'default'
});

/** The manual of the website in `language`. */
export function websiteManual(language: Language): Promise<Section[]> {
	return readManual(files, language);
}

/** The manual once read, or being read. */
let reading: Promise<readonly Section[]> | undefined;

/**
 * The sections of the manual, in their order, in the language of the page: read once, the first
 * time a page asks.
 */
export function loadManual(): Promise<readonly Section[]> {
	reading ??= websiteManual(LANGUAGE);
	return reading;
}
