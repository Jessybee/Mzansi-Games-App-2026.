# MzansiGames

## Overview

A South African-themed gaming platform featuring multiple games that celebrate SA culture. Currently includes:

1. **Memory Match** - Match pairs of iconic South African images. Test your memory with wildlife, food, landmarks and more!

2. **Flappy Hadeda** - Guide the famous Hadeda ibis through obstacles. Features a multi-level Stage System:
   
   **Level 1: Tutorial**
   - **Practice Stage** (8 obstacles): Learn the basics
   - **Walls Stage** (8 obstacles): Walls with varied heights, grass and fynbos decorations
   - Every 8 obstacles: Background color shifts + butterflies spawn (collectible for points)
   
   **Level 2: Cape Town**
   - **Waterfront Stage** (15 points): V&A Waterfront with donuts to collect and shopping bags to avoid
   - **Table Mountain Stage** (5 points): A 32% bigger Table Mountain challenge worth 5 points (blue sky background only)
   - **Township Stage** (8 obstacles): Spazas with kota shops side-by-side, plus electric power lines at the top that electrocute on contact!
   - **Boulders Beach Stage** (distance-based, 3000px): Penguins jump 2x higher (300px) and 2x slower; fish worth 3 points
   
   **Level 3: Coast**
   - **Knysna Stage** (distance-based, 3600px): Beautiful lagoon backdrop
     - Sailboats sail slowly in the bottom 20% of screen (obstacles)
     - Rainclouds float gently up and down in the top 20% (obstacles)
     - Fish swim in the middle zone (collectibles worth 1 point each)
   - **Tsitsikamma Stage** (distance-based): Forest canopy with vervet monkeys as obstacles, butterflies for points
   - **Storms River Stage** (distance-based): Classic rock walls, 80px tall rocky floor, 2x longer, butterflies for points
   
   **Level 4: Overland**
   - **Karoo Stage** (distance-based, 5000px): Arid semi-desert landscape
     - Windmills (250-350px tall static ground obstacles)
     - Ostriches (ground runners, smaller obstacles)
     - Ostrich Eggs (flying in HUGE slow arcs with random horizontal drift)
     - Lambchops (collectibles floating through the air, worth 2 points each)
   - **Drakensberg Stage** (distance-based, 6000px): Mountain scenery
     - Triangular rocks (ground obstacles with triangular collision detection)
     - Eagles soaring slowly right-to-left at 0.4x speed (air obstacles)
     - Klipspringers jumping in arches left-to-right (ground obstacles)
     - Uses Stormsriver-style 80px rocky floor
   
   **Seamless Scene Transitions**: The Hadeda keeps flying between scenes - no pause! Scene intros appear at the top with transparent background showing:
   - Scene name in large text
   - Instructions for the scene (e.g., "Fly through the gaps!")
   - Flashing warning before new obstacles (e.g., "Avoid the walls!")
   - Auto-fades after 4 seconds
   
   **Collect Sound**: 8-bit video game sound plays whenever the Hadeda eats anything (donuts, fish, lambchops, butterflies, beetles, kotas).

3. **Eish-Kom!** - A load shedding themed hangman game. Guess SA-related words before Eskom cuts the power! Features 100+ South African words with meanings.

4. **Potjiekos** - A word puzzle game where you're the Braai Master! Find valid English words hidden in a potjie pot filled with scrambled letters from South African words. Features 20 levels with words like DURBAN, SAFARI, PROTEA and more.

