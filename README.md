# Nywele & Ngozi

Find a braider, nail tech or makeup artist near your hostel. Book a slot, pay a small deposit with M-Pesa, and save for your next look.

## Local Development

```bash
npm install
npm run dev
```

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
