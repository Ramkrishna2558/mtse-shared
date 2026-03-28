# MTSE Shared Library

Shared config-driven library used by both `mtse-frontend-store` and `mtse-frontend-admin`.

## Installation

From either frontend project:

```bash
npm install mtse-shared@file:../mtse-shared
```

## Modules

| Module | Import | Purpose |
|---|---|---|
| `api` | `mtse-shared/api` | Axios client factory + typed CRUD helpers |
| `auth` | `mtse-shared/auth` | Token storage, role/permission checks |
| `forms` | `mtse-shared/forms` | Config-driven form field definitions |
| `tables` | `mtse-shared/tables` | Config-driven table column builder |
| `routing` | `mtse-shared/routing` | Route config builder + guards |
| `validation` | `mtse-shared/validation` | Zod schema builder from field rules |
| `types` | `mtse-shared/types` | Shared DTOs (User, Product, Order, etc.) |
| `constants` | `mtse-shared/constants` | Roles, statuses, error messages |

## Usage Examples

### API Client

```ts
import { createApiClient, createApiService } from 'mtse-shared/api';

const client = createApiClient({ baseURL: 'http://localhost:3000' });
const api = createApiService(client);

const users = await api.get<User[]>('/users');
```

### Config-Driven Form

```ts
import { createFormConfig } from 'mtse-shared/forms';

const form = createFormConfig([
  { name: 'email', type: 'email', required: true },
  { name: 'password', type: 'password', required: true, minLength: 8 },
]);
```

### Config-Driven Table

```ts
import { createTableColumns } from 'mtse-shared/tables';

const columns = createTableColumns([
  { key: 'name', label: 'Product', sortable: true },
  { key: 'price', label: 'Price', format: 'currency' },
]);
```

### Validation

```ts
import { createValidationSchema, validateData } from 'mtse-shared/validation';

const schema = createValidationSchema([
  { name: 'email', rules: { type: 'email', required: true } },
  { name: 'age', rules: { type: 'number', min: 18 } },
]);

const result = validateData(schema, { email: 'test@example.com', age: 25 });
```
