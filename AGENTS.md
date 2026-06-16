# Designer PWA Agent Guidance

## Product Context

Designer is a mobile-first PWA for Indian wallpaper, laminate, and wall-surface sellers. The seller uploads room/material photos, marks placement, creates one realistic AI-style room preview, and shares it on WhatsApp.

This repository currently covers Phase 0 + Phase 1: a demonstrable seller flow with mock AI.

## Engineering Rules

- Keep the app mobile-first; desktop only needs basic responsive support.
- Prefer simple, readable TypeScript over clever abstractions.
- Keep future OpenAI/API calls server-side only.
- Never commit secrets, API keys, customer images, or `.env` files.
- Seller images must be treated as private customer data.
- Use mock providers locally unless real credentials are configured.
- Every real credit mutation in backend phases must be represented as a ledger-style event.
- PINs/passwords must be hashed in backend work; never store raw secrets.
- Validate API inputs with schemas before trusting them.
- Use private storage and authenticated download/view routes for real backend work.
- Keep MVP scope strict; do not add customer CRM, payment gateway, catalog, or WhatsApp Cloud API unless explicitly requested.

## Verification Expectations

Before declaring implementation work complete, run:

- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`

If a command cannot run because dependencies or tooling are unavailable, say so clearly and explain the fallback verification.

## UI Expectations

- Use the WhatsApp-Friendly Simple direction for seller app screens.
- Keep contrast high and controls large enough for shop staff using phones.
- Required missing sections should be obvious without making the product feel scary.
- Use icons for buttons where useful, and avoid unnecessary marketing copy inside the app.

