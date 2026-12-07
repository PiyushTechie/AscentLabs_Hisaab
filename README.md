# Hisaab — Split Expenses with Your Squad

**Hisaab** is a fast, zero-backend group expense splitter built with **React, TypeScript, Vite, Zustand, and Tailwind CSS**. Create multiple groups, add squad members, log and edit expenses in any ISO currency, visualize category spending, and settle up in **at most `N − 1` transactions** — with everything persisted automatically in `localStorage`.

---

## Key Features

- **Multi-Group Management**: Switch between independent groups (*Squad*, *Goa Trip*, *Flat 402*, etc.) using an animated pill tab bar, rename groups, or delete them safely via a **Hold-to-Delete** confirmation dialog.
- **Squad Members with Guardrails**: Add up to 20 members per group with letters-only validation, 2-letter circular avatars, and expense-safe removal (members referenced in active expenses are locked to prevent broken splits).
- **Multi-Currency Expense Logging**: Supports all ISO 4217 currencies via `Intl.supportedValuesOf('currency')` with a searchable currency selector, integer minor-unit math, and strict bounds (`0.01` to `10,000,000.00`).
- **Interactive Group Summary**: Displays **Total Spend**, **Expenses**, **Squad Members**, an interactive **Donut Chart**, and a clickable **Category Breakdown** (`Food`, `Transport`, `Accommodation`, `Groceries`, `Other`) that filters the expense history.
- **Settle-Up Plan (`<= N − 1` Transactions)**: Computes exact zero-sum balances and simplified payments, complete with per-row **Mark Paid** checkboxes, **Copy Summary**, and **Share on WhatsApp**.
- **Centralized Persistence**: Single Zustand store with `persist` middleware (`hisaab_state_v1`) and schema sanitization on hydration.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 19 + TypeScript |
| **Build Tool** | Vite 8 |
| **Styling & Typography** | Tailwind CSS v4 + Fontshare (**Amulya** & **Synonym**) |
| **State & Persistence** | Zustand (`persist` middleware &rarr; `localStorage`) |
| **Testing & Linting** | Vitest + jsdom, `oxlint` |
| **Deployment** | Static hosting (Vercel-ready via `vercel.json`) |

---

## Getting Started

### Prerequisites
- **Node.js** `>= 18` (tested on `v22.16.0`)
- **npm** `>= 9`

### Install & Run Locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`).

### Available Scripts

```bash
npm run dev      # Start local development server
npm test         # Run unit + 250 randomized property tests (Vitest)
npm run build    # Type-check (tsc -b) and build production bundle into dist/
npm run lint     # Run oxlint across src/
npm run preview  # Preview the production build locally
```

---

## How the Settle-Up Algorithm Works

Implemented in [`src/utils/settleUp.ts`](src/utils/settleUp.ts):

1. **Integer Minor-Unit Precision (Exact Zero-Sum)**
   - All expense amounts are parsed and stored as integer minor units (`amountPaise`, e.g., `₹100.00` = `10000`).
   - For each expense, the payer is credited `+amountPaise`.
   - Across `k` unique participants, each owes `baseShare = Math.floor(amountPaise / k)`, and the `remainder = amountPaise % k` extra units are distributed `+1` each to the first `remainder` participants.
   - Because `baseShare * k + remainder === amountPaise`, the sum of all net balances in a group is **always exact `0`**.

2. **Greedy Creditor–Debtor Matching (`<= N − 1` Transactions)**
   - Members with `netPaise > 0` are partitioned into **creditors** and members with `netPaise < 0` into **debtors**.
   - At each step, the **largest debtor** pays the **largest creditor** `min(|debtor|, creditor)` units.
   - Every step settles at least one person's balance to `0`, guaranteeing **at most `N − 1` transactions** for `N` people with non-zero balances.
   - *Note*: Finding the *absolute mathematical minimum* number of transactions is NP-hard (equivalent to partitioning balances into the maximum number of zero-sum subsets). Greedy matching runs in `O(N²)` time, is deterministic, and reliably stays within `N − 1`.

---

## Sample Output

Given 3 members (**Aarav**, **Bhavna**, **Chirag**) in `INR`:
- **Dinner** (`Food`): `₹1,200.00` paid by **Aarav**, split equally among all 3 (`₹400.00` each)
- **Cab** (`Transport`): `₹450.00` paid by **Bhavna**, split equally among all 3 (`₹150.00` each)

**Group Summary**
- Total Spend: `₹1,650.00` | Expenses: `2` | Squad Members: `3`
- By Category: `Food` `₹1,200.00` (`73%`) | `Transport` `₹450.00` (`27%`)

**Net Balances**
| Member | Paid | Share | Net |
| :--- | ---: | ---: | ---: |
| Aarav | ₹1,200.00 | ₹550.00 | `+₹650.00` |
| Bhavna | ₹450.00 | ₹550.00 | `-₹100.00` |
| Chirag | ₹0.00 | ₹550.00 | `-₹550.00` |
| **Sum** | | | **₹0.00** |

**Settle-Up Plan** (*2 simplified payments to settle all debts*)
- **Chirag** &rarr; **Aarav**: `₹550.00`
- **Bhavna** &rarr; **Aarav**: `₹100.00`

> *Add a screenshot of your running dashboard here before publishing (e.g., `![Hisaab Dashboard](./screenshot.png)`).*

---

## Project Structure

```text
Hisaab/
├── index.html                        # CSP meta headers + Fontshare font links
├── vercel.json                       # Production HTTP security & caching headers
├── vite.config.ts                    # Vite + Tailwind v4 + Vitest configuration
├── public/                           # App logo, category GIFs, and UI icons
└── src/
    ├── types/hisaab.ts               # Core types, limits, and ISO currency metadata
    ├── utils/
    │   ├── settleUp.ts               # Pure integer-unit settle-up algorithm
    │   ├── settleUp.test.ts          # Edge-case + 250 randomized property tests
    │   └── format.ts                 # Currency formatting & strict amount parsing
    ├── store/
    │   ├── hisaabStore.ts            # Single Zustand persist store + hydration sanitizer
    │   └── hisaabStore.test.ts       # Store, persistence, and validation tests
    └── components/
        ├── Header.tsx                # Navbar with Hisaab brand logo
        ├── GroupBar.tsx              # Group tabs, New Group, Rename, Hold-to-Delete
        ├── GroupSummaryCard.tsx      # Hero Total Spend, DonutChart, category filters
        ├── PeoplePanel.tsx           # Squad member input, avatars, expense-safe lock
        ├── ExpenseForm.tsx           # Log/Edit expense with MoneyInput & SelectorChips
        ├── ExpenseList.tsx           # Filterable expense history with Edit/Delete
        ├── BalancesCard.tsx          # Per-person Paid / Share / Net table
        ├── SettleUpCard.tsx          # Simplified payments, Mark Paid, Copy, WhatsApp
        └── ui/                       # Reusable UI primitives (VercelTabs, DonutChart, etc.)
```

---

## Security & Deployment

- **HTTP & CSP Security**: Configured in [`index.html`](index.html) and [`vercel.json`](vercel.json) (`Content-Security-Policy`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, and `Strict-Transport-Security`).
- **Storage Hardening**: `useHisaabStore` sanitizes persisted `localStorage` payloads on hydration, discarding invalid, negative, non-integer, or out-of-bounds values.
- **Deploy to Vercel**: Import the repository in Vercel with default Vite settings (**Build Command**: `npm run build`, **Output Directory**: `dist`).
