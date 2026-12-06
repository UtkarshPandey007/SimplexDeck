# SimplexDeck — Linear Programming & Sensitivity Suite

An interactive web suite for solving Linear Programming (LP) problems with exact `BigInt` rational arithmetic and symbolic Big-M penalties.

## Features
- **5 Optimization Modes**:
  - **Standard Simplex** (Bland's anti-cycling rule)
  - **Two-Phase Simplex** (Phase I artificial elimination + redundant-row cleanup)
  - **Big-M Method** (exact symbolic `M` arithmetic)
  - **Dual Simplex** (most-negative `x_B` leaving rule + dual max ratio)
  - **Sensitivity Analysis Lab** (RHS ranges & shadow prices, cost ranges, element $\Delta a_{rk}$ bounds, add variable, delete variable)
- **2D Feasible Region & Pivot Trajectory Plotter** on HTML5 Canvas
- **Step-by-Step Tableau Deck** with fraction/decimal toggle and pivot highlights

## Repository Structure
```text
├── assets/
│   └── favicon.svg
├── css/
│   └── styles.css
├── js/
│   ├── math-engine.js
│   ├── lp-solvers.js
│   ├── sensitivity.js
│   ├── canvas-plot.js
│   └── app.js
├── index.html
├── vercel.json
└── README.md
```

## Local Preview
Serve the directory with any static file server (e.g. `npx serve .`) or open `index.html` in a browser.

## Deployment
Configured as a static site for **Vercel** (`vercel.json`). Push to GitHub and import into Vercel, or run `npx vercel --prod`.
