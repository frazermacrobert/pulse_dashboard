# Listening Pulse — Prototype

This is a minimal static prototype that demonstrates the concept:
- Upload company survey CSV (or use the included sample).
- See a bar chart comparing **company averages** vs **industry benchmarks**.
- Slice by population (age group, location, role).
- Toggle dark/light mode.

## Files
- `index.html` — main page
- `style.css` — styling (light & dark)
- `app.js` — interactive logic (embedded sample data)
- `sample_data/` — sample CSV + industry file (for reference)

## CSV format (example columns)
`id,age_group,location,role,Engagement,Leadership,Compensation,Wellbeing,Belonging`

Make sure numeric columns (the dimensions) are numbers 0-100.

## How to use
1. Unzip and open `index.html` in the browser **or** host on GitHub Pages for smooth loading.
2. Upload your CSV via “Upload company CSV”.
3. Use filters and the chart updates automatically.

## Next steps (easy upgrades)
- Pull industry benchmarks from an API or central dataset.
- Add multiple benchmark sets (by sector, company size).
- Add cohort comparisons (e.g. tenure, manager vs IC).
- Export charts / PDF summaries.

This prototype is intentionally small so you can iterate quickly in a GitHub repo.

--- 
Built for quick prototyping. Drop into a repo, tweak `app.js` to point to your real data sources, and iterate.
