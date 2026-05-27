# KoinX — Tax Loss Harvesting Tool

A responsive React application for optimising cryptocurrency taxes through strategic loss harvesting.

![Tax Loss Harvesting](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## Screenshots

### Full View — Pre & After Harvesting Cards + Holdings Table
> The two capital gains cards update in real-time as you select/deselect holdings in the table below.

### After Selecting Holdings — Savings Badge Appears
> When selecting assets reduces your total realised gains, a savings notification is shown on the "After Harvesting" card.

---

## Features

- **Pre Harvesting Card** — shows current capital gains (STCG & LTCG profits, losses, net, realised total)
- **After Harvesting Card** — updates in real-time as holdings are selected; shows how much you save
- **Holdings Table** — sortable, selectable list of all crypto holdings with gain/loss per asset
- **Select All / Deselect All** — header checkbox with indeterminate state
- **View All toggle** — initially shows 5 holdings, expandable to all
- **Loading skeletons** — animated shimmer while API data loads
- **Error state** — graceful error display if data fetch fails
- **Fully responsive** — works on mobile, tablet, and desktop
- **Logo fallback** — shows coin initials if image fails to load

---

## Tech Stack

| Layer | Choice |
|---|---|
| Framework | React 18 |
| Styling | CSS Modules (scoped, no runtime) |
| State Management | React Context API + `useMemo` |
| API Mocking | Promise-based mock with simulated network delay |
| Fonts | DM Sans + DM Mono (Google Fonts) |

---

## Project Structure

```
src/
├── api/
│   └── mockApi.js          # Mock Holdings + Capital Gains APIs
├── components/
│   ├── Header.jsx           # App header with logo
│   ├── Header.module.css
│   ├── InfoBanner.jsx       # Explanatory info strip
│   ├── InfoBanner.module.css
│   ├── GainCard.jsx         # Pre/After harvesting capital gains card
│   ├── GainCard.module.css
│   ├── HoldingsTable.jsx    # Selectable holdings table
│   └── HoldingsTable.module.css
├── context/
│   └── HarvestingContext.js # Global selection state via React Context
├── hooks/
│   └── usePortfolioData.js  # Data fetching hook
├── utils/
│   └── format.js            # Number/currency formatting helpers
├── App.js                   # Root component, after-harvesting logic
├── App.module.css
├── index.js
└── index.css                # Global reset & CSS variables
```

---

## Setup & Running Locally

### Prerequisites

- Node.js **v16+**
- npm or yarn

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/YOUR_USERNAME/koinx-tax-loss-harvesting.git
cd koinx-tax-loss-harvesting

# 2. Install dependencies
npm install

# 3. Start the development server
npm start
```

The app opens at **http://localhost:3000**.

### Build for Production

```bash
npm run build
```

Output goes to `/build` — ready to deploy on Vercel or Netlify.

---

## Deployment (Vercel)

1. Push the repo to GitHub
2. Go to [vercel.com](https://vercel.com) → **New Project**
3. Import the GitHub repo
4. Leave all defaults as-is (Create React App is auto-detected)
5. Click **Deploy**

---

## How the Logic Works

### Pre Harvesting
Reads directly from the Capital Gains API:
```
Net STCG = stcg.profits - stcg.losses
Net LTCG = ltcg.profits - ltcg.losses
Realised Capital Gains = Net STCG + Net LTCG
```

### After Harvesting
For each selected holding:
- If `stcg.gain > 0` → add to `stcg.profits`
- If `stcg.gain < 0` → add `|gain|` to `stcg.losses`
- Same logic for `ltcg.gain`

The "You're going to save ₹X" badge shows only when `preRealised > afterRealised`.

---

## Assumptions

1. Holdings with the same coin symbol but different `coinName` (e.g., two USDC entries) are treated as separate assets — keyed by `coin + coinName`.
2. Gain values below `1e-10` are treated as negligible (floating point noise) and displayed as `~₹0.00`.
3. Holdings are sorted by total absolute gain magnitude (highest impact first) to surface the most useful harvest candidates.
4. API calls are mocked with a ~900ms delay to simulate real network behaviour. No actual server is required.
5. The "Amount to Sell" column shows `totalHolding` for selected rows (full position sell).
6. Prices are displayed in INR (₹) as per the assignment's Indian tax context.

---

## License

MIT
