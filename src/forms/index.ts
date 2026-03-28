// ---------------------------------------------------------------------------
// Config-Driven Form Builder Types
// ---------------------------------------------------------------------------

export type FieldType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'textarea'
  | 'select'
  | 'checkbox'
  | 'radio'
  | 'date'
  | 'file'
  | 'hidden';

export interface SelectOption {
  label: string;
  value: string | number;
  disabled?: boolean;
}

export interface FieldConfig {
  name: string;
  label?: string;
  type: FieldType;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  defaultValue?: unknown;
  options?: SelectOption[]; // for select / radio
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  className?: string;
  colSpan?: number; // grid column span (1-12)
  helpText?: string;
  dependsOn?: {
    field: string;
    value: unknown;
  };
}

export interface FormConfig {
  fields: FieldConfig[];
  columns?: number; // grid columns (default 1)
  submitLabel?: string;
  resetLabel?: string;
  className?: string;
}

// ---------------------------------------------------------------------------
// Factory Functions
// ---------------------------------------------------------------------------

export function createFormConfig(fields: FieldConfig[], options?: Partial<Omit<FormConfig, 'fields'>>): FormConfig {
  return {
    fields,
    columns: options?.columns ?? 1,
    submitLabel: options?.submitLabel ?? 'Submit',
    resetLabel: options?.resetLabel,
    className: options?.className,
  };
}

export function createField(name: string, type: FieldType, overrides?: Partial<FieldConfig>): FieldConfig {
  return {
    name,
    type,
    label: overrides?.label ?? name.charAt(0).toUpperCase() + name.slice(1).replace(/([A-Z])/g, ' $1'),
    ...overrides,
  };
}

/**
 * Extracts default values from a form config — useful for initializing form state.
 */
export function getDefaultValues(config: FormConfig): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  for (const field of config.fields) {
    if (field.defaultValue !== undefined) {
      values[field.name] = field.defaultValue;
    } else {
      switch (field.type) {
        case 'checkbox':
          values[field.name] = false;
          break;
        case 'number':
          values[field.name] = 0;
          break;
        default:
          values[field.name] = '';
      }
    }
  }
  return values;
}

/**
 * Filters visible fields based on dependency conditions.
 */
export function getVisibleFields(config: FormConfig, values: Record<string, unknown>): FieldConfig[] {
  return config.fields.filter((field) => {
    if (field.hidden) return false;
    if (field.dependsOn) {
      return values[field.dependsOn.field] === field.dependsOn.value;
    }
    return true;
  });
}
