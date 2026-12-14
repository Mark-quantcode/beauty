# Nywele & Ngozi

Find a braider, nail tech or makeup artist near your hostel. Book a slot, pay a small deposit with M-Pesa, and save for your next look.

## Local Development

```bash
npm install
npm run dev
```

## Deploy to GitHub Pages (installable phone app)

1. Push to a repo named `nywele-ngozi` (steps below).
2. On GitHub: **Settings → Pages → Source: GitHub Actions**.
3. The `Deploy to GitHub Pages` workflow builds and publishes on every push to `main`.
4. Open `https://<YOUR_USERNAME>.github.io/nywele-ngozi/` on your phone, then **Add to Home screen** / **Install app**.
5. Optional: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Settings → Secrets and variables → Actions**.

## GitHub Push

```bash
git init
git add .
git commit -m "Initial commit: Nywele & Ngozi"
git branch -M main
git remote add origin https://github.com/<YOUR_USERNAME>/nywele-ngozi.git
git push -u origin main
```

## Supabase Setup

1. Create a Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (client helper is ready in `src/lib/supabase.ts`).
