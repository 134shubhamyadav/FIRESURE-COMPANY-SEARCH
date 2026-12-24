# 01 — Planning Conversation (ChatGPT)

This file exports the planning conversation with ChatGPT for the **Filesure Company Search** project, preserved verbatim from `ai-chats.md`.

---

### User

> `companies.csv` (Spreadsheet)
>
> **The task: build a company search**
>
> People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:
>
> - Find companies by name, old name or company number, even with a spelling mistake
> - Show enough to tell two similar companies apart
> - Filter by state and status
> - Make it clear when nothing matches, and what to try next
> - Download the company list (CSV)
>
> Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
>
> Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
>
> - How clear and pleasant it is to use, the first time, with no instructions
> - Layout, typography, spacing and colour
> - How it looks and works on a phone as well as on a laptop
> - What it shows when the input is empty, wrong, or very long
>
> understand the project and its requirements

### ChatGPT

Yes. I understand the project. This is essentially a production-quality company discovery and fuzzy search application, not just a CSV search box.

The goal is to help CAs, lawyers, accountants and business owners find the correct company even when they don't know its exact registered name.

I've also inspected your uploaded CSV. Here is my understanding of the complete assignment.

#### 1. Understanding the dataset

- **600** Total companies
- **7** CSV columns
- **10** States
- **90** Companies with old names

**Dataset fields**

| Field | Purpose |
| --- | --- |
| `company_number` | Unique company identifier |
| `name` | Current registered name |
| `old_name` | Previous company name |
| `state` | Registered state |
| `incorporated` | Incorporation date |
| `status` | Company registration status |
| `paid_up_capital_inr` | Paid-up capital in INR |

**Company status distribution:**

| Status | Companies |
| --- | --- |
| Active | 339 |
| Amalgamated | 91 |
| Strike Off | 85 |
| Under Liquidation | 85 |

Important discovery: There are 176 duplicate current company names. Therefore, simply displaying company names in search results is insufficient. We need proper disambiguation using company number, state, incorporation date and status.

#### 2. Functional requirements

I would divide the application into five major capabilities.

**A. Intelligent search**

The search should support:

- Exact company name.
- Partial company name.
- Previous/old company name.
- Company registration number.
- Typographical mistakes.
- Different word ordering and spacing.

Example:

| User searches | Expected result |
| --- | --- |
| Chandika Textiles | Chandika Textiles Private Limited |
| Chandika Textilse | Chandika Textiles Private Limited |
| Everline Foods | Quillon Agro India Limited (old name match) |
| U63241UP2023PTC100000 | Exact company |
| Kaveriya Trading | Kaveriya Trading India Private Limited |

The important part is that search should not depend entirely on exact string matching.

**B. Company result cards**

Every result should provide enough information to distinguish similar companies.

I recommend displaying:

- Company name
- Company number
- Previous name, when available
- State
- Incorporation date
- Registration status
- Paid-up capital

Status should have clear visual indicators:

- Active — Green
- Amalgamated — Blue
- Strike Off — Red/Orange
- Under Liquidation — Grey/Red

**C. Filters**

Two primary filters:

- State — all 10 available states.
- Company status — all 4 available statuses.

Filters should work together with search.

For example: Searching for a company while filtering Maharashtra and Active should return only matching companies satisfying both conditions.

**D. Empty and error states**

This is an important judging criterion.

| Situation | Expected behaviour |
| --- | --- |
| Empty input | Show a useful starting experience |
| No search results | Explain that no companies matched |
| Typo | Suggest possible intended matches |
| Very long input | Handle gracefully without breaking layout |
| Filters return zero results | Explain which filters are applied |
| Cleared search | Restore the default results |

**E. Responsive design**

Desktop:

- Comfortable search area.
- Clear filter sidebar or filter row.
- Well-organized company results.
- Good information density.

Mobile:

- Full-width search.
- Easily accessible filters.
- Cards instead of cramped tables.
- No horizontal scrolling.
- Readable company identifiers.

#### 3. Recommended search architecture

I would avoid building this with basic JavaScript `.includes()` alone.

A better approach:

1. **User Search Input** — Company name, old name or registration number
2. **Query Normalization** — Lowercase, whitespace, punctuation normalization
3. **Search Engine** — Exact match → Prefix → Substring → Fuzzy matching
4. **Filter Engine** — State + Status
5. **Ranked Company Results** — Relevant matches first, with match type and company details

Suggested technology:

| Layer | Recommendation |
| --- | --- |
| Frontend | React + TypeScript |
| Styling | Tailwind CSS |
| Icons | Lucide |
| Fuzzy search | Fuse.js |
| Dataset | Uploaded CSV converted to JSON |
| Hosting | Vercel or Netlify |

For 600 records, client-side search is perfectly reasonable. You don't need a backend, database or API for this assignment.

#### 4. Design direction

I would design this as an actual Filesure product rather than a generic developer portfolio project.

References noted: Firmable, Bringo.co.uk, Infonet, Sprouts.ai.

My proposed direction:

- White/off-white background.
- Deep navy typography.
- Restrained blue accent colour.
- Subtle borders and shadows.
- Professional typography such as Inter or Manrope.
- Excellent spacing and visual hierarchy.
- No unnecessary gradients, excessive animations or decorative elements.

The interface should feel trustworthy to someone checking company registration information for professional work.

#### 5. What I would prioritize for judging

| Priority | Requirement | Importance |
| --- | --- | --- |
| 1 | Search accuracy and typo tolerance | Critical |
| 2 | Clean, professional visual design | Critical |
| 3 | Correct company disambiguation | Critical |
| 4 | Filters and combined filtering | High |
| 5 | Mobile responsiveness | High |
| 6 | Empty, error and long-input states | High |
| 7 | Performance and accessibility | High |
| 8 | Free deployment and working public URL | Mandatory |

#### 6. Definition of done

I would consider the project complete only when:

- All 600 CSV records are loaded correctly.
- Current names, old names and company numbers are searchable.
- Typographical mistakes produce relevant matches.
- Search results are ranked intelligently.
- Duplicate names are distinguishable.
- State and status filters work independently and together.
- Search and filters can be cleared.
- Empty, no-match and long-input states are polished.
- Desktop and mobile layouts are tested.
- No console errors or broken functionality.
- Public deployment is accessible without authentication.
- The deployed application uses the complete dataset.

**My final interpretation**

This assignment is testing three things simultaneously:

- **Engineering:** Can you build reliable fuzzy search over real structured data?
- **Product thinking:** Can you anticipate how professionals actually search for companies?
- **Design:** Can you make the experience feel like a trustworthy commercial product?

One thing I would particularly avoid: building a flashy landing page with an average search implementation. The search experience itself is the product.

My recommendation: Build a polished, single-page company search application with Fuse.js, React and TypeScript. Spend more effort on search relevance, result clarity and edge cases than on unnecessary features.

And yes, I'll keep the feedback direct throughout this project. If something is technically weak, visually generic or unlikely to impress the evaluators, I'll say so rather than pretend it's good.

> *Chat paused until usage resets at 10:19 PM — You’ve reached the limit for chats that include files or images. Start a new text-only chat or upgrade to continue now.*
