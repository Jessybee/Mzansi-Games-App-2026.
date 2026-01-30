import { Link } from "wouter";
import { motion } from "framer-motion";
import { Gamepad2, Bird, Brain, Dices, Target, Puzzle, Lightbulb, ChefHat, BookOpen, Car, Crosshair } from "lucide-react";
import { cn } from "@/lib/utils";

interface GameCard {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  available: boolean;
  colors: {
    bg: string;
    border: string;
    icon: string;
  };
}

const games: GameCard[] = [
  {
    id: "memory-match",
    title: "Memory Match",
    description: "Match pairs of iconic South African images. Test your memory with wildlife, food, landmarks and more!",
    icon: <Brain className="w-12 h-12" />,
    path: "/memory-match",
    available: true,
    colors: {
      bg: "from-green-500 to-green-700",
      border: "border-green-400",
      icon: "text-green-100",
    },
  },
  {
    id: "flappy-hadeda",
    title: "Flappy Hadeda",
    description: "Guide the famous Hadeda ibis through obstacles on its journey from Cape Town to Johannesburg. Can you handle its famous screech?",
    icon: <Bird className="w-12 h-12" />,
    path: "/flappy-hadeda",
    available: true,
    colors: {
      bg: "from-amber-500 to-amber-700",
      border: "border-amber-400",
      icon: "text-amber-100",
    },
  },
  {
    id: "eish-kom",
    title: "Eish-Kom!",
    description: "Guess the SA word before Eskom cuts the power! A load shedding hangman game.",
    icon: <Lightbulb className="w-12 h-12" />,
    path: "/eish-kom",
    available: true,
    colors: {
      bg: "from-yellow-500 to-orange-600",
      border: "border-yellow-400",
      icon: "text-yellow-100",
    },
  },
  {
    id: "potjiekos",
    title: "Potjiekos",
    description: "Be the Braai Master! Find words hidden in the potjie pot. A South African word chef game!",
    icon: <ChefHat className="w-12 h-12" />,
    path: "/potjiekos",
    available: true,
    colors: {
      bg: "from-orange-600 to-red-700",
      border: "border-orange-400",
      icon: "text-orange-100",
    },
  },
  {
    id: "logic-puzzles",
    title: "Logic Puzzles",
    description: "River crossings and brain teasers with a South African twist! Can you solve them?",
    icon: <Puzzle className="w-12 h-12" />,
    path: "/logic-puzzles",
    available: true,
    colors: {
      bg: "from-teal-500 to-cyan-700",
      border: "border-teal-400",
      icon: "text-teal-100",
    },
  },
  {
    id: "rank-rage",
    title: "Rank Rage",
    description: "Escape the chaotic taxi rank! Slide taxis and buses to free your Citi Golf.",
    icon: <Car className="w-12 h-12" />,
    path: "/rank-rage",
    available: true,
    colors: {
      bg: "from-red-500 to-orange-700",
      border: "border-red-400",
      icon: "text-red-100",
    },
  },
  {
    id: "bushveld-mastermind",
    title: "Bushveld Mastermind",
    description: "Crack the secret 4-animal code in 10 turns! A safari-themed code-breaking challenge.",
    icon: <Crosshair className="w-12 h-12" />,
    path: "/bushveld-mastermind",
    available: true,
    colors: {
      bg: "from-orange-500 to-amber-700",
      border: "border-orange-400",
      icon: "text-orange-100",
    },
  },
  {
    id: "mzansi-quiz",
    title: "Mzansi Quiz",
    description: "Test your knowledge of SA history, geography and culture! Earn Airtime, save your Data Bundle!",
    icon: <BookOpen className="w-12 h-12" />,
    path: "/mzansi-quiz",
    available: true,
    colors: {
      bg: "from-blue-500 to-blue-700",
      border: "border-blue-400",
      icon: "text-blue-100",
    },
  },
];

export default function Lobby() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-yellow-900 to-red-900">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
      
      <div className="relative z-10 container mx-auto px-4 py-8">
        <motion.header 
          className="text-center mb-12"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-5xl md:text-7xl font-display font-bold text-white mb-4 drop-shadow-lg">
            <span className="text-green-400">Mzansi</span>
            <span className="text-amber-400">Games</span>
          </h1>
          <p className="text-xl text-white/80 font-body max-w-2xl mx-auto">
            Celebrate South African culture through fun and exciting games. 
            From memory challenges to arcade adventures!
          </p>
        </motion.header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {games.map((game, index) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              {game.available ? (
                <Link href={game.path} data-testid={`link-game-${game.id}`}>
                  <GameCardComponent game={game} />
                </Link>
              ) : (
                <GameCardComponent game={game} />
              )}
            </motion.div>
          ))}
        </div>

        <footer className="text-center mt-16 text-white/60 text-sm">
          <p>Made with love for Mzansi</p>
        </footer>
      </div>
    </div>
  );
}

function GameCardComponent({ game }: { game: GameCard }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl p-6 h-64 cursor-pointer transition-all duration-300",
        "bg-gradient-to-br shadow-xl border-2",
        game.colors.bg,
        game.colors.border,
        game.available 
          ? "hover-elevate" 
          : "opacity-60 cursor-not-allowed grayscale"
      )}
      data-testid={`card-game-${game.id}`}
    >
      <div className="absolute top-4 right-4 opacity-20">
        <div className={cn("transform rotate-12", game.colors.icon)}>
          {game.icon}
        </div>
      </div>
      
      <div className="relative z-10 h-full flex flex-col">
        <div className={cn("mb-4", game.colors.icon)}>
          {game.icon}
        </div>
        
        <h2 className="text-2xl font-display font-bold text-white mb-2">
          {game.title}
        </h2>
        
        <p className="text-white/80 text-sm flex-1">
          {game.description}
        </p>
        
        {game.available ? (
          <div className="mt-4">
            <span className="inline-block bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full text-white font-bold text-sm">
              Play Now
            </span>
          </div>
        ) : (
          <div className="mt-4">
            <span className="inline-block bg-black/30 backdrop-blur-sm px-4 py-2 rounded-full text-white/70 font-bold text-sm">
              Coming Soon
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
