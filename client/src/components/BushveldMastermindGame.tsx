import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, RotateCcw } from "lucide-react";

interface BushveldMastermindGameProps {
  onBack: () => void;
  onComplete: (puzzleId: string) => void;
  isCompleted: boolean;
}

const ANIMALS = ["🦁", "🐆", "🦒", "🐘", "🐃", "🐍"];
const CODE_LENGTH = 4;
const MAX_TURNS = 10;

type Feedback = { black: number; white: number };

function generateSecretCode(): string[] {
  const code: string[] = [];
  for (let i = 0; i < CODE_LENGTH; i++) {
    code.push(ANIMALS[Math.floor(Math.random() * ANIMALS.length)]);
  }
  return code;
}

function calculateFeedback(guess: string[], secret: string[]): Feedback {
  let black = 0;
  let white = 0;
  
  const secretCopy = [...secret];
  const guessCopy = [...guess];
  
  // First pass: count exact matches (black pegs)
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (guessCopy[i] === secretCopy[i]) {
      black++;
      secretCopy[i] = "";
      guessCopy[i] = "";
    }
  }
  
  // Second pass: count correct animal, wrong position (white pegs)
  for (let i = 0; i < CODE_LENGTH; i++) {
    if (guessCopy[i] !== "") {
      const index = secretCopy.indexOf(guessCopy[i]);
      if (index !== -1) {
        white++;
        secretCopy[index] = "";
      }
    }
  }
  
  return { black, white };
}

