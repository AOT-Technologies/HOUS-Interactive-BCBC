import { describe, expect, it } from 'vitest';
import { showPartSeeAlsoOnSectionPage } from './part-see-also';

// AOT: The Part "(See Note ...)" shows once, before the first Section, matching the printed Code.
describe('showPartSeeAlsoOnSectionPage', () => {
  const part = {
    children: [
      { id: 'part.sect1', type: 'section' },
      { id: 'part.sect2', type: 'section' },
      { id: 'part.appendix', type: 'part_appendix' },
    ],
  } as any;

  it('shows the Part note pointer on the first Section page', () => {
    expect(showPartSeeAlsoOnSectionPage(part, 'part.sect1', 'section')).toBe(true);
  });

  it('does not repeat it on the other Section pages', () => {
    expect(showPartSeeAlsoOnSectionPage(part, 'part.sect2', 'section')).toBe(false);
  });

  it('does not show it on a Subsection or Article page of the first Section', () => {
    expect(showPartSeeAlsoOnSectionPage(part, 'part.sect1', 'subsection')).toBe(false);
    expect(showPartSeeAlsoOnSectionPage(part, 'part.sect1', 'article')).toBe(false);
  });

  it('shows nothing without a Part or Section', () => {
    expect(showPartSeeAlsoOnSectionPage(undefined, 'part.sect1', 'section')).toBe(false);
    expect(showPartSeeAlsoOnSectionPage(part, undefined, 'section')).toBe(false);
  });
});
