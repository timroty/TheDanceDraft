# The Dance Draft frontend

## Install Dependencies

The project uses `nvm` for managing node version. Within the frontend folder, run:

```sh
nvm use
npm ci
```

## Run locally

First copy the template enviroment file.

```sh
cp .env.example .env.local
```

Next set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in `.env.local` to your Supabase project URL and publishable key.

```sh
npm run dev
```

## Deployment

The application automatically deploys to Vercel on new commits to main.
