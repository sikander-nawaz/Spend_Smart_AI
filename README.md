# <img src="public/logo.png" alt="" width="40"> SpendSmart

A small expense tracker with an AI assistant (tool calling). Record income and expenses, see monthly totals and a category chart, and ask questions about your spending.

## Features

- Email and password sign up, login and logout
- Add, edit, delete and filter transactions
- Monthly dashboard: income, expenses, balance, chart and recent transactions
- SpendSmart AI, which answers from totals calculated by the app
- Floating assistant button with a chat popup on every signed-in page
- Tool calling: describe money received or spent and the AI saves it at once, labelled "AI added this", with Undo (needs a model that supports tools)
- Account settings: change your name, email or password
- New logo and favicon, light animations (off when the device asks for reduced motion)
- Row Level Security, so each user can only reach their own records

## Stack

Next.js 16 (App Router), TypeScript, Tailwind CSS, Supabase (PostgreSQL and Auth), Zod, Recharts, Lucide, OpenRouter (or the Google Gemini API), Vercel. UI components are written with Tailwind directly, without shadcn/ui.

## Screenshots

### Landing page

![Landing page](docs/screenshots/landing.png)

### Login

![Login](docs/screenshots/login.png)

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

### Transactions

![Transactions](docs/screenshots/transactions.png)

### AI assistant adding entries

![AI assistant adding entries](docs/screenshots/assistant.png)

## Using the AI assistant

Click the robot button at the bottom right. Write everything in one message (up to 500 characters and 10 entries), because the assistant does not remember earlier messages. Entries are saved immediately; use **Undo** if one is wrong.

Add several entries:

```text
Please add these entries for today: salary income 50000, food expense 3000, transport expense 1500, electricity bill 4000, and books for education 2000.
```

Add entries with descriptions and another date:

```text
Add these for yesterday: 800 for lunch with friends, 600 for a rickshaw to the university, and 2500 for new shoes.
```

Add income from different sources:

```text
I received 10000 from freelance work and 5000 as a gift today. Please add both.
```

Ask about your money (nothing is added):

```text
Summarize my spending this month and tell me where I spent the most.
```

## Local setup

You need Node.js 22 or newer.

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev                  # http://localhost:3000
```

## Supabase setup

1. Create a project at supabase.com.
2. Open **SQL Editor**, paste all of `supabase/migrations/0001_init.sql` and run it once. Then run `supabase/migrations/0002_added_by_ai.sql` once.
3. Under **Authentication > URL Configuration**, set the Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` to the redirect URLs.
4. Copy the project URL and publishable key into `.env.local`.

Email confirmation is on by default, and Supabase's built-in mail service has a very low sending limit. For class testing you can turn off **Confirm email** in the Email provider settings, or set up your own SMTP.

Never run anything in `supabase/tests/` on a real project.

## Environment variables

| Name | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key (the legacy `NEXT_PUBLIC_SUPABASE_ANON_KEY` also works) |
| `GEMINI_API_KEY` | Server only. Google AI Studio key, used first if set |
| `GEMINI_MODEL` | Optional, defaults to `gemini-3.8-flash` |
| `OPENROUTER_API_KEY` | Server only |
| `OPENROUTER_MODEL` | Model ID, changeable without code edits |
| `NEXT_PUBLIC_APP_URL` | Base URL used in confirmation emails |

No service-role key is used.

## AI provider

Use either a Google AI Studio key (`GEMINI_API_KEY`) or OpenRouter. If both are set, Google is used. The original specification asks for OpenRouter; leave `GEMINI_API_KEY` empty to meet it.

### OpenRouter

Create an API key at openrouter.ai, add some credit and set a spending limit on the key. A low-cost model that was listed when this was written is `google/gemini-3.8-flash`; check the model catalogue before using it.

The assistant sends your question, category totals for the selected and previous month, and the date, category and amount of the five largest expenses. It does not send your name, email or descriptions. Each user is limited to 5 questions a minute and 40 a day.

## Checks

```bash
npm test
npm run typecheck
npm run lint
npm run build
```

`supabase/tests/rls_test.sql` checks the security rules on a throwaway local PostgreSQL database: run `auth_stub.sql`, then both migrations, then the test, with `psql -v ON_ERROR_STOP=1`.

## Deploy to Vercel

1. Push this repository to GitHub.
2. Import it at vercel.com and add all the environment variables, with `NEXT_PUBLIC_APP_URL` set to your Vercel address. Redeploy after changing any of them.
3. In Supabase, set the Site URL to the Vercel address and add `<address>/auth/callback` to the redirect URLs.
4. Test sign up, login, transactions, dashboard and the assistant on the live site.

## Known limitations

- The original specification said AI output must not change records directly. By the owner's choice, the assistant can create entries without a confirmation step. It cannot edit or delete them.
- "Today" and the current month use Pakistan time.
- Currency is PKR only.
- Chat history is not saved, and each question is answered on its own.

## Links

- GitHub: _not created yet_
- Live site: _not deployed yet_
