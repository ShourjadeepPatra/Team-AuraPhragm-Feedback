# AuraPhragm Feedback Studio (installable PWA)
Zero-build static app. Host the folder over HTTPS (Netlify, Vercel, GitHub Pages, Firebase Hosting) or run locally:
    npx serve .      # then open http://localhost:3000 and use the Install button
Feedback is stored on-device (localStorage), works offline, and exports to CSV/JSON.

## Database setup (Supabase)
1. Create a project at supabase.com, open **SQL Editor**, paste `supabase-schema.sql`, click Run.
2. Open `config.js` and fill `SUPABASE_URL` and `SUPABASE_ANON_KEY` (Project Settings -> API).
3. Redeploy. Feedback now syncs automatically (queued offline, sent when back online).
Read raw feedback in Supabase -> Table Editor -> `feedback`. Never use the service_role key in the frontend.
