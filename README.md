# Money Manager UI

Next.js 15 (pages router, JavaScript) + Ant Design + Redux Toolkit + ECharts frontend for the Money Manager API (`AWS-Deployment-API`).

## Run locally

```bash
npm install
cp .env.example .env.local   # set NEXT_PUBLIC_API_URL if the API is not on http://localhost:8090
npm run dev                  # http://localhost:3090
```

The API must allow this origin (`CORS_ALLOWED_ORIGINS`, default `http://localhost:3090`).

## Screens

- **Dashboard** – month picker, total balance, month income/expense/net, 6-month trend, spending by category, recent transactions, account balances.
- **Transactions** – filter by date range, type, account, category and note text; add, edit, delete income, expense and transfers.
- **Accounts** – bank, cash, card, wallet and savings accounts with live balances and net worth.
- **Categories** – income and expense categories with colours (defaults are created on sign-up).

## Deploy

`.github/workflows/deploy.yml` runs on push to `main` on a self-hosted runner labelled `aws`: `npm ci`, lint, standalone build, Docker image, `docker compose up` on port 3090. Set the `NEXT_PUBLIC_API_URL` repository secret.
