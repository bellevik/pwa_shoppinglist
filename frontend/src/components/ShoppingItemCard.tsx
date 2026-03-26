import { AddItemForm } from './AddItemForm';
import type { ItemFormValues, ShoppingItem } from '../types';

type ShoppingItemCardProps = {
  item: ShoppingItem;
  busy: boolean;
  editing: boolean;
  onToggle: (id: number) => Promise<void>;
  onDelete: (id: number) => Promise<void>;
  onStartEdit: (id: number) => void;
  onCancelEdit: () => void;
  onSaveEdit: (id: number, values: ItemFormValues, completed: boolean) => Promise<void>;
};

export function ShoppingItemCard({
  item,
  busy,
  editing,
  onToggle,
  onDelete,
  onStartEdit,
  onCancelEdit,
  onSaveEdit,
}: ShoppingItemCardProps) {
  if (editing) {
    return (
      <AddItemForm
        busy={busy}
        initialValues={{
          name: item.name,
          quantity: item.quantity ?? '',
          category: item.category ?? '',
        }}
        submitLabel="Save changes"
        onCancel={onCancelEdit}
        onSubmit={(values) => onSaveEdit(item.id, values, item.completed)}
      />
    );
  }

  return (
    <article className={`soft-panel item-card ${item.completed ? 'item-card-complete' : ''}`}>
      <button
        className={`toggle-button ${item.completed ? 'checked' : ''}`}
        type="button"
        onClick={() => void onToggle(item.id)}
        disabled={busy}
        aria-label={item.completed ? `Mark ${item.name} as active` : `Mark ${item.name} as bought`}
      >
        <span />
      </button>

      <div className="item-content">
        <div className="item-title-row">
          <h3>{item.name}</h3>
          <p>{new Date(item.updated_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
        </div>

        <div className="item-meta-row">
          {item.quantity ? <span className="meta-chip">Qty {item.quantity}</span> : null}
          {item.category ? <span className="meta-chip">{item.category}</span> : null}
          <span className="meta-chip subtle-chip">{item.completed ? 'Bought' : 'To grab'}</span>
        </div>
      </div>

      <div className="item-actions">
        <button className="secondary-button" type="button" onClick={() => onStartEdit(item.id)} disabled={busy}>
          Edit
        </button>
        <button className="danger-button" type="button" onClick={() => void onDelete(item.id)} disabled={busy}>
          Delete
        </button>
      </div>
    </article>
  );
}
