# Moneywise — Student Pocket Money & Savings Tracker

Moneywise is a browser-based student money tracker built with React, TypeScript, and Vite. It helps students log pocket money received and daily expenses in Indian Rupees (₹), analyze spending by category, track a monthly budget and no-spend streak, earn savings milestones, explore long-term SIP investments, and make steady progress toward a dated savings goal.

## Features

- **Add, Edit & Delete Entries (F1, F3)**: Log Date, Money In / Out, Category (`Pocket Money`, `Food and Snacks`, `Travel`, `Books`, `Entertainment`, `Supplies`, etc.), Amount (₹), and optional note with strict validation against blank fields, zero/negative numbers, and impossible or future dates.
- **Browser Persistence & Saved History (F2)**: All records, savings goal, monthly budget, and profile preferences are stored automatically in browser `localStorage` with a **Show All Saved Records** view sorted newest first.
- **Search & Filter (F4)**: Filter records by type (`All` / `In` / `Out`), category, date range, `"This Week"` (last 7 days including today), or keyword search.
- **Dated Savings Goal & Charts (F5)**: Set a target item, rupee amount, and target date with live progress bar, interactive Spending by Category donut chart, and a 7-day weekly cashflow chart.
- **Smart Alerts, Monthly Budget, No-Spend Streak & Milestones (F6)**:
  - Dynamic daily savings calculation (`Save ₹X a day to reach your goal in Y days`)
  - Live category share alert (`Food and Snacks are 45% of your spending`)
  - Monthly spending budget tracker and consecutive no-spend day streak
  - Unlockable **Savings Milestones & Badges**
  - **Money Coach** with an instant browser-based **Smart Plan** (no API key required) plus optional **Gemini AI** integration via `/api/coach` when `GEMINI_API_KEY` is configured server-side
- **Personal Profile & SIP Planner (Desktop & Tablet)**: Choose a role (`Student`, `Job`, `Profession`, `Business`, `Other`), select hobbies, and view illustrative SIP compounding projections across `5y, 10y, 20y, 30y, 40y, 50y, 60y`.

## Tools, Libraries & AI Used

- **App Builder**: Google AI Studio Build
- **Frontend Framework**: React 19, TypeScript, Vite
- **Styling & Icons**: Tailwind CSS v4, Lucide React
- **Fonts**: Plus Jakarta Sans, DM Sans, JetBrains Mono (Google Fonts)
- **Backend / AI Proxy**: Express, `@google/genai` (`gemini-4-hydrogen`)
- **Storage**: Browser `localStorage` (no login or database required; sample dataset uses fictional data only)

## Publish Publicly on GitHub (GitHub Pages)

This repository includes `.github/workflows/deploy-pages.yml` so GitHub can automatically host the live public website for free.

1. **Create a new public repository** on [GitHub](https://github.com/new) (for example, `moneywise-tracker`). Do not initialize it with another README or `.gitignore`.
2. **Download / open your project folder** locally and push the code to GitHub:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: Moneywise student money tracker"
   git branch -M main
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/<YOUR_REPO_NAME>.git
   git push -u origin main
   ```

3. **Enable GitHub Pages**:
   - Open your repository on GitHub and go to **Settings → Pages**.
   - Under **Build and deployment → Source**, choose **GitHub Actions**.
   - Wait ~1 minute for the **Deploy Moneywise to GitHub Pages** workflow in the **Actions** tab to finish.
   - Your public URL will be live at `https://<YOUR_GITHUB_USERNAME>.github.io/<YOUR_REPO_NAME>/`.

> **Optional Full-Stack Hosting (with Gemini AI Coach)**: GitHub Pages hosts static frontend files, so the browser-based **Get Smart Plan**, charts, goals, and history all work out of the box. To also run `/api/coach` with Gemini AI, deploy to a Node host (such as Render, Railway, or Google Cloud Run) with `npm run build` and `npm start`, and add `GEMINI_API_KEY` in the host's environment secrets.

## Local Development

```bash
npm install
npm run dev
```

To build and run in production mode:

```bash
npm run build
npm start
```

> **Security Note**: `.gitignore` excludes `.env*` files. Never commit passwords, API keys, or real personal details to a public GitHub repository.
