import fs from 'node:fs/promises';
import path from 'node:path';
import { createInitialDatabaseState } from '../seed';
import type { DatabaseState } from '../types';

function getDbFilePath(): string {
  if (process.env.MEHMOZ_DATA_FILE?.trim()) {
    return path.resolve(process.env.MEHMOZ_DATA_FILE.trim());
  }
  if (process.env.VERCEL === '1') {
    return '/tmp/mehmoz-db.json';
  }
  return path.join(process.cwd(), '.data', 'mehmoz-db.json');
}

let writeQueue: Promise<unknown> = Promise.resolve();

async function ensureState(): Promise<DatabaseState> {
  const filePath = getDbFilePath();
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseState;
    if (parsed && parsed.settings && Array.isArray(parsed.menu) && Array.isArray(parsed.orders)) {
      return parsed;
    }
  } catch {
    // Initialize fresh seed state
  }

  const initial = createInitialDatabaseState();
  await persistState(initial);
  return initial;
}

async function persistState(state: DatabaseState): Promise<void> {
  const filePath = getDbFilePath();
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tmpPath, filePath);
}

export async function readFileDb(): Promise<DatabaseState> {
  return ensureState();
}

export async function mutateFileDb<T>(
  mutator: (state: DatabaseState) => Promise<T> | T
): Promise<T> {
  const task = writeQueue.then(async () => {
    const state = await ensureState();
    const result = await mutator(state);
    await persistState(state);
    return result;
  });

  writeQueue = task.catch(() => undefined);
  return task;
}
