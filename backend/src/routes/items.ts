import { Router } from 'express';
import { createItem, deleteItem, listItems, toggleItem, updateItem } from '../db.js';

const router = Router();

type ItemPayload = {
  name?: unknown;
  quantity?: unknown;
  category?: unknown;
  completed?: unknown;
};

const asOptionalText = (value: unknown): string | null => {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  if (typeof value !== 'string') {
    throw new Error('Expected a text value.');
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

const parseName = (value: unknown): string => {
  if (typeof value !== 'string') {
    throw new Error('Name is required.');
  }

  const trimmed = value.trim();

  if (!trimmed) {
    throw new Error('Name is required.');
  }

  return trimmed;
};

const parseId = (rawId: string): number => {
  const id = Number(rawId);

  if (!Number.isInteger(id) || id < 1) {
    throw new Error('Invalid item id.');
  }

  return id;
};

router.get('/', (_req, res) => {
  res.json(listItems());
});

router.post('/', (req, res) => {
  try {
    const body = req.body as ItemPayload;
    const item = createItem({
      name: parseName(body.name),
      quantity: asOptionalText(body.quantity),
      category: asOptionalText(body.category),
    });

    res.status(201).json(item);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Invalid request body.' });
  }
});

router.put('/:id', (req, res) => {
  try {
    const body = req.body as ItemPayload;
    const id = parseId(req.params.id);
    const completed =
      body.completed === undefined
        ? undefined
        : typeof body.completed === 'boolean'
          ? body.completed
          : (() => {
              throw new Error('Completed must be a boolean.');
            })();

    const item = updateItem(id, {
      name: parseName(body.name),
      quantity: asOptionalText(body.quantity),
      category: asOptionalText(body.category),
      completed,
    });

    if (!item) {
      res.status(404).json({ error: 'Item not found.' });
      return;
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Invalid request body.' });
  }
});

router.patch('/:id/toggle', (req, res) => {
  try {
    const id = parseId(req.params.id);
    const item = toggleItem(id);

    if (!item) {
      res.status(404).json({ error: 'Item not found.' });
      return;
    }

    res.json(item);
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Invalid item id.' });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const id = parseId(req.params.id);
    const removed = deleteItem(id);

    if (!removed) {
      res.status(404).json({ error: 'Item not found.' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    res.status(400).json({ error: error instanceof Error ? error.message : 'Invalid item id.' });
  }
});

export default router;
