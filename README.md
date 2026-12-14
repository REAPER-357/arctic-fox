# Arctic Fox Financial (arctic-fox)
First time: `npm install`, `npm run android:add`, then `npm run android:open`.
Every update: `npm run android:sync` (build Tailwind + Chart.js, cap sync, Android patches).
Edit `www/index.html` directly. Generated: `www/css/app.css`, `www/js/chart.umd.js` (git-ignored).

Put your two images in `www/`: `small-icon.png` (header) and `icon.png` (loading screen + top of Settings). If a file is missing the app shows its built-in fox instead.
