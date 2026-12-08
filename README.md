# My-Dimension — Personal Space & Time Journal

A minimalist, cinematic personal blog platform exploring astronomy, space & time, and modern software engineering — featuring a real-time **Three.js Black Hole** simulation on a Pure Obsidian (`#000000`) interface.

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI Components:** `shadcn/ui` (Radix UI — `Button`, `Input`, `Select`)
- **Icons:** `lucide-react`
- **3D Graphics:** Three.js + Custom GLSL Shaders (Real-Time Black Hole Simulation)
- **Typography:** Plus Jakarta Sans, Inter Variable, Anuphan

## Current Features

- **Responsive Navigation Bar (`NavBar`):** Floating frosted-glass navbar with `My-Dimension` brand, `Techup.th` badge, navigation links (`Overview`, `Space & Time`, `Engineering`, `About`), `Log in` / `Sign up` actions, and mobile dropdown drawer.
- **Interactive 3D Hero Section (`HeroSection` & `BlackHoleCanvas`):** Real-time Three.js black hole background with 3D drag-to-orbit controls and deep-space starfield.
- **Article Section (`ArticleSection` & `BlogCard`):**
  - Featured cinema story card (JWST Phantom Galaxy M74) with spotlight hover effect.
  - Apple-style sliding pill category tabs (`All`, `Space & Time`, `Engineering`, `Design`) synced with mobile `shadcn/ui` `Select` dropdown.
  - Live real-time article search (`shadcn/ui` `Input`) with clear button and empty state.
  - Responsive 6-article grid (`BlogCard` via props) with unique ESA/NASA James Webb Space Telescope cover photography and staggered glide-in animations.
  - Scroll-glide reveal animations (`IntersectionObserver`) and **Author & Creator** profile card linking to [GitHub](https://github.com/yamainsh).
- **Footer (`Footer`):** Contact icon links (`lucide-react`) and smooth back-to-top `Home page` link.

## Project Structure

```text
my-dimension-blog/
├── public/
│   ├── img-carina.webp
│   ├── img-deep-field.webp
│   ├── img-phantom.webp
│   ├── img-pillars.webp
│   ├── img-quintet.webp
│   ├── img-ring-nebula.webp
│   └── profile-oreo.webp
├── src/
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.jsx
│   │   │   ├── input.jsx
│   │   │   └── select.jsx
│   │   ├── ArticleSection.jsx   # Default export (Featured card, tabs, search, grid, Author card)
│   │   ├── BlackHoleCanvas.jsx  # Real-time Three.js 4-pass GLSL black hole canvas
│   │   ├── BlogCard.jsx         # Reusable article card component (props-driven)
│   │   └── WebSection.jsx       # Named exports (NavBar, HeroSection, Footer)
│   ├── data/
│   │   └── blogPosts.js         # 6 curated articles with JWST photography
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── components.json
├── eslint.config.js
├── index.html
├── jsconfig.json
├── package.json
├── vercel.json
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
- [x] Landing page `NavBar` & real-time Three.js Black Hole `HeroSection`
- [x] Modularize components (`WebSection`, `ArticleSection`, `BlogCard`) & add `Footer`
- [x] Responsive 6-article grid, interactive sliding category tabs, live search, Author card & animations
- [ ] Article detail page with likes, shares, and comments
- [ ] Member authentication & Admin CMS
