# Dimension — Personal Space & Time Journal

A minimalist, cinematic personal blog platform exploring astronomy, space & time, and modern software engineering — featuring a real-time **Three.js Schwarzschild Black Hole** shader background on a Pure Obsidian (`#000000`) interface.

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI Components:** `shadcn/ui` (Radix UI — `Button`, `Input`, `Select`)
- **Icons:** `lucide-react`
- **3D Graphics:** Three.js (4-Pass Real-Time GLSL Raymarching Black Hole + Optical Bloom)
- **Typography:** Plus Jakarta Sans, Inter Variable, Anuphan

## Current Features

- **Responsive Navigation Bar (`NavBar`):** Floating frosted-glass navbar with brand mark, `Log in` / `Sign up` actions, and mobile dropdown drawer.
- **Interactive 3D Hero Section (`HeroSection` & `BlackHoleCanvas`):** Real-time gravitational-lensing black hole simulation with interactive 3D drag-to-orbit controls and deep-space starfield.
- **Article Section (`ArticleSection`):** Featured cinema story card (JWST Phantom Galaxy M74) plus responsive category filters (`All`, `Space & Time`, `Engineering`, `Design`) and article search (`Input` on desktop, `Input` + `Select` dropdown on mobile).
- **Footer (`Footer`):** Contact icon links (`lucide-react`) and smooth back-to-top `Home page` link.

## Project Structure

```text
my-dimension-blog/
├── public/
│   └── img-phantom.jpg
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.jsx
│   │   │   ├── input.jsx
│   │   │   └── select.jsx
│   │   ├── ArticleSection.jsx   # Default export (Featured card, filters, search)
│   │   ├── BlackHoleCanvas.jsx  # Real-time Three.js GLSL black hole canvas
│   │   └── WebSection.jsx       # Named exports (NavBar, HeroSection, Footer)
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── components.json
├── jsconfig.json
├── package.json
└── vite.config.js
```

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Roadmap

- [x] Project setup (React, Vite, Tailwind CSS v4, shadcn/ui, lucide-react)
- [x] Landing page `NavBar` & 3D `HeroSection`
- [x] Modularize components (`WebSection`, `ArticleSection`) & add `Footer`
- [ ] Article cards grid, category filtering & live search logic
- [ ] Article detail page with likes, shares, and comments
- [ ] Member authentication & Admin CMS