export default function BushveldMastermindGame({ onBack, onComplete, isCompleted }: BushveldMastermindGameProps) {
  const [secretCode, setSecretCode] = useState<string[]>([]);
  const [guesses, setGuesses] = useState<string[][]>([]);
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string[]>([]);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const [selectedSlot, setSelectedSlot] = useState<number>(0);
  const [crossedOut, setCrossedOut] = useState<Set<string>>(new Set());

  useEffect(() => {
    startNewGame();
  }, []);

  const startNewGame = () => {
    setSecretCode(generateSecretCode());
    setGuesses([]);
    setFeedbacks([]);
    setCurrentGuess(["", "", "", ""]);
    setGameState("playing");
    setSelectedSlot(0);
    setCrossedOut(new Set());
  };

  const toggleCrossOut = (animal: string) => {
    setCrossedOut(prev => {
      const next = new Set(prev);
      if (next.has(animal)) {
        next.delete(animal);
      } else {
        next.add(animal);
      }
      return next;
    });
  };

  const handleAnimalSelect = (animal: string) => {
    if (gameState !== "playing") return;
    
    const newGuess = [...currentGuess];
    newGuess[selectedSlot] = animal;
    setCurrentGuess(newGuess);
    
    // Auto-advance to next empty slot
    const nextEmpty = newGuess.findIndex((slot, i) => i > selectedSlot && slot === "");
    if (nextEmpty !== -1) {
      setSelectedSlot(nextEmpty);
    } else {
      // Find first empty slot
      const firstEmpty = newGuess.findIndex(slot => slot === "");
      if (firstEmpty !== -1) {
        setSelectedSlot(firstEmpty);
      }
    }
  };

  const handleSlotClick = (index: number) => {
    if (gameState !== "playing") return;
    setSelectedSlot(index);
  };

  const handleCheck = () => {
    if (currentGuess.some(slot => slot === "")) return;
    if (gameState !== "playing") return;

    const feedback = calculateFeedback(currentGuess, secretCode);
    const newGuesses = [...guesses, currentGuess];
    const newFeedbacks = [...feedbacks, feedback];
    
    setGuesses(newGuesses);
    setFeedbacks(newFeedbacks);
    
    if (feedback.black === CODE_LENGTH) {
      setGameState("won");
      onComplete("bushveld-mastermind");
    } else if (newGuesses.length >= MAX_TURNS) {
      setGameState("lost");
    } else {
      setCurrentGuess(["", "", "", ""]);
      setSelectedSlot(0);
    }
  };

  const handleClearRow = () => {
    setCurrentGuess(["", "", "", ""]);
    setSelectedSlot(0);
  };

  const renderFeedbackPegs = (feedback: Feedback) => {
    const pegs = [];
    for (let i = 0; i < feedback.black; i++) {
      pegs.push(<span key={`black-${i}`} className="text-lg">⚫</span>);
    }
    for (let i = 0; i < feedback.white; i++) {
      pegs.push(<span key={`white-${i}`} className="text-lg">⚪</span>);
    }
    // Fill remaining with empty indicators
    for (let i = pegs.length; i < CODE_LENGTH; i++) {
      pegs.push(<span key={`empty-${i}`} className="w-4 h-4 rounded-full bg-stone-400/30 inline-block mx-0.5"></span>);
    }
    return pegs;
  };

  const turnsRemaining = MAX_TURNS - guesses.length;

  return (
    <div 
      className="h-screen overflow-hidden p-3"
      style={{
        background: "linear-gradient(180deg, #f4a460 0%, #d2691e 30%, #8b4513 70%, #654321 100%)"
      }}
    >
      <div className="max-w-lg mx-auto h-full flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="text-white hover:text-amber-100 hover:bg-white/20 px-2"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          
          {/* Title */}
          <div className="text-center flex-1">
            <h1 
              className="text-xl font-bold text-white drop-shadow-lg"
              style={{ fontFamily: 'Fredoka, sans-serif', textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}
            >
              Crack the Bushveld Code
            </h1>
          </div>
          
          {isCompleted && (
            <span className="bg-green-500 text-white px-2 py-0.5 rounded-full text-xs font-semibold">
              Solved
            </span>
          )}
        </div>

        {/* Game Board */}
        <Card 
          className="p-3 mb-2 flex-1 flex flex-col min-h-0"
          style={{
            background: "linear-gradient(145deg, #8b7355, #6b5344)",
            border: "3px solid #4a3728",
            boxShadow: "inset 0 2px 10px rgba(0,0,0,0.3), 0 4px 20px rgba(0,0,0,0.4)"
          }}
        >
          {/* Secret Code (hidden or revealed) */}
          <div className="flex justify-center gap-1.5 mb-2 p-1.5 rounded-lg bg-stone-800/50">
            {secretCode.map((animal, i) => (
              <div
                key={i}
                className="w-10 h-10 rounded-lg flex items-center justify-center text-xl"
                style={{
                  background: gameState === "playing" ? "#2d2d2d" : "#4a5568",
                  border: "2px solid #1a1a1a"
                }}
              >
                {gameState === "playing" ? "?" : animal}
              </div>
            ))}
            <div className="ml-2 flex items-center text-white text-xs">
              {gameState === "playing" ? "Secret" : "Code!"}
            </div>
          </div>

          {/* Previous Guesses */}
          <div className="space-y-1 mb-2 flex-1 overflow-y-auto min-h-0">
            {guesses.map((guess, rowIndex) => (
              <div key={rowIndex} className="flex items-center justify-center gap-1.5">
                <span className="text-amber-200 text-xs w-4">{rowIndex + 1}.</span>
                <div className="flex gap-1">
                  {guess.map((animal, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded-lg flex items-center justify-center text-lg bg-amber-100 border-2 border-amber-800"
                    >
                      {animal}
                    </div>
                  ))}
                </div>
                <div className="flex gap-0.5 ml-1 w-16 justify-start">
                  {renderFeedbackPegs(feedbacks[rowIndex])}
                </div>
              </div>
            ))}
          </div>

          {/* Current Guess Row */}
          {gameState === "playing" && (
            <div className="flex items-center justify-center gap-1.5 p-1.5 rounded-lg bg-amber-900/30 border-2 border-amber-500 border-dashed">
              <span className="text-amber-300 text-xs w-4">{guesses.length + 1}.</span>
              <div className="flex gap-1">
                {currentGuess.map((animal, i) => (
                  <div
                    key={i}
                    onClick={() => handleSlotClick(i)}
                    className={`w-9 h-9 rounded-lg flex items-center justify-center text-lg cursor-pointer transition-all ${
                      selectedSlot === i 
                        ? "bg-amber-300 border-2 border-amber-600 ring-2 ring-amber-400" 
                        : "bg-amber-100 border-2 border-amber-700 hover:border-amber-500"
                    }`}
                    data-testid={`slot-${i}`}
                  >
                    {animal || ""}
                  </div>
                ))}
              </div>
              <div className="w-16 ml-1 flex items-center">
                <span className="text-amber-300 text-xs">{turnsRemaining} left</span>
              </div>
            </div>
          )}
        </Card>

        {/* Animal Palette + Actions */}
        {gameState === "playing" && (
          <Card 
            className="p-2 mb-2"
            style={{
              background: "linear-gradient(145deg, #7a6548, #5a4838)",
              border: "2px solid #3d3020"
            }}
          >
            <p className="text-amber-200 text-xs text-center mb-1">Tap to select | Long-press to cross out</p>
            <div className="flex justify-center items-center gap-1.5 flex-wrap">
              {ANIMALS.map((animal, i) => {
                const isCrossed = crossedOut.has(animal);
                let pressTimer: ReturnType<typeof setTimeout> | null = null;
                
                const handlePress = () => {
                  pressTimer = setTimeout(() => {
                    toggleCrossOut(animal);
                    pressTimer = null;
                  }, 400);
                };
                
                const handleRelease = () => {
                  if (pressTimer) {
                    clearTimeout(pressTimer);
                    handleAnimalSelect(animal);
                  }
                };
                
                return (
                  <button
                    key={i}
                    onMouseDown={handlePress}
                    onMouseUp={handleRelease}
                    onMouseLeave={() => pressTimer && clearTimeout(pressTimer)}
                    onTouchStart={handlePress}
                    onTouchEnd={(e) => { e.preventDefault(); handleRelease(); }}
                    className={`w-10 h-10 rounded-lg text-xl border-2 transition-transform hover:scale-105 active:scale-95 relative select-none ${
                      isCrossed 
                        ? "bg-stone-400 border-stone-600 opacity-50" 
                        : "bg-amber-100 hover:bg-amber-200 active:bg-amber-300 border-amber-800"
                    }`}
                    data-testid={`animal-${i}`}
                  >
                    {animal}
                    {isCrossed && (
                      <span className="absolute inset-0 flex items-center justify-center text-red-600 text-2xl font-bold pointer-events-none">
                        X
                      </span>
                    )}
                  </button>
                );
              })}
              
              {/* Divider */}
              <div className="w-px h-8 bg-amber-700/50 mx-1"></div>
              
              {/* Actions inline */}
              <Button
                onClick={handleClearRow}
                variant="ghost"
                size="sm"
                className="text-amber-200 hover:text-white hover:bg-amber-900/50 px-2"
                data-testid="button-clear"
              >
                Clear
              </Button>
              <Button
                onClick={handleCheck}
                disabled={currentGuess.some(slot => slot === "")}
                size="sm"
                className="px-4 font-bold"
                style={{
                  background: currentGuess.every(slot => slot !== "") 
                    ? "linear-gradient(145deg, #8b4513, #654321)" 
                    : "#666",
                  border: "2px solid #3d2817",
                }}
                data-testid="button-check"
              >
                Check
              </Button>
            </div>
          </Card>
        )}

        {/* Win State */}
        {gameState === "won" && (
          <Card className="p-4 text-center bg-green-800 border-3 border-green-600">
            <h2 className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Lekker!
            </h2>
            <p className="text-green-100 mb-2">You cracked the code in {guesses.length} turn{guesses.length !== 1 ? "s" : ""}!</p>
            <div className="flex justify-center gap-2">
              <Button
                onClick={startNewGame}
                size="sm"
                className="bg-green-600 hover:bg-green-500 text-white"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Again
              </Button>
              <Button
                onClick={onBack}
                variant="outline"
                size="sm"
                className="border-green-400 text-green-100 hover:bg-green-700"
                data-testid="button-done"
              >
                Done
              </Button>
            </div>
          </Card>
        )}

        {/* Lose State */}
        {gameState === "lost" && (
          <Card className="p-4 text-center bg-red-900 border-3 border-red-700">
            <h2 className="text-xl font-bold text-white mb-1" style={{ fontFamily: 'Fredoka, sans-serif' }}>
              Ag no man!
            </h2>
            <p className="text-red-200 text-sm mb-1">The code was:</p>
            <div className="flex justify-center gap-1 mb-2">
              {secretCode.map((animal, i) => (
                <span key={i} className="text-2xl">{animal}</span>
              ))}
            </div>
            <div className="flex justify-center gap-2">
              <Button
                onClick={startNewGame}
                size="sm"
                className="bg-red-600 hover:bg-red-500 text-white"
                data-testid="button-try-again"
              >
                <RotateCcw className="w-4 h-4 mr-1" />
                Again
              </Button>
              <Button
                onClick={onBack}
                variant="outline"
                size="sm"
                className="border-red-400 text-red-100 hover:bg-red-800"
                data-testid="button-done"
              >
                Done
              </Button>
            </div>
          </Card>
        )}

        {/* Legend - only during play */}
        {gameState === "playing" && (
          <div className="text-center text-amber-100 text-xs mt-1">
            <p className="inline">Pegs: </p>
            <span className="text-sm">⚫</span>
            <span> Right spot</span>
            <span className="mx-2">|</span>
            <span className="text-sm">⚪</span>
            <span> Wrong spot</span>
          </div>
        )}
      </div>
    </div>
  );
}
