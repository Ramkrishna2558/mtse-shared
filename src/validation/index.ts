import { z, type ZodObject, type ZodRawShape, type ZodTypeAny } from 'zod';

// ---------------------------------------------------------------------------
// Config-Driven Validation Schema Builder
// ---------------------------------------------------------------------------

export type ValidationRule = {
  type: 'string' | 'number' | 'boolean' | 'email' | 'url' | 'date' | 'enum';
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  patternMessage?: string;
  enumValues?: string[];
  message?: string;
};

export interface ValidationFieldConfig {
  name: string;
  rules: ValidationRule;
}

// ---------------------------------------------------------------------------
// Schema Factory
// ---------------------------------------------------------------------------

function buildFieldSchema(rules: ValidationRule): ZodTypeAny {
  let schema: ZodTypeAny;

  switch (rules.type) {
    case 'email':
      schema = z.string().email(rules.message ?? 'Invalid email address');
      break;
    case 'url':
      schema = z.string().url(rules.message ?? 'Invalid URL');
      break;
    case 'number': {
      let numSchema = z.number({ invalid_type_error: rules.message ?? 'Must be a number' });
      if (rules.min !== undefined) numSchema = numSchema.min(rules.min);
      if (rules.max !== undefined) numSchema = numSchema.max(rules.max);
      schema = numSchema;
      break;
    }
    case 'boolean':
      schema = z.boolean();
      break;
    case 'date':
      schema = z.coerce.date();
      break;
    case 'enum':
      if (!rules.enumValues?.length) {
        schema = z.string();
      } else {
        schema = z.enum(rules.enumValues as [string, ...string[]]);
      }
      break;
    default: {
      // string
      let strSchema = z.string();
      if (rules.minLength !== undefined) strSchema = strSchema.min(rules.minLength);
      if (rules.maxLength !== undefined) strSchema = strSchema.max(rules.maxLength);
      if (rules.pattern) strSchema = strSchema.regex(new RegExp(rules.pattern), rules.patternMessage ?? 'Invalid format');
      schema = strSchema;
      break;
    }
  }

  if (!rules.required) {
    schema = schema.optional();
  }

  return schema;
}

/**
 * Build a Zod object schema from an array of field configs.
 *
 * @example
 * const schema = createValidationSchema([
 *   { name: 'email', rules: { type: 'email', required: true } },
 *   { name: 'age',   rules: { type: 'number', min: 18 } },
 * ]);
 */
export function createValidationSchema(fields: ValidationFieldConfig[]): ZodObject<ZodRawShape> {
  const shape: ZodRawShape = {};

  for (const field of fields) {
    shape[field.name] = buildFieldSchema(field.rules);
  }

  return z.object(shape);
}

/**
 * Validate data against a schema, returning errors keyed by field name.
 */
export function validateData(
  schema: ZodObject<ZodRawShape>,
  data: Record<string, unknown>,
): { success: boolean; errors: Record<string, string> } {
  const result = schema.safeParse(data);

  if (result.success) {
    return { success: true, errors: {} };
  }

  const errors: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const path = issue.path.join('.');
    if (!errors[path]) {
      errors[path] = issue.message;
    }
  }

  return { success: false, errors };
}

// Re-export zod for convenience
export { z } from 'zod';
