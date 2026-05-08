# Receipt Parser

A small full-stack receipt parser that lets a user upload a receipt image, reviews the parsed merchant/date/items/total, corrects any mistakes inline, and saves the corrected receipt locally.

## What was built
- React frontend for uploading a JPG/PNG receipt image.
- TypeScript Express backend that sends the image to OpenRouter/OpenAI for structured parsing.
- Editable review UI for merchant, date, line items, total, and currency.
- Save endpoint backed by SQLite using Prisma.

## Run locally
1. Copy `.env.example` to `.env` inside `backend/`.
2. Set `OPENROUTER_API_KEY`, `OPENROUTER_BASE_URL`, and `OPENROUTER_MODEL` in `backend/.env`.
3. Install dependencies:
   - `cd backend && npm install`
   - `cd frontend && npm install`
   - `cd .. && npm install` (from the repo root, to install the root `concurrently` helper)
4. Start the app locally:
   - `npm run dev` (from the repo root)

This will launch the backend and frontend together in a single command.

## Environment variables
In `backend/.env`:
```env
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_BASE_URL=https://api.openrouter.ai/v1
OPENROUTER_MODEL=openai/gpt-4o-mini
```

## Key decisions and tradeoffs
- **Correction-first UX:** I prioritized inline editing after parsing because the spec emphasizes that human correction is the most important part of the product.
- **Storage choice:** I kept the existing Prisma/SQLite stack for persistence instead of introducing a custom JSON file, because the repo already contained a working schema and the spec accepts any reasonable persistence layer.
- **Parsing scope:** The app extracts merchant, date, product line items, and total only. It does not attempt to model taxes, discounts, or tips as separate line items because the spec is focused on the core receipt fields and those extras are often inconsistent across receipt formats.
- **LLM choice:** I used OpenRouter with the OpenAI-compatible `responses.create` API and a structured JSON prompt. This balances latency and reliability while keeping prompt parsing simple.

## LLM usage
- The backend sends the receipt image to the LLM with a prompt that requests strict JSON output.
- The prompt asks for `merchant`, `date`, `items`, `total`, and optional `currency`.
- The code also detects currency symbols and preserves `USD` or `INR` formatting in the UI.

## What I would do with another week
- Add a saved receipt list view and a detail page for previously saved receipts.
- Add explicit confidence metadata from the LLM and surface low-confidence fields to the user.
- Improve prompt robustness with a second parse attempt or a validation/retry loop for malformed output.
- Add test coverage for the backend parse and save routes.

## What I would push back on
The spec leaves open how to define a line item. I would push back on treating every receipt row as a line item without a clear rule for taxes, discounts, and service fees. For this assignment, I chose the safer interpretation: line items are the main purchased products and the user can correct them manually.
