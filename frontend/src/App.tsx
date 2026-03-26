import { useEffect, useMemo, useState } from 'react';
import { AddItemForm } from './components/AddItemForm';
import { EmptyState } from './components/EmptyState';
import { SectionHeader } from './components/SectionHeader';
import { ShoppingItemCard } from './components/ShoppingItemCard';
import { createItem, fetchItems, removeItem, toggleItem, updateItem } from './lib/api';
import type { ItemFormValues, ShoppingItem } from './types';

const CACHE_KEY = 'soft-cart-items-cache';

function App() {
  const [items, setItems] = useState<ShoppingItem[]>(() => {
    const cached = localStorage.getItem(CACHE_KEY);

    if (!cached) {
      return [];
    }

    try {
      return JSON.parse(cached) as ShoppingItem[];
    } catch {
      return [];
    }
  });
  const [busyId, setBusyId] = useState<number | 'new' | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('Loading the latest list...');
  const [usingCachedData, setUsingCachedData] = useState(false);

  const refreshItems = async () => {
    try {
      const nextItems = await fetchItems();
      setItems(nextItems);
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextItems));
      setError('');
      setStatus('Synced with your Mac Mini.');
      setUsingCachedData(false);
    } catch (requestError) {
      setStatus('Showing the last saved view. Changes need the local server.');
      setUsingCachedData(true);
      setError(requestError instanceof Error ? requestError.message : 'Could not reach the backend.');
    }
  };

  useEffect(() => {
    void refreshItems();
  }, []);

  const activeItems = useMemo(() => items.filter((item) => !item.completed), [items]);
  const completedItems = useMemo(() => items.filter((item) => item.completed), [items]);

  const handleCreate = async (values: ItemFormValues) => {
    setBusyId('new');

    try {
      const created = await createItem(values);
      const nextItems = [created, ...items];
      setItems(nextItems);
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextItems));
      setError('');
      setStatus('Saved and synced.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not create item.');
    } finally {
      setBusyId(null);
    }
  };

  const replaceItem = (updated: ShoppingItem) => {
    const nextItems = items.map((item) => (item.id === updated.id ? updated : item));
    setItems(nextItems);
    localStorage.setItem(CACHE_KEY, JSON.stringify(nextItems));
  };

  const handleToggle = async (id: number) => {
    setBusyId(id);

    try {
      const updated = await toggleItem(id);
      replaceItem(updated);
      setStatus(updated.completed ? 'Marked as bought.' : 'Back on the active list.');
      setError('');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not update item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    setBusyId(id);

    try {
      await removeItem(id);
      const nextItems = items.filter((item) => item.id !== id);
      setItems(nextItems);
      localStorage.setItem(CACHE_KEY, JSON.stringify(nextItems));
      setError('');
      setStatus('Item deleted.');
      if (editingId === id) {
        setEditingId(null);
      }
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not delete item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveEdit = async (id: number, values: ItemFormValues, completed: boolean) => {
    setBusyId(id);

    try {
      const updated = await updateItem(id, { ...values, completed });
      replaceItem(updated);
      setEditingId(null);
      setError('');
      setStatus('Item updated.');
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Could not save item.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="app-shell">
      <div className="background-orb background-orb-left" />
      <div className="background-orb background-orb-right" />

      <section className="hero-card soft-panel">
        <p className="eyebrow">Soft Cart</p>
        <div className="hero-copy">
          <div>
            <h1>Your tactile little shopping ritual.</h1>
            <p>
              A soft neomorphic PWA with SQLite storage on your Mac Mini, ready for quick taps from the couch or the grocery aisle.
            </p>
          </div>
          <div className="hero-stats">
            <div>
              <strong>{activeItems.length}</strong>
              <span>Active</span>
            </div>
            <div>
              <strong>{completedItems.length}</strong>
              <span>Bought</span>
            </div>
          </div>
        </div>
        <div className="status-strip">
          <span className={`status-dot ${usingCachedData ? 'offline-dot' : ''}`} />
          <p>{status}</p>
        </div>
        {error ? <p className="banner-error">{error}</p> : null}
      </section>

      <AddItemForm busy={busyId === 'new'} submitLabel="Add item" onSubmit={handleCreate} />

      <section className="list-section">
        <SectionHeader
          title="Active list"
          description="Fresh tasks, pantry gaps, and small domestic victories."
          count={activeItems.length}
        />
        <div className="item-grid">
          {activeItems.length ? (
            activeItems.map((item) => (
              <ShoppingItemCard
                key={item.id}
                item={item}
                busy={busyId === item.id}
                editing={editingId === item.id}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onStartEdit={setEditingId}
                onCancelEdit={() => setEditingId(null)}
                onSaveEdit={handleSaveEdit}
              />
            ))
          ) : (
            <EmptyState
              title="The active list is delightfully empty"
              body="Add a few essentials and they will land here with their quantity and category tags."
            />
          )}
        </div>
      </section>

      <section className="list-section">
        <SectionHeader
          title="Bought already"
          description="Completed picks stay around until you decide to remove them."
          count={completedItems.length}
        />
        <div className="item-grid">
          {completedItems.length ? (
            completedItems.map((item) => (
              <ShoppingItemCard
                key={item.id}
                item={item}
                busy={busyId === item.id}
                editing={editingId === item.id}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onStartEdit={setEditingId}
                onCancelEdit={() => setEditingId(null)}
                onSaveEdit={handleSaveEdit}
              />
            ))
          ) : (
            <EmptyState
              title="Nothing checked off yet"
              body="Tap the circular toggle on any card once you have grabbed it in real life."
            />
          )}
        </div>
      </section>
    </main>
  );
}

export default App;
