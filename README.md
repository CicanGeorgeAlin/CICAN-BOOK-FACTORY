# CICAN BOOK FACTORY

**Find the gap. Write the better book.**

CICAN BOOK FACTORY is a reader-first Kindle publishing workspace. Its guiding principle is to research what readers value, understand what existing books fail to deliver, and create original books that address validated reader needs.

## Current website

- Responsive publishing dashboard
- Market research brief builder with Amazon search links
- Reader feedback workspace for positive and negative review excerpts
- Traceable reader-feedback evidence register (book, rating, sentiment, source URL and date)\n- CSV export of collected evidence\n- First-pass keyword-assisted theme scan
- Full manuscript editor with automatic local saving
- Multiple-book library with open, delete and update controls
- JSON backup and restore for book projects and reader evidence
- EPUB export with book metadata
- DOCX export with Word styles
- Print preview for saving a PDF from the phone browser
- KDP listing metadata workspace (subtitle, publisher, description and keywords)
- Publishing checklist that saves on the device
- Official Amazon KDP account and help links


## Mobile-first use

The website is designed to work from an Android phone, including a compact bottom navigation bar, large touch targets, phone-sized editing fields and automatic local draft saving.

To install it on Android:
1. Open https://cicangeorgealin.github.io/CICAN-BOOK-FACTORY/ in Chrome.
2. Tap **Install on phone** on the dashboard, or open Chrome's **⋮** menu and choose **Install app** / **Add to Home screen**.
3. Launch CICAN BOOK FACTORY from the new home-screen icon. It opens in its own app-style window.

The app shell can open offline after it has loaded once, but external research links and any future AI/data services require an internet connection. Drafts, the My Books library, checklist progress and evidence entered in this version remain in browser storage on that phone; clearing browser data or changing devices can remove them. Use **Back up My Books** to download a JSON backup and **Restore backup** to bring it back on another device. This is a manual transfer, not cloud sync. Export important work regularly until secure account-based sync is added.

## Important capability boundaries

This version is a static GitHub Pages application. It has local EPUB and DOCX draft export and a browser print-to-PDF workflow, but it does **not** yet have a live Amazon review feed, reliable sales-volume data, an AI writing API, or automatic cloud sync. Exported files still require editing, preview and validation before KDP submission. It must not claim that it has collected live reviews or measured sales when it has not.

The first-pass feedback scan is a lightweight keyword grouping aid, not a statistically representative study or a substitute for reading reviews in context. Evidence records are stored in the browser on the device used to enter them; they are not synced to a server.

## Planned integrations

1. A compliant market-data and review-research provider, with source URLs and collection dates.
2. Secure server-side AI writing, editing and analysis. Keep API keys in server-side secrets; never commit them to this public repository.
3. Secure account-based cloud library and synchronisation.
4. AI writing, editing and evidence-linked research through a secure server-side integration.
5. Strong EPUB/DOCX validation, book preview, cover studio and KDP upload checklist.
6. Optional sales reporting from data the publisher is authorised to access.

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

## Supabase cloud workspace

The repository includes an optional Supabase backend for account-based book storage:

- `supabase/migrations/20261207130000_create_user_books.sql` creates a per-user cloud book table protected by Row Level Security.
- `supabase/functions/book-assistant/index.ts` is an optional server-side AI API scaffold. The website's zero-cost workflow does not call it.
- `supabase/migrations/20261207130100_ai_usage_limits.sql` creates a monthly AI request counter for that optional function. It does not limit the number of books.

The website uses a no-paid-API ChatGPT workflow: it prepares a task-specific prompt, the publisher copies it into their existing ChatGPT account, then pastes the reviewed response back into the book. No OpenAI API key or API secrets are required. Do not configure paid API credentials or enable metered API calls for this workflow.

Supabase cloud storage and authentication are optional and subject to the Supabase Free plan quotas and policies. Do not upgrade to a paid plan unless the owner explicitly chooses to do so.

## Zero paid API policy

CICAN BOOK FACTORY is designed to work without paid AI API credentials or automatic metered AI calls. ChatGPT availability and usage limits depend on the user's own plan. Local book creation, exports and publishing checklists do not have a 30-book cap.
