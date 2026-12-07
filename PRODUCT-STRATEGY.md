# CICAN BOOK FACTORY — Product Strategy

## Strategic decision: private publishing engine first, public product second

Build one platform with two eventual operating modes, but prove the publishing workflow internally before inviting outside customers.

### Phase 1 — CICAN Publisher Engine (first priority)

Purpose: help the CICAN publishing operation discover reader needs, select worthwhile topics, create original books, validate quality and prepare KDP packages.

Operator experience:
1. Discover promising topics and competitor books.
2. Collect compliant, traceable reader-feedback evidence.
3. Analyse positive themes, recurring complaints and unanswered questions.
4. Create an evidence-backed book brief and differentiation plan.
5. Draft and revise the manuscript with AI assistance.
6. Verify factual claims, references, originality, readability and completeness.
7. Generate and validate EPUB/DOCX/PDF deliverables and book metadata.
8. Prepare the KDP submission checklist for publisher approval.
9. Record performance data supplied by the publisher and use it to improve future decisions.

### Phase 2 — Public author platform

After the internal workflow has produced and quality-checked real books, introduce a public-facing product:
- User accounts and private workspaces
- Project and manuscript isolation
- Usage limits, subscriptions and billing
- Secure server-side AI orchestration
- Source and evidence history
- Export credits and publishing checklists
- Clear privacy, retention and deletion controls
- Support and abuse-prevention processes

Do not expose private manuscripts, research notes, API credentials or publisher performance data.

### Architecture principles

- GitHub Pages is suitable for the public website and static front end, not for secret API keys or private server-side workflows.
- Use an authenticated backend for AI requests, data collection, storage, user accounts and billing.
- Keep secrets in server-side environment variables or a managed secret store.
- Store evidence with source URL, collection date, marketplace, title, rating where available, and method of access.
- Separate direct observations from estimates, inferences and editorial recommendations.
- Respect Amazon's terms, access controls, privacy requirements and intellectual-property rights. Do not bulk-copy or republish customer reviews. Use permitted access methods and retain only what is needed for analysis.
- Do not claim exact sales from bestseller rank. Treat rank as a relative signal unless reliable sales data is actually available.
- Require human approval before KDP submission.

### Quality over volume

The goal is not to upload the maximum number of books. The goal is to publish a sustainable catalogue of distinct, useful books that satisfy real reader needs.

Each title must pass:
- Evidence-backed reader need
- Clear differentiation from existing books
- Originality and rights review
- Factual and source verification
- Editorial and proofreading review
- Kindle formatting and preview checks
- Accurate metadata and honest description
- Applicable AI-content disclosure
- Final publisher approval

### Amazon KDP compliance

KDP requires disclosure of AI-generated text, images and translations. AI-assisted editing and brainstorming are treated differently under its current guidance. The publisher remains responsible for content, rights, metadata and quality. Recheck current KDP requirements before every release.

### Success measures

Internal engine:
- Share of topic decisions backed by traceable evidence
- Time from research brief to approved manuscript
- Number of quality issues caught before upload
- Reader feedback themes addressed in each title
- Corrections and returns / complaints where data is available

Publishing business:
- Sales and royalties from actual KDP reports
- Read-through and series performance where relevant
- Review themes and customer satisfaction signals
- Long-term catalogue contribution, not upload count alone

Public software product (later):
- Activation and project completion
- Export success and quality pass rate
- Customer retention and support burden
- Cost per completed manuscript
- User trust and data protection outcomes
