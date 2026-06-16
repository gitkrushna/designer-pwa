# Designer PWA

Mobile-first MVP for shop sellers to create AI-style room previews for wallpaper, laminate, panels, and similar flat surface products.

This app currently covers **Phase 0 + Phase 1** of the Designer MVP.

## Current Scope

Implemented:

- React + TypeScript + Vite app foundation.
- Tailwind CSS integrated with custom mobile-first UI styling.
- PWA manifest, icon, service worker, and offline fallback.
- Seller login mock with mobile number + PIN.
- Bottom navigation: Create, Recent, Credits, Account.
- Create flow with room photos, placement, material photos, inspiration, extra references, and final note.
- Camera / Gallery / Files upload controls.
- Browser-side image compression and thumbnails.
- Placement presets and optional full-screen wall marking.
- Voice input UI with browser speech recognition when supported.
- Mock image provider behind an `ImageProvider` interface.
- Loading state, result screen, download, share fallback, regenerate, and new preview.
- Recent grid with grouped regenerated versions.
- Local credit balance and validation/refund behavior.

Not implemented yet:

- Real Cloudflare backend.
- Real OpenAI generation.
- Real seller sessions.
- D1/R2 persistence.
- Admin panel.
- Push notifications.
- Payment gateway or real recharge confirmation.

## Run Locally

```bash
pnpm install
pnpm dev
```

Then open:

```text
http://127.0.0.1:5173
```

## Verification

Run before accepting changes:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Security Notes

- No real API keys are required for Phase 1.
- `.env` files are ignored.
- The mock provider keeps generation local to the browser.
- Real OpenAI calls must be added server-side only in Phase 2.
- Real customer images must be stored privately in Phase 2 using authenticated backend routes.

## Next Phase

Phase 2 should add Cloudflare Pages/Workers, D1, R2, real seller auth/session handling, credit ledger persistence, and the OpenAI image provider.
