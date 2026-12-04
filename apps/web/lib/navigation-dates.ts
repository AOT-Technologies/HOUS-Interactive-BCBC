export interface DatedNavigationNode {
  id: string;
  effective_from?: string;
  children?: DatedNavigationNode[];
}

const REVISION_META_KEYS = new Set([
  'type',
  'effective_date',
  'revision_id',
  'revision_type',
  'sequence',
  'status',
  'change_summary',
  'note',
]);

function isEmptyValue(value: unknown): boolean {
  return value === '' || value == null || (Array.isArray(value) && value.length === 0);
}

function dateAddedByLaterRevision(node: Record<string, unknown>): string | undefined {
  const revisions = node.revisions;
  if (!Array.isArray(revisions) || revisions.length < 2) return undefined;
  const sorted = [...revisions].sort((a, b) =>
    String(a?.effective_date || '').localeCompare(String(b?.effective_date || ''))
  );
  const [original, ...later] = sorted;
  if (!original || original.type !== 'original' || original.deleted) return undefined;
  const emptyOriginal = Object.entries(original).every(
    ([key, value]) => REVISION_META_KEYS.has(key) || isEmptyValue(value)
  );
  if (!emptyOriginal) return undefined;
  const added = later.find((revision) => !revision?.deleted && revision?.effective_date);
  return added ? String(added.effective_date) : undefined;
}

export function collectAddedNodeDates(raw: unknown): Map<string, string> {
  const dates = new Map<string, string>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== 'object') return;
    const node = value as Record<string, unknown>;
    if (typeof node.id === 'string' && !dates.has(node.id)) {
      const date = dateAddedByLaterRevision(node);
      if (date) dates.set(node.id, date);
    }
    Object.values(node).forEach(visit);
  };
  visit(raw);
  return dates;
}

export function markNavigationNodesWithEffectiveDates<T extends DatedNavigationNode>(
  nodes: T[],
  dates: Map<string, string>
): T[] {
  return nodes.map((node) => {
    const date = dates.get(node.id);
    const children = node.children
      ? markNavigationNodesWithEffectiveDates(node.children as T[], dates)
      : undefined;
    return {
      ...node,
      ...(date ? { effective_from: date } : {}),
      ...(children ? { children } : {}),
    };
  });
}

export function navigationNodesInForce<T extends DatedNavigationNode>(
  nodes: T[],
  date?: string | null
): T[] {
  if (!date) return nodes;
  let changed = false;
  const kept: T[] = [];
  for (const node of nodes) {
    if (node.effective_from && node.effective_from > date) {
      changed = true;
      continue;
    }
    if (node.children && node.children.length > 0) {
      const children = navigationNodesInForce(node.children as T[], date);
      if (children !== node.children) {
        changed = true;
        kept.push({ ...node, children });
        continue;
      }
    }
    kept.push(node);
  }
  return changed ? kept : nodes;
}
