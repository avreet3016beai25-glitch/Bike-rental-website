# Rydo – Premium Bike Rentals in India

Rydo is a responsive bike-rental frontend built with React 18, React Router, and Vite. Existing branding, styles, images, and rental content are reused; the HTML pages and `github-backup/` folder are retained as legacy/reference files. The React app is served from the root `index.html` and renders from `src/main.jsx`.

## Run locally

```powershell
npm ci
npm run dev
```

Vite prints the local URL. Create and preview a production build with:

```powershell
npm run build
npm run preview
```

## Features

- Fleet search, city/category filters, sorting, wishlist, and side-by-side comparison for up to three bikes.
- Date-validated booking quotes, coupons, add-ons, browser-local booking conflict checks, confirmations, and invoices.
- My Rydo dashboard with upcoming/previous rides, details, cancellations, and saved bikes.
- Local fleet admin for adding, editing, and deleting bike listings.
- Budget/category recommendations, persistent light/dark theme, and existing routes, loyalty, safety, KYC, and support demos.

Bookings, wishlist, theme, and admin fleet edits use `localStorage` in the current browser. There is no backend, shared account data, payment processing, or secure admin authentication; the admin screen is a frontend demo.

## Deployment

For Vercel, use the Vite preset, build command `npm run build`, and output directory `dist`.

GitHub Pages builds set `GITHUB_ACTIONS=true` in the workflow, which configures Vite's repository subpath. Other hosts use the site root.