5. **Logic Puzzles** - Brain-teasing puzzles with SA themes! Features:
   - **River Crossings**: Classic logic puzzles with vertical layout (top-to-bottom)
     - **The Bushveld Trio** (Easy): Transport a leopard, baboon, and bananas across safely
     - **Sheep vs Jackals** (Medium): Black ferryman helps transport 3 sheep and 3 jackals
     - **Beat the Load Shedding** (Hard): Dark-skinned family crosses bridge before Stage 6 hits
   - **Balance Scale Puzzles**: Find the odd item using limited weighings
     - **The Perfect Vetkoek** (Easy): 8 items, 2 weighings, find the heavier one
     - **The Dry Koeksister** (Medium): 9 items, 2 weighings, find the lighter one
     - **The Fool's Gold** (Hard): 12 items, 3 weighings, unknown if heavier/lighter
   - **The Ultimate Spaza Shop**: A balanced ternary puzzle
     - Choose 4 bag weights that can measure ANY amount from 1-40kg
     - Use a balance scale where weights can go on EITHER pan
     - Left pan subtracts weight, right pan adds weight
     - Solution: Powers of 3 (1, 3, 9, 27kg) - balanced ternary system
   - **The Potjie Timer**: A time measurement puzzle using mosquito coils
     - Two coils that each burn for exactly 60 minutes (but unevenly)
     - Each coil can be lit from either end (outer tip or inner tip)
     - One end lit = normal speed, both ends lit = 2x speed (burns in 30 mins)
     - Goal: Measure exactly 45 minutes to add potatoes to the potjie
     - Solution: Light Coil A at both ends + Coil B at one end. When A burns out (30 mins), light Coil B's other end. B finishes in 15 more mins = 45 total
   - **Mix it Majita** (Fluid Measurement): Pour liquid between containers to measure exact amounts
     - **The Klippies Mix** (Easy): Use 5L and 3L glasses to measure exactly 4L
     - **The Watering Hole** (Medium): Use 10L, 7L, and 3L buckets to measure exactly 5L
     - **Shisa Nyama Split** (Hard): Divide 24L equally between 3 containers using various jugs
   - **Kota Builder** (Towers of Hanoi): Stack 6 kota ingredients from bread to atchar
     - Ingredients: Bread (largest), Slap Chips, Viennas, Polony, Cheese, Atchar (smallest)
     - Three pegs: Ingredients (source), Prep Table (helper), Kota Stand (goal)
     - Classic Towers of Hanoi rules - only smaller items on larger items
     - Perfect score: 63 moves (2^6 - 1)
   - **The Great Trek**: Resource transport optimization puzzle
     - Transport mielies across the Drakensberg mountains
     - Medal thresholds: Bronze (1-200), Silver (201-500), Gold (500+)
     - Preset loading amounts with fine-tune +/- controls
   - **Mazes**: Navigate tricky paths with special rules
     - **Springbok Strategy**: Rugby-themed alternating path puzzle
       - Get the ball from KICK OFF to TRY LINE
       - Green lines = Kicks, Gold lines = Passes
       - Cannot use the same tactic twice in a row
       - First move can be either type
     - **Pango's Path**: Safari-themed right-turn-only maze
       - Guide Pango the Pangolin to the termite mound
       - Can only move forward or turn right (90°)
       - No left turns! No reversing!
       - Only ONE right turn per move - must move forward to reset turn ability
   - **The Braaibroodjie Dash**: Braai-themed cycle logic maze
     - Navigate a maze while following the braai cycle
     - RED (Coals) → YELLOW (Braaibroodjie) → BLUE (Cooler Box) → repeat
     - Collect ALL dots of each color in strict order
     - Wrong order = game over with SA slang messages
     - 18x23 grid with 10 dots of each color
   - **The Kraal** (Peg Solitaire): Herd 32 cattle down to one prize bull
     - Cross-shaped board (English peg solitaire layout)
     - Jump over cows to remove them (horizontal/vertical only)
     - Win: End with exactly 1 cow in the center
     - Lose: No valid moves remaining with more than 1 cow
   - **Commission of Inquiry** (Truths & Lies): Noir detective deduction puzzles
     - Play as Chief Investigator at a government corruption inquiry
     - Politicians make statements - some lie, some tell truth
     - Deduce who is guilty based on logical analysis
     - 5 puzzles: Easy to Hard difficulty
     - Step-by-step explanations for incorrect answers
     - Dark noir aesthetic with file folder/detective theme
   - **The Missing Koesister**: South African Coloured-themed family mystery
     - Sunday morning kitchen setting with Uncle Farouk
     - 5 suspects: Uncle Alie, Uncle Bernie, Cheslyn, Uncle Donovan, Aunty Esme
     - Each statement has ONE truth and ONE lie
     - Cape Town slang UI ("Wie is die Skelm?")
     - Kitchen tablecloth pattern background with character avatars
   - **Who Owns the Galjoen?**: Bo-Kaap themed Einstein riddle
     - 5x5 grid: 5 houses x 5 categories (Color, Resident, Drink, Snack, Pet)
     - Drag-and-drop AND tap-to-select/tap-to-place mechanics for mobile
     - 15 clues displayed in scrollable sidebar with "Done Zone"
     - Drag clues to Done Zone or tap to mark as solved (with strikethrough)
     - Check Answers validates placement with green/red highlighting
     - Neutral stone-600 house headers (prevents solution spoilers)
     - Emoji-based items (residents, drinks, snacks, pets)
     - Progress auto-saves to localStorage (grid, inventory, done clues)
     - Solution: Taxi Driver in Red house owns the Galjoen
   - **Custom Themes**: Load shedding uses dark background with bridge instead of river/boat
   - **Ferryman System**: Characters with `staysOnBoat: true` remain on boat permanently
   - **Progress Tracking**: Shows "X/Y solved" badges on each puzzle category
   - **Leaderboard**: Top 10 players ranked by puzzles solved with move counts

