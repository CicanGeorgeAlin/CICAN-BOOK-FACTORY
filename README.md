# CICAN BOOK FACTORY

**Find the gap. Write the better book.**

CICAN BOOK FACTORY is a reader-first Kindle publishing workspace. Its guiding principle is to research what readers value, understand what existing books fail to deliver, and create original books that address validated reader needs.

## Current website

- Responsive publishing dashboard
- Market research brief builder with Amazon search links
- Reader feedback workspace for positive and negative review excerpts
- Traceable reader-feedback evidence register (book, rating, sentiment, source URL and date)\n- CSV export of collected evidence\n- First-pass keyword-assisted theme scan
- Book specification and chapter-outline editor
- Browser-local draft saving
- Downloadable Markdown manuscript
- KDP quality-control checklist and publishing link


## Mobile-first use

The website is designed to work from an Android phone, including a compact bottom navigation bar, large touch targets, phone-sized editing fields and automatic local draft saving.

To install it on Android:
1. Open https://cicangeorgealin.github.io/CICAN-BOOK-FACTORY/ in Chrome.
2. Tap **Install on phone** on the dashboard, or open Chrome's **⋮** menu and choose **Install app** / **Add to Home screen**.
3. Launch CICAN BOOK FACTORY from the new home-screen icon. It opens in its own app-style window.

The app shell can open offline after it has loaded once, but external research links and any future AI/data services require an internet connection. Drafts and evidence entered in this version remain in the browser storage on that phone; clearing browser data or changing devices can remove them. Export important work regularly until secure account-based sync is added.

## Important capability boundaries

This first version is a static GitHub Pages application. It does **not** yet have a live Amazon review feed, reliable sales-volume data, an AI writing API, or EPUB/DOCX/PDF production. It must not claim that it has collected live reviews or measured sales when it has not.

The first-pass feedback scan is a lightweight keyword grouping aid, not a statistically representative study or a substitute for reading reviews in context. Evidence records are stored in the browser on the device used to enter them; they are not synced to a server.

## Planned integrations

1. A compliant market-data and review-research provider, with source URLs and collection dates.
2. Secure server-side AI writing, editing and analysis. Keep API keys in server-side secrets; never commit them to this public repository.
3. EPUB and DOCX generation plus validation and preview.
4. Book metadata, cover brief and KDP upload checklist.
5. Optional sales reporting from data the publisher is authorised to access.

## Deploy with GitHub Pages

In the repository, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. The site should be available at:

https://cicangeorgealin.github.io/CICAN-BOOK-FACTORY/

Allow a few minutes for the first deployment.

## Development principles

- Evidence before claims.
- Reader value before publishing volume.
- Do not fabricate reviews, sales, rankings or citations.
- Do not copy competitor books or reuse copyrighted review content beyond permitted use.
- Human review and publisher approval before KDP submission.
- No promise or guarantee of sales.

© CICAN BOOK FACTORY
