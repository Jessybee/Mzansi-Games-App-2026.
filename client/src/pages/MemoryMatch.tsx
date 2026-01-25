import { useState, useEffect } from "react";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import { GameCard, type Card } from "@/components/GameCard";
import { GameOverModal } from "@/components/GameOverModal";
import { Button } from "@/components/ui/button";
import { RotateCcw, Volume2, VolumeX, Grid3X3, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { mixedCards, type CardData } from "@/data/cardData";

type GridSize = 16 | 20 | 24 | 28 | 30 | 36;

function shuffleCards(size: GridSize): Card[] {
  const pairsNeeded = size / 2;
  
  // Shuffle cards first
  const shuffledCards = [...mixedCards];
  for (let i = shuffledCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffledCards[i], shuffledCards[j]] = [shuffledCards[j], shuffledCards[i]];
  }
  
  // Take only what we need for pairs (max 14 unique cards available)
  const selectedCards = shuffledCards.slice(0, Math.min(pairsNeeded, mixedCards.length));
  
  // Create pairs
  const allCards: CardData[] = [...selectedCards, ...selectedCards];
  
  // Shuffle all cards
  for (let i = allCards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [allCards[i], allCards[j]] = [allCards[j], allCards[i]];
  }
  
  return allCards.map((cardData, index) => ({
    id: index,
    content: cardData.id,
    data: cardData,
    isFlipped: false,
    isMatched: false,
  }));
}

function getGridCols(size: GridSize): string {
  switch (size) {
    case 16: return "grid-cols-4"; // 4x4
    case 20: return "grid-cols-5"; // 4x5
    case 24: return "grid-cols-4"; // 6x4
    case 28: return "grid-cols-4"; // 7x4
    case 30: return "grid-cols-5"; // 6x5
    case 36: return "grid-cols-4"; // 9x4
    default: return "grid-cols-4";
  }
}

const BACKGROUNDS = [
  "/images/backgrounds/bg-beach.webp",
  "/images/backgrounds/bg-township.webp", 
  "/images/backgrounds/bg-soweto.jpg",
  "/images/backgrounds/bg-drakensberg.jpg",
  "/images/backgrounds/bg-tablemountain.jpg",
  "/images/backgrounds/bg-safari.jpg",
];

function getRandomBackground(): string {
  return BACKGROUNDS[Math.floor(Math.random() * BACKGROUNDS.length)];
}

