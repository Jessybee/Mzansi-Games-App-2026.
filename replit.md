# MzansiGames

## Overview

MzansiGames is a South African-themed gaming platform designed to celebrate and showcase South African culture through engaging and interactive games. The project aims to offer a unique gaming experience that resonates with local audiences and introduces global players to the rich heritage of South Africa. Currently, the platform features a diverse range of games, including memory, arcade, word puzzles, and logic puzzles, all infused with distinct South African flavors. The long-term vision is to expand the platform with more culturally relevant games, fostering a sense of community and pride while also having market potential as a leading casual gaming platform in the region.

## User Preferences

Preferred communication style: Simple, everyday language.

**CRITICAL: Leaderboard data must remain constant throughout ALL updates.** Never modify, reset, or delete existing leaderboard/score data in the database during any code changes or updates. All player scores and rankings are permanent.

## System Architecture

### Frontend Architecture
The frontend is built with React 18 and TypeScript, utilizing Wouter for client-side routing and TanStack React Query for efficient server state management and caching. Styling is handled by Tailwind CSS, incorporating a custom South African-inspired color palette. UI components are sourced from shadcn/ui, built on Radix UI primitives. Animations are powered by Framer Motion, and celebratory effects use canvas-confetti. Custom fonts include Fredoka, Nunito, and Space Mono.

### Backend Architecture
The backend runs on Node.js with Express, written in TypeScript with ESM modules. esbuild is used for server bundling, while Vite handles the client-side build process. The API follows a REST pattern with endpoints defined in a shared routes file, validated using Zod schemas.

### Data Storage
PostgreSQL is the chosen database, managed through Drizzle ORM. The schema includes dedicated tables for `scores` (Memory Match), `flappy_scores` (Flappy Hadeda), `quiz_scores` (Mzansi Quiz), `potjiekos_scores` (Potjiekos), and `logic_puzzle_completions` (Logic Puzzles) to store game-specific metrics and player progress. Drizzle Kit is used for database migrations.

### Shared Code
A `/shared` directory centralizes schema definitions and API route contracts. Zod schemas ensure robust validation for both database models and API input/output, facilitating type safety across the frontend and backend via drizzle-zod.

### Development Setup
Development leverages a Vite dev server with Hot Module Replacement (HMR), proxied through Express. The build process separates client (Vite) and server (esbuild) builds. Path aliases (`@/`, `@shared/`, `@assets/`) streamline imports.

### UI/UX Decisions
The platform features a consistent South African aesthetic through its custom color palette and themed content. Game interfaces are designed for intuitive user experience, incorporating animations and clear feedback mechanisms. Logic puzzles offer varied layouts (vertical, grid-based) and interaction models (drag-and-drop, tap-to-select). Progress tracking and leaderboards are integrated to enhance engagement.

### Feature Specifications
*   **Memory Match**: Classic pair-matching with SA imagery.
*   **Flappy Hadeda**: Multi-level arcade game with unique SA-themed stages and seamless transitions. Collectibles and varied obstacles are present.
*   **Eish-Kom!**: Hangman game with a load shedding theme and SA vocabulary.
*   **Potjiekos**: Word puzzle challenging players to form words from scrambled SA-themed letters.
*   **Logic Puzzles**: A wide array of brain teasers including River Crossings, Balance Scales, Towers of Hanoi (Kota Builder), Resource Transport (The Great Trek), Mazes (Springbok Strategy, Pango's Path, Braaibroodjie Dash), Peg Solitaire (The Kraal), Truths & Lies (Commission of Inquiry, The Missing Koesister), and Einstein Riddles (Who Owns the Galjoen?). Puzzles feature SA cultural themes, custom mechanics, and progress tracking.
*   **Rank Rage**: Sliding puzzle with a taxi rank theme, offering multiple difficulty tiers and unlocked levels.
*   **Mzansi Quiz**: Trivia game covering SA history, nature, culture, and geography, featuring a timed format, "Airtime" scoring, "Data Bundle" lives, and a ranking system with SA slang messages.

## External Dependencies

### Database
- **PostgreSQL**: Used for all persistent data storage, configured via `DATABASE_URL`.
- **node-postgres**: Underlying PostgreSQL client library.

### Third-Party UI Libraries
- **Radix UI**: Provides accessible and unstyled UI primitives.
- **Embla Carousel**: Used for implementing carousel components.
- **Vaul**: A drawer component.
- **cmdk**: A command palette component.
- **react-day-picker**: For calendar and date selection functionalities.

### Development Tools
- **Replit Plugins**: `vite-plugin-runtime-error-modal`, `cartographer`, `dev-banner` for Replit-specific integration.
- **PostCSS/Autoprefixer**: For CSS processing and vendor prefixing.

### Optional Image Assets
- Custom card images and background images can be integrated, with Lucide icons serving as a fallback.