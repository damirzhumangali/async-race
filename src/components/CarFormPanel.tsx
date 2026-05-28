import { useId, type ReactNode } from 'react';

interface CarFormPanelProps {
  title: string;
  name: string;
  color: string;
  submitLabel: string;
  description: string;
  error: string | null;
  disabled?: boolean;
  secondaryAction?: ReactNode;
  onSubmit: () => void;
  onNameChange: (value: string) => void;
  onColorChange: (value: string) => void;
}

export const CarFormPanel = ({
  title,
  name,
  color,
  submitLabel,
  description,
  error,
  disabled = false,
  secondaryAction,
  onSubmit,
  onNameChange,
  onColorChange,
}: CarFormPanelProps) => {
  const nameId = useId();
  const colorId = useId();

  return (
    <section className="panel">
      <div className="panel__header">
        <div>
          <p className="panel__eyebrow">{title}</p>
          <h2>{description}</h2>
        </div>
      </div>
      <label className="field" htmlFor={nameId}>
        <span>Name</span>
        <input
          id={nameId}
          type="text"
          value={name}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Ferrari Testarossa"
        />
      </label>
      <label className="field" htmlFor={colorId}>
        <span>Color</span>
        <input
          id={colorId}
          type="color"
          value={color}
          disabled={disabled}
          onChange={(event) => onColorChange(event.target.value)}
        />
      </label>
      <div className="panel__actions">
        <button
          type="button"
          onClick={onSubmit}
          disabled={disabled || Boolean(error)}
        >
          {submitLabel}
        </button>
        {secondaryAction}
      </div>
      <p className={`field__hint ${error ? 'is-error' : ''}`}>
        {error ?? 'Names are trimmed automatically when you save.'}
      </p>
    </section>
  );
};
