import type { RowCollection, WithId, Workspace, WorkspaceData } from '@/types/workspace';

const COLLECTIONS: readonly RowCollection[] = [
  'skuRows',
  'quickRows',
  'scenarios',
  'cpcRows',
  'diagAdsets',
];

let counter = 0;

export function withId<T extends object>(row: T): WithId<T> {
  counter += 1;
  return { ...row, id: `row-${counter}` };
}

export function hydrate(data: WorkspaceData): Workspace {
  const entries = COLLECTIONS.map((key) => [key, data[key].map((row) => withId(row))]);
  return { ...data, ...Object.fromEntries(entries) } as Workspace;
}

export function dehydrate(workspace: Workspace): WorkspaceData {
  const entries = COLLECTIONS.map((key) => [key, workspace[key].map(({ id: _id, ...row }) => row)]);
  return { ...workspace, ...Object.fromEntries(entries) } as WorkspaceData;
}
