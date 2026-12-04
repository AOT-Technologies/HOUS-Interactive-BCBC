import { describe, expect, it } from 'vitest';
import {
  collectAddedNodeDates,
  markNavigationNodesWithEffectiveDates,
  navigationNodesInForce,
} from './navigation-dates';

const addedSubsection = {
  id: 'sub-2',
  type: 'subsection',
  title: 'Added Subsection',
  articles: [{ id: 'sub-2-art-1', type: 'article', title: 'Application' }],
  revisions: [
    { type: 'original', effective_date: '2024-03-08', title: '', articles: [] },
    { type: 'revision', effective_date: '2024-08-27', title: 'Added Subsection', articles: [] },
  ],
};

const raw = {
  volumes: [
    {
      divisions: [
        {
          parts: [
            {
              sections: [
                {
                  id: 'sec-1',
                  subsections: [
                    {
                      id: 'sub-1',
                      type: 'subsection',
                      title: 'Subsection',
                      articles: [
                        { id: 'sub-1-art-1', type: 'article', title: 'Kept' },
                        {
                          id: 'sub-1-art-2',
                          type: 'article',
                          title: 'Added Article',
                          revisions: [
                            { type: 'original', effective_date: '2024-03-08', title: '', content: [] },
                            { type: 'revision', effective_date: '2024-04-05', title: 'Added Article' },
                          ],
                        },
                        {
                          id: 'sub-1-art-3',
                          type: 'article',
                          title: 'Revised Article',
                          revisions: [
                            { type: 'original', effective_date: '2024-03-08', title: 'Old title' },
                            { type: 'revision', effective_date: '2024-04-05', title: 'Revised Article' },
                          ],
                        },
                      ],
                    },
                    addedSubsection,
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};

const tree = () => [
  {
    id: 'sec-1',
    children: [
      {
        id: 'sub-1',
        children: [{ id: 'sub-1-art-1' }, { id: 'sub-1-art-2' }, { id: 'sub-1-art-3' }],
      },
      { id: 'sub-2', children: [{ id: 'sub-2-art-1' }] },
    ],
  },
];

describe('collectAddedNodeDates', () => {
  it('dates only the nodes whose original is empty, with the date of the revision that added them', () => {
    const dates = collectAddedNodeDates(raw);
    expect(Object.fromEntries(dates)).toEqual({ 'sub-1-art-2': '2024-04-05', 'sub-2': '2024-08-27' });
  });
});

describe('markNavigationNodesWithEffectiveDates', () => {
  it('gives the added nodes the date they come into force and leaves the others alone', () => {
    const marked = markNavigationNodesWithEffectiveDates(tree(), collectAddedNodeDates(raw));
    const [section] = marked;
    expect(section.children![0].children!.map((n: any) => n.effective_from)).toEqual([undefined, '2024-04-05', undefined]);
    expect((section.children![1] as any).effective_from).toBe('2024-08-27');
    expect((section as any).effective_from).toBeUndefined();
  });
});

describe('navigationNodesInForce', () => {
  const marked = () => markNavigationNodesWithEffectiveDates(tree(), collectAddedNodeDates(raw));
  const ids = (nodes: any[]): string[] => nodes.flatMap((n) => [n.id, ...ids(n.children || [])]);

  it('leaves out nodes, and their children, before the date they come into force', () => {
    expect(ids(navigationNodesInForce(marked(), '2024-03-08'))).toEqual(['sec-1', 'sub-1', 'sub-1-art-1', 'sub-1-art-3']);
    expect(ids(navigationNodesInForce(marked(), '2024-05-24'))).toEqual([
      'sec-1', 'sub-1', 'sub-1-art-1', 'sub-1-art-2', 'sub-1-art-3',
    ]);
  });

  it('keeps every node from the date it comes into force, and when no date is chosen', () => {
    const all = ['sec-1', 'sub-1', 'sub-1-art-1', 'sub-1-art-2', 'sub-1-art-3', 'sub-2', 'sub-2-art-1'];
    expect(ids(navigationNodesInForce(marked(), '2024-08-27'))).toEqual(all);
    expect(ids(navigationNodesInForce(marked(), null))).toEqual(all);
  });

  it('returns the same tree when nothing is left out', () => {
    const nodes = marked();
    expect(navigationNodesInForce(nodes, '2025-06-16')).toBe(nodes);
  });
});
