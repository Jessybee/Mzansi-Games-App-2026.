import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Flame, RotateCcw, HelpCircle, CheckCircle, XCircle } from "lucide-react";

const TICK_RATE_MS = 1000;
const COIL_DURATION = 60;
const TARGET_TIME = 45;

interface Coil {
  id: number;
  name: string;
  remaining: number;
  headLit: boolean;
  tailLit: boolean;
}

type GameState = 'idle' | 'running' | 'won' | 'lost';

interface PotjieTimerGameProps {
  onBack: () => void;
}

export default function PotjieTimerGame({ onBack }: PotjieTimerGameProps) {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [coils, setCoils] = useState<Coil[]>([
    { id: 0, name: "Coil A", remaining: COIL_DURATION, headLit: false, tailLit: false },
    { id: 1, name: "Coil B", remaining: COIL_DURATION, headLit: false, tailLit: false }
  ]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (gameState === 'running') {
      interval = setInterval(() => {
        setElapsedTime(prev => prev + 1);

        setCoils(currentCoils => {
          return currentCoils.map(coil => {
            if (coil.remaining <= 0) return coil;

            let burnRate = 0;
            if (coil.headLit) burnRate += 1;
            if (coil.tailLit) burnRate += 1;

            const newRemaining = Math.max(0, coil.remaining - burnRate);

            return { ...coil, remaining: newRemaining };
          });
        });
      }, TICK_RATE_MS);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState]);

  const lightTip = useCallback((coilIndex: number, tip: 'headLit' | 'tailLit') => {
    if (gameState !== 'running' && gameState !== 'idle') return;

    if (gameState === 'idle') setGameState('running');

    setCoils(prev => prev.map((coil, idx) => {
      if (idx !== coilIndex) return coil;
      if (coil.remaining <= 0) return coil;
      
      return { ...coil, [tip]: true };
    }));
  }, [gameState]);

  const checkPotjie = useCallback(() => {
    if (elapsedTime >= TARGET_TIME - 1 && elapsedTime <= TARGET_TIME + 1) {
      setGameState('won');
    } else {
      setGameState('lost');
    }
  }, [elapsedTime]);

  const resetGame = useCallback(() => {
    setGameState('idle');
    setElapsedTime(0);
    setCoils([
      { id: 0, name: "Coil A", remaining: COIL_DURATION, headLit: false, tailLit: false },
      { id: 1, name: "Coil B", remaining: COIL_DURATION, headLit: false, tailLit: false }
    ]);
  }, []);

  const getCoilPercentage = (coil: Coil) => {
    return (coil.remaining / COIL_DURATION) * 100;
  };

  const isCoilBurning = (coil: Coil) => {
    return (coil.headLit || coil.tailLit) && coil.remaining > 0;
  };

  const renderCoilSpiral = (coil: Coil) => {
    const percentage = getCoilPercentage(coil);
    const isActive = isCoilBurning(coil);
    const isBurnt = coil.remaining <= 0;
    
    return (
      <div className="relative w-32 h-32 mx-auto">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <linearGradient id={`coilGradient-${coil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={isBurnt ? "#6b7280" : "#22c55e"} />
              <stop offset="100%" stopColor={isBurnt ? "#4b5563" : "#16a34a"} />
            </linearGradient>
          </defs>
          
          <path
            d="M 50 15 
               C 75 15, 85 30, 85 50 
               C 85 70, 70 85, 50 85 
               C 30 85, 20 70, 20 55 
               C 20 40, 30 30, 45 30 
               C 60 30, 70 40, 70 50 
               C 70 60, 60 68, 50 68 
               C 40 68, 35 60, 35 53 
               C 35 46, 42 42, 48 42 
               C 54 42, 58 46, 58 50"
            fill="none"
            stroke="#374151"
            strokeWidth="6"
            strokeLinecap="round"
          />
          
          <path
            d="M 50 15 
               C 75 15, 85 30, 85 50 
               C 85 70, 70 85, 50 85 
               C 30 85, 20 70, 20 55 
               C 20 40, 30 30, 45 30 
               C 60 30, 70 40, 70 50 
               C 70 60, 60 68, 50 68 
               C 40 68, 35 60, 35 53 
               C 35 46, 42 42, 48 42 
               C 54 42, 58 46, 58 50"
            fill="none"
            stroke={`url(#coilGradient-${coil.id})`}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray="200"
            strokeDashoffset={200 - (percentage * 2)}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        
        {coil.headLit && coil.remaining > 0 && (
          <motion.div
            className="absolute top-2 left-1/2 transform -translate-x-1/2"
            animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Flame className="w-6 h-6 text-orange-500" />
          </motion.div>
        )}
        
        {coil.tailLit && coil.remaining > 0 && (
          <motion.div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
            animate={{ scale: [1, 1.2, 1], opacity: [0.8, 1, 0.8] }}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            <Flame className="w-5 h-5 text-orange-400" />
          </motion.div>
        )}
        
        {isActive && (
          <motion.div
            className="absolute -top-2 left-1/2 transform -translate-x-1/2"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 0.5, 0], y: -20 }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <span className="text-2xl">💨</span>
          </motion.div>
        )}
        
        {isBurnt && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-gray-400 text-sm font-bold bg-gray-800/80 px-2 py-1 rounded">ASH</span>
          </div>
        )}
      </div>
    );
  };

  if (gameState === 'won' || gameState === 'lost') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
        >
          <Card className={`max-w-md w-full bg-white ${gameState === 'won' ? 'border-green-500' : 'border-red-500'} border-4`}>
            <CardContent className="p-8 text-center">
              {gameState === 'won' ? (
                <>
                  <div className="text-6xl mb-4">🍲</div>
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-green-600 mb-2">Mooi so!</h2>
                  <p className="text-gray-700 mb-4">
                    You added the potatoes at {elapsedTime} minutes. The Potjie is perfect!
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    The secret: Light Coil A at both ends (30 mins), then light Coil B's second end (15 more mins) = 45 mins!
                  </p>
                </>
              ) : (
                <>
                  <div className="text-6xl mb-4">{elapsedTime < TARGET_TIME ? '🥩' : '🔥'}</div>
                  <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-red-600 mb-2">Eish!</h2>
                  <p className="text-gray-700 mb-4">
                    You added potatoes at {elapsedTime} minutes.
                    {elapsedTime < TARGET_TIME 
                      ? " Too early! The meat is still tough."
                      : " Too late! The sauce has burned."}
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    Hint: You needed exactly 45 minutes. Think about how lighting both ends changes the burn rate...
                  </p>
                </>
              )}
              <div className="flex gap-2 justify-center mt-6">
                <Button onClick={resetGame} variant="outline" data-testid="button-try-again">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={onBack} className="bg-green-600 hover:bg-green-700" data-testid="button-back-to-menu">
                  Back to Menu
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="text-white hover-elevate"
            data-testid="button-back"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowInstructions(!showInstructions)}
              className="text-white hover-elevate"
              data-testid="button-help"
            >
              <HelpCircle className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={resetGame}
              className="text-white hover-elevate"
              data-testid="button-reset"
            >
              <RotateCcw className="w-5 h-5" />
            </Button>
          </div>
        </div>

        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-white mb-2 font-fredoka flex items-center justify-center gap-3">
            <span className="text-4xl">🔥</span>
            The Potjie Timer
          </h1>
          <p className="text-gray-300">
            Measure exactly 45 minutes using two mosquito coils!
          </p>
        </div>

        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4 text-gray-100 text-sm space-y-2">
                  <p><strong>The Scenario:</strong> Your potjie needs exactly 45 minutes more cooking.</p>
                  <p><strong>The Tools:</strong> You have two mosquito coils. Each burns for exactly 60 minutes total.</p>
                  <p><strong>The Catch:</strong> The coils burn unevenly! You can't measure time by looking at how much is left.</p>
                  <p><strong>The Trick:</strong> You can light EITHER end of each coil!</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>One end lit = burns at normal speed (60 mins total)</li>
                    <li>Both ends lit = burns TWICE as fast (30 mins total)</li>
                  </ul>
                  <p className="text-orange-300 italic">How do you measure exactly 45 minutes?</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Card className="mb-6 bg-gray-800/80 border-gray-700">
          <CardContent className="p-6">
            <div className="text-center mb-6">
              <div className="text-6xl mb-2">🍲</div>
              <motion.div
                className="text-5xl font-mono text-orange-400 font-bold"
                animate={gameState === 'running' ? { scale: [1, 1.02, 1] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              >
                {elapsedTime} min
              </motion.div>
              <p className="text-gray-400 text-sm mt-2">
                {gameState === 'idle' ? 'Light a coil to start!' : 'Potjie is cooking...'}
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {coils.map((coil, index) => (
                <Card key={coil.id} className="bg-gray-900/50 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-white font-bold">{coil.name}</span>
                      <span className={`text-sm px-2 py-1 rounded ${
                        coil.remaining === 0 ? 'bg-gray-600 text-gray-300' :
                        isCoilBurning(coil) ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'
                      }`}>
                        {coil.remaining === 0 ? 'Burnt Out' : `${coil.remaining} mins left`}
                      </span>
                    </div>

                    {renderCoilSpiral(coil)}

                    <div className="flex justify-between mt-4 gap-2">
                      <Button
                        onClick={() => lightTip(index, 'headLit')}
                        disabled={coil.headLit || coil.remaining === 0}
                        className={`flex-1 ${coil.headLit 
                          ? 'bg-orange-600 animate-pulse' 
                          : 'bg-blue-600 hover:bg-blue-500'}`}
                        size="sm"
                        data-testid={`btn-head-${index}`}
                      >
                        {coil.headLit ? (
                          <><Flame className="w-4 h-4 mr-1" /> Burning</>
                        ) : (
                          "Light Outer Tip"
                        )}
                      </Button>

                      <Button
                        onClick={() => lightTip(index, 'tailLit')}
                        disabled={coil.tailLit || coil.remaining === 0}
                        className={`flex-1 ${coil.tailLit 
                          ? 'bg-orange-600 animate-pulse' 
                          : 'bg-blue-600 hover:bg-blue-500'}`}
                        size="sm"
                        data-testid={`btn-tail-${index}`}
                      >
                        {coil.tailLit ? (
                          <>Burning <Flame className="w-4 h-4 ml-1" /></>
                        ) : (
                          "Light Inner Tip"
                        )}
                      </Button>
                    </div>

                    {coil.headLit && coil.tailLit && coil.remaining > 0 && (
                      <p className="text-orange-400 text-xs text-center mt-2">
                        Burning from both ends! (2x speed)
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            <Button
              onClick={checkPotjie}
              disabled={gameState === 'idle'}
              className="w-full py-6 bg-orange-600 hover:bg-orange-500 text-xl font-bold"
              data-testid="button-add-potatoes"
            >
              🥔 ADD POTATOES NOW!
            </Button>

            <p className="text-center text-gray-500 text-xs mt-4">
              Target: Exactly 45 minutes. The potatoes need to go in at the perfect moment!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
