# Airt Ink Calculator Platform

A production-ready Next.js + React + Tailwind MVP for a fast, extensible calculator platform.

## Included MVP Features

- Standard calculator: +, -, ×, ÷
- Scientific functions: `sin`, `cos`, `tan`, `log`, `sqrt`, powers, parentheses
- Expression parser (Shunting-Yard + RPN evaluator), no `eval`
- Live result preview while typing expressions
- Keyboard support for numbers/operators/enter/backspace/escape
- Error handling (divide by zero, invalid expression, bad parentheses)
- Local history panel (persisted in browser localStorage)
- Clear / Undo / Copy result / Dark mode toggle
- Responsive glassmorphism-inspired UI with touch feedback

## Project Structure

```text
.
├── package.json
├── next.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── tsconfig.json
├── src
│   ├── app
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components
│   │   └── calculator
│   │       ├── CalculatorApp.tsx
│   │       ├── CalculatorButton.tsx
│   │       ├── DisplayPanel.tsx
│   │       └── HistoryPanel.tsx
│   └── lib
│       ├── calculator-engine.ts
│       └── history.ts
└── public
```

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start development server:
   ```bash
   npm run dev
   ```
3. Open:
   ```text
   http://localhost:3000
   ```

## Deploy

This app is ready to deploy to **Vercel** or **Netlify**.

- Vercel: import the repo and deploy with default Next.js settings.
- Netlify: use Next.js runtime; build command `npm run build`, publish `.next`.

## Future-ready Expansion (not fully built)

- Unit converters
- Finance calculators
- Saved calculations with user accounts
- PWA install + offline support
