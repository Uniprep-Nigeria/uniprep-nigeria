# UniPrep Nigeria — Question Manager

Open `admin.html` for the question-management interface.

Before using it:
1. Keep your Supabase URL and publishable key in `config.js`.
2. Run `admin_policies.sql` in Supabase SQL Editor.
3. For production, add Supabase Auth and an admin role before allowing question writes. The current UI is intentionally not granted anonymous write access.

The question manager supports university, year, subject, topic, difficulty, question type, source, verification status, explanations and publishing.


## GitHub Pages fix
`config.js` explicitly exposes the Supabase URL and publishable key on `window`, which is what the main app expects. Script URLs also use a version query to avoid stale browser caching after deployment.
