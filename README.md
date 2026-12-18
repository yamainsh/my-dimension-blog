# My-Dimension — Personal Space & Time Journal

A minimalist, cinematic personal blog platform exploring astronomy, cosmology, spacetime, and space engineering — featuring a real-time **Three.js Black Hole** hero and **interactive 3D physics labs** on a Pure Obsidian (`#000000`) interface.

## Tech Stack

- **Framework:** React 19 + Vite 8
- **Routing:** React Router v7 (`react-router-dom`)
- **Data Fetching:** Axios (`axios`)
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **UI & Notifications:** `shadcn/ui` (Radix UI — `Button`, `Input`, `Select`, `AlertDialog`), `sonner`
- **Icons:** `lucide-react`
- **3D Graphics:** Three.js + Custom GLSL Shaders (4-Pass Real-Time Black Hole & Interactive 3D Space Labs)
- **Typography:** Plus Jakarta Sans, Inter Variable, Anuphan

## Current Features

- **Responsive Navigation Bar (`NavBar`):** Floating frosted-glass navbar with `My-Dimension` brand, clickable `Techup.th` badge ([techupth.com](https://www.techupth.com/)), route-aware navigation links (`Overview`, `Space & Time`, `Engineering`, `About`), `Log in` / `Sign up` actions, and mobile dropdown drawer.
- **Interactive 3D Hero Section (`HeroSection`, `BlackHoleCanvas` & `MobileOrbitJoystick`):**
  - Lazy-loaded 4-pass GLSL Three.js black hole with `IntersectionObserver` auto-pause and portrait-adaptive framing.
  - Desktop drag-to-orbit controls and a translucent circular **Mobile Orbit Joystick** (`md:hidden`, 60fps interactive boost, double-tap to reset).
- **Article Section (`ArticleSection` & `BlogCard`):**
  - Featured story card with spotlight hover effect and `3D Lab` badge.
  - Apple-style sliding pill category tabs (`All`, `Space & Time`, `Engineering`, `Design`) synced with mobile `shadcn/ui` `Select` (`position="popper"`).
  - Live debounced search (`Title`, `Description`, `Content`) with a **Pure Obsidian autocomplete suggestion dropdown** linking directly to `/post/:postId`.
  - Axios-powered fetching from `public/posts.json` (18 Space & Time articles with 18 unique `.webp` JWST/space images), ISO 8601 date formatting, `Loading...` spinner state, and **"View More"** pagination (6 posts per page, append-on-demand).
  - Scroll-glide reveal animations and **Author & Creator** profile card linking to [GitHub](https://github.com/yamainsh).
- **Interactive Article Detail Page (`ViewPostPage`):**
  - Reading progress hairline, full-bleed cinematic JWST header, sticky chapter outline, and **Next Dimensions** related articles.
  - **Lazy-Loaded 3D Physics Labs (`src/components/three/`):**
    - `InteractiveSpaceLab` — 3 category-adaptive Three.js labs (*Spacetime Curvature & Dual Clocks*, *JWST 18-Segment Gold Mirror Calibration*, *3D Spiral Galaxy Spectral Mapping*) with 1-click presets, live physics insights, and hands-on missions.
    - `EventHorizonEscapeLab` — 3D Geodesic Light-Ray & Event Horizon waterfall simulator with 8 volumetric 3D light tubes and beam toggle.
  - Engagement bar with **Like**, **Copy Link** (with `sonner` toast notification), **Social Share** (Facebook, LinkedIn, X), **Comment** form, and Pure Obsidian **Radix UI `AlertDialog`** prompting unauthenticated users to create an account or log in.
- **404 Not Found Page (`NotFoundPage`):** Pure Obsidian fallback route (`*`) with `Go To Homepage` CTA.
- **Footer (`Footer`):** Contact icon links (`lucide-react`) and `Home page` route link.

## Project Structure

```text
my-dimension-blog/
├── public/
│   ├── favicon.svg
│   ├── data/
│   │   └── posts.json                   # 18 Space & Time articles (ISO dates, markdown content, inline figures & 3D lab tags)
│   └── images/
│       ├── articles/
│       │   └── img-*.webp               # 18 unique optimized WebP space/JWST images
│       └── profile/
│           └── profile-oreo.webp
├── src/
│   ├── pages/
│   │   ├── HomePage.jsx                 # Landing page (/) with hash scroll support
│   │   ├── ViewPostPage.jsx             # Interactive article page (/post/:postId)
│   │   └── NotFoundPage.jsx             # 404 fallback page (*)
│   ├── components/
│   │   ├── three/
│   │   │   ├── BlackHoleCanvas.jsx      # Lazy-loaded 4-pass GLSL black hole background
│   │   │   ├── InteractiveSpaceLab.jsx  # Lazy-loaded 3-mode 3D Active Learning Physics Lab
│   │   │   ├── EventHorizonEscapeLab.jsx# Lazy-loaded 3D Geodesic Light-Ray Escape Lab
│   │   │   └── MobileOrbitJoystick.jsx  # Circular touch joystick for mobile hero orbit
│   │   ├── ui/
│   │   │   ├── button.jsx
│   │   │   ├── input.jsx
│   │   │   └── select.jsx
│   │   ├── ArticleSection.jsx           # Featured card, tabs, search dropdown, Axios pagination grid, Author card
│   │   ├── BlogCard.jsx                 # Reusable linked article card with 3D Lab badge
│   │   └── WebSection.jsx               # Named exports (NavBar, HeroSection, Footer)
│   ├── App.jsx                          # BrowserRouter Routes + Sonner Toaster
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

- [x] Project setup (React 19, Vite 8, Tailwind CSS v4, shadcn/ui, lucide-react)
- [x] Landing page `NavBar` & real-time Three.js Black Hole `HeroSection`
- [x] Modularize components (`WebSection`, `ArticleSection`, `BlogCard`) & add `Footer`
- [x] Mobile optimization (WebP imagery, adaptive 3D DPR, auto-pause, circular mobile orbit joystick)
- [x] Axios data fetching, category filter, debounced search dropdown, "View More" pagination & loading state
- [x] React Router (`/`, `/post/:postId`, `*`), interactive 3D Space Labs, Sonner copy toast, social sharing & login AlertDialog
- [ ] Member authentication & Admin CMS
