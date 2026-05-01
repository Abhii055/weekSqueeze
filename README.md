# SignalStack

SignalStack is a premium, static automation portfolio dashboard built to be useful for personal tracking today and easy to customize or resell later.

## What it includes

- Executive-style overview with health score, insights, recommendations, and portfolio metrics
- Weekly reporting form with instant dashboard refresh
- Local persistence using `localStorage`
- JSON import/export for backups, handoff, or lightweight client delivery
- Custom dependency-free charts rendered with canvas
- Mobile-friendly responsive layout

## Files

- [index.html](/Users/mac/Documents/New%20project/index.html)
- [styles.css](/Users/mac/Documents/New%20project/styles.css)
- [app.js](/Users/mac/Documents/New%20project/app.js)

## How to use

Open `index.html` in a browser, or serve the folder locally with any static server.

## How to customize for clients

- Replace `SignalStack` branding and the hero copy in `index.html`
- Update sample portfolio data in `app.js`
- Adjust colors, spacing, and typography variables in `styles.css`
- Extend the form fields and scoring logic in `app.js` for a niche use case such as QA, marketing automation, or ops reporting

## Product rules

- Start with a login page when the dashboard contains private reporting data
- Keep the weekly summary and key numbers at the top
- Show charts and project status in the middle
- Keep report entry and settings in a separate section
- Protect delete and reset actions with a fixed admin key
- Use week-based reporting when the process follows a recurring meeting day
- For blockers, use a simple blocked or not blocked control plus a short explanation field
- Write AI summaries in full, clear sentences that are easy to read aloud
- Keep the dashboard clean on first load unless real report data exists
- Let users reorder widgets so the layout can match their workflow
- Use project challenges and next week plan instead of generic notes
- Manage project options from settings instead of creating ad-hoc report labels
