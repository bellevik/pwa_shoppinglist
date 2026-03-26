import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export type ShoppingItem = {
  id: number;
  name: string;
  quantity: string | null;
  category: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
};

type ShoppingItemRow = Omit<ShoppingItem, 'completed'> & {
  completed: number;
};

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dataDir = path.resolve(__dirname, '../data');
const databasePath = path.join(dataDir, 'shopping-list.db');

fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(databasePath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS shopping_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    quantity TEXT,
    category TEXT,
    completed INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  )
`);

const rowToItem = (row: ShoppingItemRow): ShoppingItem => ({
  ...row,
  completed: Boolean(row.completed),
});

export const listItems = (): ShoppingItem[] => {
  const rows = db
    .prepare(
      `SELECT id, name, quantity, category, completed, created_at, updated_at
       FROM shopping_items
       ORDER BY completed ASC, updated_at DESC, id DESC`
    )
    .all() as ShoppingItemRow[];

  return rows.map(rowToItem);
};

export const getItem = (id: number): ShoppingItem | undefined => {
  const row = db
    .prepare(
      `SELECT id, name, quantity, category, completed, created_at, updated_at
       FROM shopping_items
       WHERE id = ?`
    )
    .get(id) as ShoppingItemRow | undefined;

  return row ? rowToItem(row) : undefined;
};

export const createItem = (input: {
  name: string;
  quantity: string | null;
  category: string | null;
}): ShoppingItem => {
  const timestamp = new Date().toISOString();
  const result = db
    .prepare(
      `INSERT INTO shopping_items (name, quantity, category, completed, created_at, updated_at)
       VALUES (?, ?, ?, 0, ?, ?)`
    )
    .run(input.name, input.quantity, input.category, timestamp, timestamp);

  return getItem(Number(result.lastInsertRowid)) as ShoppingItem;
};

export const updateItem = (
  id: number,
  input: {
    name: string;
    quantity: string | null;
    category: string | null;
    completed?: boolean;
  }
): ShoppingItem | undefined => {
  const existing = getItem(id);

  if (!existing) {
    return undefined;
  }

  db.prepare(
    `UPDATE shopping_items
     SET name = ?, quantity = ?, category = ?, completed = ?, updated_at = ?
     WHERE id = ?`
  ).run(
    input.name,
    input.quantity,
    input.category,
    (input.completed ?? existing.completed) ? 1 : 0,
    new Date().toISOString(),
    id
  );

  return getItem(id);
};

export const toggleItem = (id: number): ShoppingItem | undefined => {
  const existing = getItem(id);

  if (!existing) {
    return undefined;
  }

  db.prepare(
    `UPDATE shopping_items
     SET completed = ?, updated_at = ?
     WHERE id = ?`
  ).run(existing.completed ? 0 : 1, new Date().toISOString(), id);

  return getItem(id);
};

export const deleteItem = (id: number): boolean => {
  const result = db.prepare('DELETE FROM shopping_items WHERE id = ?').run(id);
  return result.changes > 0;
};

export const getDatabasePath = (): string => databasePath;
