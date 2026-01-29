import { useState, useEffect, useCallback } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Lightbulb, LightbulbOff, RotateCcw, Trophy, Zap, ZapOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

interface WordData {
  word: string;
  meaning: string;
}

const STAGE_INFO = [
  { stage: 0, power: 100, status: "Full Power", message: "All systems running!" },
  { stage: 1, power: 85, status: "Stage 1", message: "Flickering..." },
  { stage: 2, power: 70, status: "Stage 2", message: "Geyser Off" },
  { stage: 3, power: 60, status: "Stage 3", message: "Bedroom Dark" },
  { stage: 4, power: 50, status: "Stage 4", message: "No WiFi" },
  { stage: 5, power: 40, status: "Stage 5", message: "Traffic Lights Out" },
  { stage: 6, power: 20, status: "Stage 6", message: "Substation Tripped" },
  { stage: 7, power: 10, status: "Stage 7", message: "Battery Low" },
  { stage: 8, power: 0, status: "Stage 8", message: "TOTAL BLACKOUT" },
];

export default function EishKom() {
  const [words, setWords] = useState<WordData[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentWord, setCurrentWord] = useState<WordData | null>(null);
  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(new Set());
  const [wrongGuesses, setWrongGuesses] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);

  const MAX_WRONG = 8;
  const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  useEffect(() => {
    fetch("/games/eish-kom/words.json")
      .then(res => res.json())
      .then((data: WordData[]) => {
        setWords(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load words:", err);
        setLoading(false);
      });
  }, []);

  const startNewGame = useCallback(() => {
    if (words.length === 0) return;
    const randomWord = words[Math.floor(Math.random() * words.length)];
    setCurrentWord(randomWord);
    setGuessedLetters(new Set());
    setWrongGuesses(0);
    setGameOver(false);
    setWon(false);
  }, [words]);

  useEffect(() => {
    if (words.length > 0 && !currentWord) {
      startNewGame();
    }
  }, [words, currentWord, startNewGame]);

  const handleGuess = useCallback((letter: string) => {
    if (gameOver || !currentWord || guessedLetters.has(letter)) return;

    const newGuessed = new Set(guessedLetters);
    newGuessed.add(letter);
    setGuessedLetters(newGuessed);

    const wordUpper = currentWord.word.toUpperCase();
    if (!wordUpper.includes(letter)) {
      const newWrong = wrongGuesses + 1;
      setWrongGuesses(newWrong);
      if (newWrong >= MAX_WRONG) {
        setGameOver(true);
        setWon(false);
        setStreak(0);
      }
    } else {
      const allGuessed = wordUpper.split("").every(l => newGuessed.has(l));
      if (allGuessed) {
        setGameOver(true);
        setWon(true);
        setScore(prev => prev + (MAX_WRONG - wrongGuesses) * 10 + 50);
        setStreak(prev => prev + 1);
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#00FF00', '#FF6B35'],
        });
      }
    }
  }, [gameOver, currentWord, guessedLetters, wrongGuesses]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const letter = e.key.toUpperCase();
      if (ALPHABET.includes(letter)) {
        handleGuess(letter);
      }
    };
    window.addEventListener("keypress", handleKeyPress);
    return () => window.removeEventListener("keypress", handleKeyPress);
  }, [handleGuess]);

  const renderWord = () => {
    if (!currentWord) return null;
    const wordUpper = currentWord.word.toUpperCase();
    const len = wordUpper.length;
    // Dynamic sizing: smaller letters for longer words
    const sizeClass = len <= 6 ? 'w-9 h-10 text-xl' : 
                      len <= 9 ? 'w-7 h-8 text-lg' : 
                      len <= 12 ? 'w-6 h-7 text-base' : 
                      'w-5 h-6 text-sm';
    const gapClass = len <= 6 ? 'gap-2' : len <= 9 ? 'gap-1.5' : 'gap-1';
    
    return (
      <div className={`flex ${gapClass} justify-center`} data-testid="word-display">
        {wordUpper.split("").map((letter, index) => (
          <motion.div
            key={index}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: index * 0.03 }}
            className={`${sizeClass.split(' ').slice(0, 2).join(' ')} flex items-center justify-center border-b-2 ${
              guessedLetters.has(letter)
                ? "border-yellow-400"
                : "border-gray-500"
            }`}
          >
            <span className={`${sizeClass.split(' ').slice(2).join(' ')} font-bold ${
              guessedLetters.has(letter) ? "text-white" : "text-transparent"
            }`}>
              {guessedLetters.has(letter) ? letter : "_"}
            </span>
          </motion.div>
        ))}
      </div>
    );
  };

  const renderHouse = () => {
    const stageInfo = STAGE_INFO[wrongGuesses];
    const lightsOn = [
      [wrongGuesses < 3, wrongGuesses < 5],
      [wrongGuesses < 4, wrongGuesses < 6],
    ];
    const basementOn = wrongGuesses < 7;

    return (
      <div className="flex flex-col items-center gap-1" data-testid="house-container">
        <motion.div
          animate={{ 
            opacity: wrongGuesses >= 8 ? 0.3 : 1,
            scale: wrongGuesses >= 8 ? 0.95 : 1
          }}
          className="relative"
        >
          <div className="text-center mb-1">
            <span className={`text-sm font-bold ${wrongGuesses >= 8 ? 'text-red-500' : 'text-yellow-400'}`} data-testid="text-stage-status">
              {stageInfo.status}
            </span>
          </div>
          
          <div className="border-2 border-gray-600 rounded-t-lg bg-gray-800 p-1">
            <div className="grid grid-cols-2 gap-1">
              {lightsOn.map((row, rowIdx) => (
                row.map((isOn, colIdx) => (
                  <motion.div
                    key={`${rowIdx}-${colIdx}`}
                    animate={{ 
                      backgroundColor: isOn ? "#FCD34D" : "#1F2937",
                      boxShadow: isOn ? "0 0 15px rgba(252, 211, 77, 0.5)" : "none"
                    }}
                    className="w-10 h-8 rounded flex items-center justify-center"
                  >
                    {isOn ? (
                      <Lightbulb className="w-4 h-4 text-yellow-800" />
                    ) : (
                      <LightbulbOff className="w-4 h-4 text-gray-600" />
                    )}
                  </motion.div>
                ))
              ))}
            </div>
            
            <motion.div
              animate={{ 
                backgroundColor: basementOn ? "#FCD34D" : "#1F2937",
                boxShadow: basementOn ? "0 0 15px rgba(252, 211, 77, 0.5)" : "none"
              }}
              className="w-full h-6 rounded mt-1 flex items-center justify-center"
            >
              {basementOn ? (
                <Zap className="w-4 h-4 text-yellow-800" />
              ) : (
                <ZapOff className="w-4 h-4 text-gray-600" />
              )}
            </motion.div>
          </div>
          
          <div className="w-full h-2 bg-gray-700 rounded-b-lg" />
        </motion.div>
        
        <div className="text-center">
          <div className="flex items-center justify-center gap-1">
            <div className={`h-2 rounded-full transition-all duration-300 ${
              wrongGuesses >= 8 ? 'bg-red-500' : 'bg-yellow-400'
            }`} style={{ width: `${stageInfo.power * 0.8}px` }} />
            <span className="text-xs text-gray-400" data-testid="text-power">{stageInfo.power}%</span>
          </div>
          <p className={`text-xs ${wrongGuesses >= 6 ? 'text-red-400' : 'text-gray-400'}`} data-testid="text-stage-message">
            {stageInfo.message}
          </p>
        </div>
      </div>
    );
  };

  const renderKeyboard = () => (
    <div className="grid grid-cols-9 gap-1 max-w-sm mx-auto">
      {ALPHABET.map(letter => {
        const isGuessed = guessedLetters.has(letter);
        const isCorrect = currentWord?.word.toUpperCase().includes(letter);
        
        let variant: "default" | "destructive" | "outline" | "secondary" | "ghost" = "secondary";
        if (isGuessed) {
          variant = isCorrect ? "default" : "destructive";
        }
        
        return (
          <Button
            key={letter}
            onClick={() => handleGuess(letter)}
            disabled={isGuessed || gameOver}
            size="sm"
            variant={variant}
            data-testid={`key-${letter}`}
            className="font-bold h-8 w-8 p-0 text-sm"
          >
            {letter}
          </Button>
        );
      })}
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center" data-testid="loading-state">
        <motion.div
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-yellow-400 text-2xl"
        >
          Loading words...
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      wrongGuesses >= 8 ? 'bg-black' : 'bg-gray-900'
    }`}>
      <div className="container mx-auto px-3 py-2 max-w-lg">
        <div className="flex items-center justify-between mb-2">
          <Link href="/">
            <Button variant="ghost" size="sm" className="text-gray-400 h-8 px-2" data-testid="button-back">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-yellow-400 text-sm">
              <Trophy className="w-3.5 h-3.5" />
              <span className="font-bold" data-testid="text-score">{score}</span>
            </div>
            <div className="flex items-center gap-1 text-green-400 text-sm">
              <Zap className="w-3.5 h-3.5" />
              <span className="font-bold" data-testid="text-streak">{streak}</span>
            </div>
          </div>
        </div>

        <motion.h1
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-2xl font-bold text-center mb-1 text-yellow-400"
          style={{ fontFamily: "'Fredoka', sans-serif" }}
          data-testid="text-title"
        >
          Eish-Kom!
        </motion.h1>

        <p className="text-center text-gray-400 mb-3 text-xs" data-testid="text-instructions">
          Guess the SA word before the lights go out!
        </p>

        <div className="space-y-3">
          {renderHouse()}
          
          <div className="py-2">
            {renderWord()}
          </div>

          <AnimatePresence mode="wait">
            {gameOver ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`text-center p-4 rounded-lg ${
                  won ? 'bg-green-900/50 border border-green-500' : 'bg-red-900/50 border border-red-500'
                }`}
                data-testid="game-over-container"
              >
                <h2 className={`text-lg font-bold mb-1 ${won ? 'text-green-400' : 'text-red-400'}`} data-testid="text-game-over-title">
                  {won ? "Yebo! You kept the lights on!" : "EISH! Total Blackout!"}
                </h2>
                
                <p className="text-white text-base mb-1" data-testid="text-word-reveal">
                  The word was: <span className="font-bold text-yellow-400">{currentWord?.word.toUpperCase()}</span>
                </p>
                
                <p className="text-gray-300 text-xs mb-3 italic" data-testid="text-word-meaning">
                  {currentWord?.meaning}
                </p>
                
                <Button
                  onClick={startNewGame}
                  variant="default"
                  size="sm"
                  data-testid="button-play-again"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1" />
                  Play Again
                </Button>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {renderKeyboard()}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="text-center text-gray-500 text-[10px] mt-2">
            <p data-testid="text-wrong-guesses">Wrong: {wrongGuesses}/{MAX_WRONG} | Type or tap</p>
          </div>
        </div>
      </div>
    </div>
  );
}
