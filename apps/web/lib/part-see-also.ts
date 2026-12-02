import type { NavigationNode } from '../stores/navigation-store';

// AOT: The Part "(See Note ...)" prints once, under the Part heading before its first Section, matching the printed Code.
/**
 * Whether a Section page shows its Part's "(See Note ...)" under the Part title:
 * only on the page of the Part's first Section, read as a whole Section (the Part page shows it too).
 */
export function showPartSeeAlsoOnSectionPage(
  part: Pick<NavigationNode, 'children'> | null | undefined,
  sectionId: string | undefined,
  mode: 'section' | 'subsection' | 'article' | string
): boolean {
  if (!part || !sectionId || mode !== 'section') return false;
  const firstSection = (part.children || []).find((child) => child.type === 'section');
  return firstSection?.id === sectionId;
}
