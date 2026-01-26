import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Flame, RotateCcw, HelpCircle, CheckCircle, XCircle, Wind, CookingPot, Beef } from "lucide-react";

const TICK_RATE_MS = 1000;
const COIL_DURATION = 60;
const TARGET_TIME = 45;

interface Coil {
  id: number;
  name: string;
  remaining: number;
  headLit: boolean;
  tailLit: boolean;
  headBurnt: number;
  tailBurnt: number;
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
    { id: 0, name: "Coil A", remaining: COIL_DURATION, headLit: false, tailLit: false, headBurnt: 0, tailBurnt: 0 },
    { id: 1, name: "Coil B", remaining: COIL_DURATION, headLit: false, tailLit: false, headBurnt: 0, tailBurnt: 0 }
  ]);

  const isAnyCoilBurning = useCallback((coilsToCheck: Coil[]) => {
    return coilsToCheck.some(coil => 
      coil.remaining > 0 && (coil.headLit || coil.tailLit)
    );
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    if (gameState === 'running') {
      interval = setInterval(() => {
        setCoils(currentCoils => {
          const anyBurning = isAnyCoilBurning(currentCoils);
          
          if (anyBurning) {
            setElapsedTime(prev => prev + 1);
          }
          
          return currentCoils.map(coil => {
            if (coil.remaining <= 0) return coil;

            let newHeadBurnt = coil.headBurnt;
            let newTailBurnt = coil.tailBurnt;
            
            if (coil.headLit && coil.remaining > 0) newHeadBurnt += 1;
            if (coil.tailLit && coil.remaining > 0) newTailBurnt += 1;
            
            const totalBurnt = newHeadBurnt + newTailBurnt;
            const newRemaining = Math.max(0, COIL_DURATION - totalBurnt);

            return { 
              ...coil, 
              remaining: newRemaining,
              headBurnt: Math.min(newHeadBurnt, COIL_DURATION - newTailBurnt),
              tailBurnt: Math.min(newTailBurnt, COIL_DURATION - newHeadBurnt)
            };
          });
        });
      }, TICK_RATE_MS);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState, isAnyCoilBurning]);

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
      { id: 0, name: "Coil A", remaining: COIL_DURATION, headLit: false, tailLit: false, headBurnt: 0, tailBurnt: 0 },
      { id: 1, name: "Coil B", remaining: COIL_DURATION, headLit: false, tailLit: false, headBurnt: 0, tailBurnt: 0 }
    ]);
  }, []);

  const getCoilPercentage = (coil: Coil) => {
    return (coil.remaining / COIL_DURATION) * 100;
  };

  const isCoilBurning = (coil: Coil) => {
    return (coil.headLit || coil.tailLit) && coil.remaining > 0;
  };

  const getFlamePosition = (progress: number) => {
    const points = [
      { x: 50, y: 15 },
      { x: 85, y: 50 },
      { x: 50, y: 85 },
      { x: 20, y: 55 },
      { x: 45, y: 30 },
      { x: 70, y: 50 },
      { x: 50, y: 68 },
      { x: 35, y: 53 },
      { x: 48, y: 42 },
      { x: 58, y: 50 },
    ];
    const clampedProgress = Math.max(0, Math.min(1, progress));
    const index = clampedProgress * (points.length - 1);
    const lower = Math.floor(index);
    const upper = Math.min(lower + 1, points.length - 1);
    const t = index - lower;
    return {
      x: points[lower].x + (points[upper].x - points[lower].x) * t,
      y: points[lower].y + (points[upper].y - points[lower].y) * t
    };
  };

  const renderCoilSpiral = (coil: Coil) => {
    const isActive = isCoilBurning(coil);
    const isBurnt = coil.remaining <= 0;
    const spiralPath = "M 50 15 C 75 15, 85 30, 85 50 C 85 70, 70 85, 50 85 C 30 85, 20 70, 20 55 C 20 40, 30 30, 45 30 C 60 30, 70 40, 70 50 C 70 60, 60 68, 50 68 C 40 68, 35 60, 35 53 C 35 46, 42 42, 48 42 C 54 42, 58 46, 58 50";
    const reversedPath = "M 58 50 C 58 46, 54 42, 48 42 C 42 42, 35 46, 35 53 C 35 60, 40 68, 50 68 C 60 68, 70 60, 70 50 C 70 40, 60 30, 45 30 C 30 30, 20 40, 20 55 C 20 70, 30 85, 50 85 C 70 85, 85 70, 85 50 C 85 30, 75 15, 50 15";
    const totalLength = 200;
    
    const headBurntLength = (coil.headBurnt / COIL_DURATION) * totalLength;
    const tailBurntLength = (coil.tailBurnt / COIL_DURATION) * totalLength;
    
    const headFlameProgress = coil.headBurnt / COIL_DURATION;
    const tailFlameProgress = coil.tailBurnt / COIL_DURATION;
    const headFlamePos = getFlamePosition(headFlameProgress);
    const tailFlamePos = getFlamePosition(1 - tailFlameProgress);
    
    return (
      <div className="relative w-32 h-32 mx-auto" data-testid={`coil-spiral-${coil.id}`}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            <linearGradient id={`greenGradient-${coil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <linearGradient id={`ashGradient-${coil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#9ca3af" />
              <stop offset="100%" stopColor="#6b7280" />
            </linearGradient>
          </defs>
          
          {/* Full coil background (dark outline) */}
          <path
            d={spiralPath}
            fill="none"
            stroke="#1f2937"
            strokeWidth="7"
            strokeLinecap="round"
          />
          
          {/* Base layer: Full green coil */}
          <path
            d={spiralPath}
            fill="none"
            stroke={`url(#greenGradient-${coil.id})`}
            strokeWidth="5"
            strokeLinecap="round"
          />
          
          {/* Ash from outer tip (head) - burns inward */}
          {headBurntLength > 0 && (
            <path
              d={spiralPath}
              fill="none"
              stroke={`url(#ashGradient-${coil.id})`}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${headBurntLength} ${totalLength}`}
              className="transition-all duration-1000 ease-linear"
            />
          )}
          
          {/* Ash from inner tip (tail) - burns outward (using reversed path) */}
          {tailBurntLength > 0 && (
            <path
              d={reversedPath}
              fill="none"
              stroke={`url(#ashGradient-${coil.id})`}
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${tailBurntLength} ${totalLength}`}
              className="transition-all duration-1000 ease-linear"
            />
          )}
        </svg>
        
        {/* Flame at outer tip burn point (moves inward) */}
        {coil.headLit && coil.remaining > 0 && (
          <motion.div
            className="absolute"
            style={{ 
              left: `${headFlamePos.x}%`, 
              top: `${headFlamePos.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 0.4, repeat: Infinity }}
          >
            <Flame className="w-4 h-4 text-red-500 drop-shadow-lg" />
          </motion.div>
        )}
        
        {/* Flame at inner tip burn point (moves outward) */}
        {coil.tailLit && coil.remaining > 0 && (
          <motion.div
            className="absolute"
            style={{ 
              left: `${tailFlamePos.x}%`, 
              top: `${tailFlamePos.y}%`,
              transform: 'translate(-50%, -50%)'
            }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.9, 1, 0.9] }}
            transition={{ duration: 0.4, repeat: Infinity, delay: 0.2 }}
          >
            <Flame className="w-4 h-4 text-orange-500 drop-shadow-lg" />
          </motion.div>
        )}
        
        {/* Smoke effect when burning */}
        {isActive && (
          <motion.div
            className="absolute -top-1 left-1/2 transform -translate-x-1/2"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 0.4, 0], y: -15 }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <Wind className="w-4 h-4 text-gray-500" />
          </motion.div>
        )}
        
        {isBurnt && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-gray-400 text-sm font-bold bg-gray-800/80 px-2 py-1 rounded" data-testid={`coil-ash-${coil.id}`}>ASH</span>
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
                  <CookingPot className="w-16 h-16 text-orange-600 mx-auto mb-4" />
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-green-600 mb-2" data-testid="text-result-title">Mooi so!</h2>
                  <p className="text-gray-700 mb-4" data-testid="text-result-message">
                    You added the potatoes at {elapsedTime} minutes. The Potjie is perfect!
                  </p>
                  <p className="text-sm text-gray-500 mb-4">
                    The secret: Light Coil A at both ends (30 mins), then light Coil B's second end (15 more mins) = 45 mins!
                  </p>
                </>
              ) : (
                <>
                  {elapsedTime < TARGET_TIME ? (
                    <Beef className="w-16 h-16 text-red-400 mx-auto mb-4" />
                  ) : (
                    <Flame className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  )}
                  <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-red-600 mb-2" data-testid="text-result-title">Eish!</h2>
                  <p className="text-gray-700 mb-4" data-testid="text-result-message">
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
                <Button onClick={onBack} data-testid="button-back-to-menu">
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
            <Flame className="w-8 h-8 text-orange-500" />
            The Potjie Timer
          </h1>
          <p className="text-gray-300" data-testid="text-game-subtitle">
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
                <CardContent className="p-4 text-gray-100 text-sm space-y-2" data-testid="text-instructions">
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
              <CookingPot className="w-16 h-16 text-orange-500 mx-auto mb-2" />
              <p className="text-gray-300 text-lg font-medium" data-testid="text-game-status">
                {gameState === 'idle' ? 'Light a coil to start timing!' : 'Potjie is cooking... when should you add the potatoes?'}
              </p>
              <p className="text-gray-500 text-sm mt-1">
                No clock available - use the coils to measure time!
              </p>
              <p className="text-orange-400/80 text-xs mt-2 font-medium">
                Each coil burns for exactly 1 HOUR (60 minutes) total
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {coils.map((coil, index) => (
                <Card key={coil.id} className="bg-gray-900/50 border-gray-600" data-testid={`card-coil-${index}`}>
                  <CardContent className="p-4">
                    <div className="flex justify-between items-center mb-2">
                      <div>
                        <span className="text-white font-bold" data-testid={`text-coil-name-${index}`}>{coil.name}</span>
                        <span className="text-gray-500 text-xs ml-2">(1 hour total)</span>
                      </div>
                      <span className={`text-sm px-2 py-1 rounded ${
                        coil.remaining === 0 ? 'bg-gray-600 text-gray-300' :
                        isCoilBurning(coil) ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'
                      }`} data-testid={`text-coil-status-${index}`}>
                        {coil.remaining === 0 ? 'Burnt Out' : isCoilBurning(coil) ? 'Burning...' : 'Ready'}
                      </span>
                    </div>

                    {renderCoilSpiral(coil)}

                    <div className="flex justify-between mt-4 gap-2">
                      <Button
                        onClick={() => lightTip(index, 'headLit')}
                        disabled={coil.headLit || coil.remaining === 0}
                        variant={coil.headLit ? "destructive" : "default"}
                        className={`flex-1 ${coil.headLit ? 'animate-pulse' : ''}`}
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
                        variant={coil.tailLit ? "destructive" : "default"}
                        className={`flex-1 ${coil.tailLit ? 'animate-pulse' : ''}`}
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
                      <p className="text-orange-400 text-xs text-center mt-2" data-testid={`text-double-burn-${index}`}>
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
              variant="destructive"
              className="w-full py-6 text-xl font-bold"
              data-testid="button-add-potatoes"
            >
              <CookingPot className="w-6 h-6 mr-2" />
              ADD POTATOES NOW!
            </Button>

            <p className="text-center text-gray-500 text-xs mt-4" data-testid="text-target-hint">
              Target: Exactly 45 minutes. The potatoes need to go in at the perfect moment!
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
