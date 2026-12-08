# Caffetize

React Router v7 (framework mode) + TypeScript + Tailwind CSS v4 + shadcn/ui-style components.
Currently **UI only** — static/mock data, no Supabase, auth, or cart logic wired up yet.

## Setup

```bash
npm install
npm run dev
```

## Staff orders dashboard

Customer orders placed at `/checkout` are saved on the server in `data/orders.json`
(git-ignored). Staff can view and manage them at **`/admin`**:

- See every order with items, options, pickup time, payment method and total
- Move orders through **New → Preparing → Ready → Completed**, or cancel them
- Filter by status, search by order number / customer / item
- The list refreshes automatically every 15 seconds

### Configuration

| Variable         | Purpose                                   | Development default |
| ---------------- | ----------------------------------------- | ------------------- |
| `ADMIN_PIN`      | PIN staff enter to sign in                | `1234`              |
| `SESSION_SECRET` | Secret used to sign the staff cookie      | a dev-only value    |
| `ORDERS_FILE`    | Where orders are stored                   | `data/orders.json`  |

In production (`NODE_ENV=production`) the dashboard stays locked until both
`ADMIN_PIN` and `SESSION_SECRET` are set.
