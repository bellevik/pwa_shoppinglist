import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { ItemFormValues } from '../types';

type AddItemFormProps = {
  busy: boolean;
  initialValues?: ItemFormValues;
  submitLabel: string;
  onSubmit: (values: ItemFormValues) => Promise<void>;
  onCancel?: () => void;
};

const EMPTY_VALUES: ItemFormValues = {
  name: '',
  quantity: '',
  category: '',
};

export function AddItemForm({
  busy,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: AddItemFormProps) {
  const [values, setValues] = useState<ItemFormValues>(initialValues ?? EMPTY_VALUES);
  const [error, setError] = useState('');

  useEffect(() => {
    setValues(initialValues ?? EMPTY_VALUES);
    setError('');
  }, [initialValues]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!values.name.trim()) {
      setError('Give your item a name before adding it.');
      return;
    }

    setError('');
    await onSubmit({
      name: values.name.trim(),
      quantity: values.quantity.trim(),
      category: values.category.trim(),
    });

    if (!initialValues) {
      setValues(EMPTY_VALUES);
    }
  };

  return (
    <form className="soft-panel form-card" onSubmit={handleSubmit}>
      <div className="form-header">
        <div>
          <p className="eyebrow">Quick add</p>
          <h2>{initialValues ? 'Tune item details' : 'Capture the next thing'}</h2>
        </div>
        <span className="pill">SQLite-backed</span>
      </div>

      <label>
        <span>Item name</span>
        <input
          value={values.name}
          onChange={(event) => setValues((current) => ({ ...current, name: event.target.value }))}
          placeholder="Milk, basil, sparkling water..."
          maxLength={120}
          required
        />
      </label>

      <div className="field-row">
        <label>
          <span>Quantity</span>
          <input
            value={values.quantity}
            onChange={(event) => setValues((current) => ({ ...current, quantity: event.target.value }))}
            placeholder="2 cartons"
            maxLength={40}
          />
        </label>

        <label>
          <span>Category</span>
          <input
            value={values.category}
            onChange={(event) => setValues((current) => ({ ...current, category: event.target.value }))}
            placeholder="Produce"
            maxLength={40}
          />
        </label>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="form-actions">
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Saving...' : submitLabel}
        </button>
        {onCancel ? (
          <button className="secondary-button" type="button" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
        ) : null}
      </div>
    </form>
  );
}
