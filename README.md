# researchvessels-admin

Static GitHub Pages site for the ResearchVessels.org admin review queue, published at https://admin.researchvessels.org.

This repo is only the public front end (`index.html`). It has no build step, no PHP, and no secrets. The page uses the public Supabase publishable key so invited admins can request a magic link. The Worker API refuses non-admin callers on `/api/admin/*` (unauthenticated requests get 401).
