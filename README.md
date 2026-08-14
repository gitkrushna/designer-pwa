# Designer PWA

Designer is a deliberately slim, mobile-first room-preview tool for wallpaper and wall-surface
sellers.

## Seller flow

1. Add one room photo.
2. Add one material photo.
3. Choose the placement.
4. Optionally add one inspiration photo.
5. Create, download, or share the preview.

The default deployment uses a no-cost local demo overlay. Real generation is enabled only when
the hosted runtime has an OpenAI key, generation is explicitly enabled, and a hashed shop PIN is
configured.

## Local development

```bash
pnpm dev
```

## Verification

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

## Runtime values

Copy `.env.example` only for local setup. Store production values in the hosting environment:

- `OPENAI_API_KEY`
- `OPENAI_IMAGE_MODEL`
- `OPENAI_IMAGE_QUALITY`
- `GENERATIONS_ENABLED`
- `APP_ACCESS_PIN_HASH`

Secrets and customer photos must never be committed.

## Development workflow

Use a feature branch and pull request for every change. Run linting, type checks, tests, and a production build before merging.