export default function MemoryMatch() {
  const [gridSize, setGridSize] = useState<GridSize>(16);
  const [cards, setCards] = useState<Card[]>([]);
  const [flippedCards, setFlippedCards] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [time, setTime] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showSizeSelector, setShowSizeSelector] = useState(false);
  const [backgroundImage, setBackgroundImage] = useState(getRandomBackground);
  const [lastMatchedCard, setLastMatchedCard] = useState<CardData | null>(null);

  useEffect(() => {
    startNewGame();
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (gameActive && !gameOver) {
      interval = setInterval(() => {
        setTime((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [gameActive, gameOver]);

  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.isMatched)) {
      setGameOver(true);
      setGameActive(false);
      fireConfetti();
    }
  }, [cards]);

  const startNewGame = (newSize?: GridSize) => {
    const size = newSize || gridSize;
    if (newSize) setGridSize(newSize);
    setCards(shuffleCards(size));
    setFlippedCards([]);
    setMoves(0);
    setTime(0);
    setGameActive(true);
    setGameOver(false);
    setShowSizeSelector(false);
    setBackgroundImage(getRandomBackground());
  };

  const handleCardClick = (clickedCard: Card) => {
    if (!gameActive || flippedCards.length >= 2 || clickedCard.isMatched || clickedCard.isFlipped) return;

    setLastMatchedCard(null);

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
        setTimeout(() => {
          setCards(prev => prev.map(card => 
            card.id === cards[firstIndex].id || card.id === cards[secondIndex].id
              ? { ...card, isMatched: true, isFlipped: true }
              : card
          ));
          setLastMatchedCard(cards[firstIndex].data);
          setFlippedCards([]);
        }, 500);
      } else {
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
        colors: ['#FFD700', '#FF1493', '#00BFFF']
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

  const gridSizes: { size: GridSize; label: string; grid: string }[] = [
    { size: 16, label: "4x4 (Easy)", grid: "16 cards" },
    { size: 20, label: "4x5 (Medium)", grid: "20 cards" },
    { size: 30, label: "5x6 (Hard)", grid: "30 cards" },
  ];

  return (
    <div className="min-h-screen relative">
      {/* Background with heavy blur and dark overlay */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${backgroundImage})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(8px) brightness(0.4)',
          transform: 'scale(1.1)',
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 p-4 md:p-8 flex flex-col items-center justify-center max-w-3xl mx-auto">
      
      {/* Game Board Section */}
      <div className="w-full flex flex-col gap-4">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Button
              variant="ghost"
              size="sm"
              className="mb-2 text-white/80 gap-2"
              data-testid="button-back-lobby"
              asChild
            >
              <Link href="/">
                <ArrowLeft className="w-4 h-4" />
                Back to Games
              </Link>
            </Button>
            <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tight drop-shadow-lg">
              Memory Match
            </h1>
            <p className="text-white/80 font-medium mt-1 drop-shadow">
              Find the pairs, South African style!
            </p>
            <div className="inline-block mt-2 px-3 py-1 rounded-full text-white text-sm font-bold shadow-lg bg-gradient-to-r from-green-600 via-amber-500 to-red-500">
              SA Mixed
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex gap-4 bg-white/90 backdrop-blur-md rounded-xl p-3 px-5 shadow-lg">
              <div className="text-center">
                <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Moves</span>
                <span className="font-mono text-2xl font-bold text-green-600" data-testid="text-moves">{moves}</span>
              </div>
              <div className="w-px bg-gray-300 mx-1" />
              <div className="text-center">
                <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Time</span>
                <span className="font-mono text-2xl font-bold text-amber-500" data-testid="text-time">
                  {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, '0')}
                </span>
              </div>
            </div>

            {/* Grid Size Selector */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-xl h-12 w-12 bg-white/90 hover:bg-white text-gray-700 shadow-lg"
                onClick={() => setShowSizeSelector(!showSizeSelector)}
                data-testid="button-grid-size"
              >
                <Grid3X3 className="h-5 w-5" />
              </Button>
              
              {showSizeSelector && (
                <div className="absolute top-full mt-2 right-0 bg-white rounded-xl shadow-xl border p-2 z-50 min-w-48">
                  <p className="text-xs font-bold text-muted-foreground uppercase px-2 pb-2">Grid Size</p>
                  {gridSizes.map(({ size, label, grid }) => (
                    <button
                      key={size}
                      onClick={() => startNewGame(size)}
                      className={cn(
                        "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                        gridSize === size 
                          ? "bg-primary text-primary-foreground" 
                          : "hover:bg-muted"
                      )}
                      data-testid={`button-size-${size}`}
                    >
                      <span className="block">{label}</span>
                      <span className="text-xs opacity-70">{grid}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="rounded-xl h-12 w-12 bg-white/90 hover:bg-white text-gray-700 shadow-lg"
              onClick={() => setSoundEnabled(!soundEnabled)}
              data-testid="button-sound"
            >
              {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
            
            <Button 
              onClick={() => startNewGame()}
              className="rounded-xl h-12 px-6 font-bold bg-green-600 text-white hover:bg-green-700 shadow-lg hover:shadow-xl transition-all"
              data-testid="button-restart"
            >
              <RotateCcw className="mr-2 h-4 w-4" /> Restart
            </Button>
          </div>
        </header>

        {/* The Grid */}
        <div className={cn(
          "grid gap-2 sm:gap-3 w-full bg-black/30 p-3 sm:p-4 rounded-2xl shadow-2xl backdrop-blur-md",
          getGridCols(gridSize)
        )}>
          {cards.map((card) => (
            <GameCard
              key={card.id}
              card={card}
              onClick={handleCardClick}
              disabled={flippedCards.length >= 2 || !gameActive}
              cardBackImage="/images/backgrounds/card-back.jpg"
            />
          ))}
        </div>
        
        {/* Fun Fact Display - shows when a match is made */}
        {lastMatchedCard && (
          <div className="w-full bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-4 text-white shadow-lg animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                <span className="text-xl">✓</span>
              </div>
              <div>
                <span className="font-bold text-lg">{lastMatchedCard.name}</span>
                <p className="text-green-100 text-sm">{lastMatchedCard.infoLine1} · {lastMatchedCard.infoLine2}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <GameOverModal 
        isOpen={gameOver} 
        moves={moves} 
        timeSeconds={time} 
        onRestart={() => startNewGame()}
      />
      </div>
    </div>
  );
}
