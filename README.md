# BMW M Series

React and Tailwind CSS starter for the desktop and phone parallax showcase.

## Run locally

Use Node.js 20.19+ or 22.12+.

```bash
npm ci
npm run dev
```

Use `npm run build` to compile a production build.

## Folder structure

| Path | Purpose |
| --- | --- |
| `src/App.jsx` | Compose the homepage sections in scroll order. |
| `src/sections/` | Hero, paint gallery, performance, exterior design, model lineup, M Hybrid, heritage, and closing section. |
| `src/components/` | Shared UI such as navigation, swatch picker, model tabs, and footer. |
| `src/animations/` | Scroll timeline, headlight reveal, and transition logic. |
| `src/data/` | Model, paint, performance, and heritage content. |
| `src/assets/cars/` | Optimised car and detail images. |
| `src/styles/` | Tailwind entry point, Poppins typography, and theme colours. |

Use the same React sections for desktop and phone, with responsive layout classes and motion settings that adapt to viewport size.
