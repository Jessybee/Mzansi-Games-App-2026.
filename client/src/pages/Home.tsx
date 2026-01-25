import { useState, useEffect } from "react";
import confetti from "canvas-confetti";
import { GameCard, type Card, type CardContent } from "@/components/GameCard";
import { Leaderboard } from "@/components/Leaderboard";
import { GameOverModal } from "@/components/GameOverModal";
import { Button } from "@/components/ui/button";
import { RotateCcw, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

const CARD_PAIRS: CardContent[] = [
  "lion", "elephant", "rhino", "leopard", "buffalo", 
  "taxi", "kota", "braai"
];

function shuffleCards(): Card[] {
  const contents = [...CARD_PAIRS, ...CARD_PAIRS];
  // Durstenfeld shuffle
  for (let i = contents.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [contents[i], contents[j]] = [contents[j], contents[i]];
  }
  
  return contents.map((content, index) => ({
    id: index,
    content,
    isFlipped: false,
    isMatched: false,
  }));
}

export default function Home() {
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]); // Store indices
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Initialize game
  useEffect(() => {
    startNewGame();
  }, []);

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameActive && !gameOver) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameActive, gameOver]);

  // Check for game over
  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setGameOver(true);
      setGameActive(false);
      fireConfetti();
    }
  }, [cards]);

  const startNewGame = () => {
    setCards(shuffleCards());
    setFlippedCards([]);
    setMoves(0);
    setTime(0);
    setGameActive(true);
    setGameOver(false);
  };

  const handleCardClick = (clickedCard: Card) => {
    if (!gameActive || flippedCards.length >= 2 || clickedCard.isMatched || clickedCard.isFlipped) return;

    const clickedIndex = cards.findIndex(c => c.id === clickedCard.id);
    const newCards = [...cards];
    newCards[clickedIndex].isFlipped = true;
    setCards(newCards);

    const newFlipped = [...flippedCards, clickedIndex];
    setFlippedCards(newFlipped);

    if (newFlipped.length === 2) {
      setMoves(prev => prev + 1);
      const [firstIndex, secondIndex] = newFlipped;
      
      if (cards[firstIndex].content === cards[secondIndex].content) {
        // Match!
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === cards[firstIndex].id || card.id === cards[secondIndex].id
              ? { ...card, isMatched: true, isFlipped: true }
              : card
          ));
          setFlippedCards([]);
        }, 500);
      } else {
        // No match
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === cards[firstIndex].id || card.id === cards[secondIndex].id
              ? { ...card, isFlipped: false }
              : card
          ));
          setFlippedCards([]);
        }, 1000);
      }
    }
  };

  const fireConfetti = () => {
    const duration = 3000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#FFD700', '#FF1493', '#00BFFF'] // South African flag inspired
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#008000', '#000000', '#FFFFFF']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col lg:flex-row gap-8 items-start justify-center max-w-7xl mx-auto">
      
      {/* Game Board Section */}
      <div className="w-full lg:flex-1 flex flex-col gap-6">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-display font-black text-foreground tracking-tight">
              Mzansi Match
            </h1>
            <p className="text-muted-foreground font-medium mt-1">
              Find the pairs, South African style!
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex gap-4 bg-white/50 backdrop-blur rounded-xl p-2 px-4 border shadow-sm">
              <div className="text-center">
                <span className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">Moves</span>
                <span className="font-mono text-xl font-bold text-primary">{moves}</span>
              </div>
              <div className="w-px bg-border mx-1" />
              <div className="text-center">
                <span className="block text-xs font-bold text-muted-foreground uppercase tracking-wider">Time</span>
                <span className="font-mono text-xl font-bold text-secondary">
                  {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="rounded-xl h-12 w-12 border-2 hover:bg-secondary/10 hover:border-secondary"
              onClick={() => setSoundEnabled(!soundEnabled)}
            >
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
            
            <Button 
              onClick={startNewGame}
              className="rounded-xl h-12 px-6 font-bold bg-foreground text-background hover:bg-foreground/90 shadow-lg hover:shadow-xl transition-all"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Restart
            </Button>
          </div>
        </header>

        {/* The Grid */}
        <div className="grid grid-cols-4 gap-3 sm:gap-4 md:gap-6 w-full max-w-2xl mx-auto bg-white/40 p-4 sm:p-6 rounded-3xl border border-white/60 shadow-2xl backdrop-blur-sm">
          {cards.map((card) => (
            <GameCard
              key={card.id}
              card={card}
              onClick={handleCardClick}
              disabled={flippedCards.length >= 2 || !gameActive}
            />
          ))}
        </div>
      </div>

      {/* Leaderboard Section */}
      <div className="w-full lg:w-96 flex flex-col gap-6">
        <Leaderboard />
        
        <div className="bg-gradient-to-br from-primary to-accent rounded-2xl p-6 text-white shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 bg-white/10 rounded-full blur-3xl transform translate-x-1/2 -translate-y-1/2 group-hover:scale-110 transition-transform duration-700" />
          <h3 className="text-xl font-display font-bold mb-2 relative z-10">Did you know?</h3>
          <p className="text-white/90 text-sm relative z-10 font-medium leading-relaxed">
            The "Big Five" (Lion, Leopard, Rhino, Elephant, and Buffalo) were originally grouped by hunters as the five most difficult animals to hunt on foot. Now we just shoot them with cameras! 📸
          </p>
        </div>
      </div>

      <GameOverModal 
        isOpen={gameOver} 
        moves={moves} 
        timeSeconds={time} 
        onRestart={startNewGame}
      />
    </div>
  );
}