7. **Rank Rage** - A taxi rank-themed sliding puzzle with 30 levels across 6 difficulty tiers
   - Navigate the hero taxi (red) to the exit by sliding other vehicles out of the way
   - 6 difficulty tiers: Easy (green), Medium (yellow), Hard (orange), Expert (red), Grandmaster (purple), Legend (pink), Impossible (gradient)
   - 6x6 grid with horizontal and vertical vehicles
   - All levels unlocked for immediate access

8. **Mzansi Quiz** - Test your knowledge of SA history, culture and nature! Features:
   - **18-Question Format**: 6 Easy → 6 Medium → 6 Hard questions per game
   - **15-Second Timer**: Each question has a countdown timer; running out loses 50MB data
   - **Airtime System** (Score): Earn R10 for each correct answer (max R180)
   - **Data Bundle** (Lives): Start with 250MB, lose 50MB per wrong answer or timeout
   - **Ranking System**: From "The Tourist" (R0) to "The Grootman/Gogo" (R160+)
   - **Five Themes Available**:
     - **SA History** (90 questions): From ancient times to democracy
     - **Nature & Wildlife** (70 questions): Big Five, Fynbos, geography, marine life
     - **Culture & Slang** (98 questions): Food, music, traditions, SA slang
     - **Geography & Society** (99 questions): Provinces, cities, economy, infrastructure
     - **Mixed Masala** (357 questions): A spicy mix of all themes combined!
   - **Leaderboard System**: Save scores with nicknames, view top 10 players per theme
   - **Animated UI**: Framer Motion animations, phase indicators, progress dots
   - **SA Slang Messages**: Success ("Sharp Sharp!", "Aweh!") and fail ("Eish...", "Haaibo!") messages

## User Preferences

Preferred communication style: Simple, everyday language.

**CRITICAL: Leaderboard data must remain constant throughout ALL updates.** Never modify, reset, or delete existing leaderboard/score data in the database during any code changes or updates. All player scores and rankings are permanent.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state and caching
- **Styling**: Tailwind CSS with custom South African-inspired color palette (Protea Pink, Shweshwe Blue, Sunshine Yellow)
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Animations**: Framer Motion for card flip animations
- **Effects**: canvas-confetti for celebration effects on game completion
- **Fonts**: Fredoka (display), Nunito (body), Space Mono (scores)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript with ESM modules
- **Build Tool**: esbuild for server bundling, Vite for client
- **API Pattern**: Simple REST endpoints defined in shared routes file with Zod validation

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema**: 
  - `scores` table: Memory Match scores (player name, moves, time)
  - `flappy_scores` table: Flappy Hadeda scores (player name, score, level)
  - `quiz_scores` table: Mzansi Quiz scores (player name, theme, correct answers, airtime, rank)
  - `potjiekos_scores` table: Potjiekos scores (player name, level, points)
  - `logic_puzzle_completions` table: Logic Puzzles completions (player name, puzzle category, puzzle id, puzzle name, moves, time)
- **Migrations**: Drizzle Kit for schema management (`db:push` command)

### Shared Code
- **Location**: `/shared` directory contains schema definitions and API route contracts
- **Validation**: Zod schemas for both database models and API input/output validation
- **Type Safety**: Shared types between frontend and backend via drizzle-zod

### Development Setup
- **Dev Server**: Vite dev server with HMR proxied through Express
- **Build**: Separate client (Vite) and server (esbuild) build steps
- **Path Aliases**: `@/` for client source, `@shared/` for shared code, `@assets/` for attached assets

## External Dependencies

### Database
- **PostgreSQL**: Required via `DATABASE_URL` environment variable
- **Connection**: Uses node-postgres Pool with Drizzle ORM wrapper
- **Session Storage**: connect-pg-simple available for session management

### Third-Party UI Libraries
- **Radix UI**: Full suite of accessible, unstyled primitives
- **Embla Carousel**: For carousel components
- **Vaul**: Drawer component
- **cmdk**: Command palette component
- **react-day-picker**: Calendar/date picker
- **recharts**: Charting library (available but not currently used in main game)

### Development Tools
- **Replit Plugins**: vite-plugin-runtime-error-modal, cartographer, dev-banner for Replit integration
- **PostCSS/Autoprefixer**: CSS processing pipeline

### Optional Image Assets
- Card images can be added to `/client/public/images/cards/{theme}/` directories
- Background images can be added to `/client/public/images/backgrounds/`
- Falls back to Lucide icons if images are not present