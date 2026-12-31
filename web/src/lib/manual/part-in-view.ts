// The part of a section that a block of text shows, as the learner scrolls it: marked in the column
// of the sections of the page, and in the menu of its section in the drawer (see Manual in specs.md).

/**
 * The anchor of the part in view in `block`, a text of the manual that scrolls: the last one whose
 * heading has gone up past the first third of the block, or the last one once the block is
 * scrolled to its end; nothing while the text is still before its first heading.
 */
export function partInView(block: HTMLElement): string | undefined {
	const headings = [...block.querySelectorAll<HTMLElement>('h2[id]')];
	const atEnd = block.scrollTop + block.clientHeight >= block.scrollHeight - 2;
	if (atEnd) return headings.at(-1)?.id;
	const line = block.getBoundingClientRect().top + block.clientHeight / 3;
	return headings.filter((heading) => heading.getBoundingClientRect().top <= line).at(-1)?.id;
}
