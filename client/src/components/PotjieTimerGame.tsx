import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, HelpCircle, CheckCircle, XCircle, Wind, CookingPot, Beef, Flame } from "lucide-react";

const TICK_RATE_MS = 2000;
const COIL_DURATION = 60;
const TARGET_TIME = 45;

interface Coil {
  id: number;
  name: string;
  outerBurnt: number;
  innerBurnt: number;
  outerLit: boolean;
  innerLit: boolean;
}

type GameState = 'idle' | 'running' | 'won' | 'lost';

interface PotjieTimerGameProps {
  onBack: () => void;
  onComplete?: () => void;
}

const createFreshCoil = (id: number, name: string): Coil => ({
  id,
  name,
  outerBurnt: 0,
  innerBurnt: 0,
  outerLit: false,
  innerLit: false
});

const getRemaining = (coil: Coil): number => {
  return Math.max(0, COIL_DURATION - coil.outerBurnt - coil.innerBurnt);
};

const isCoilFullyBurnt = (coil: Coil) => getRemaining(coil) <= 0;
const isCoilBurning = (coil: Coil) => (coil.outerLit || coil.innerLit) && !isCoilFullyBurnt(coil);

const SPIRAL_PATH = "M 50 8 C 80 8, 92 25, 92 50 C 92 75, 75 92, 50 92 C 25 92, 10 75, 10 55 C 10 35, 25 22, 42 22 C 59 22, 72 35, 72 50 C 72 65, 59 76, 46 76 C 33 76, 24 65, 24 54 C 24 43, 33 35, 43 35 C 53 35, 60 43, 60 50 C 60 57, 53 62, 48 62 C 43 62, 40 57, 40 53 C 40 49, 44 47, 47 47 C 50 47, 52 49, 52 51";

export default function PotjieTimerGame({ onBack, onComplete }: PotjieTimerGameProps) {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showInstructions, setShowInstructions] = useState(false);
  const [coils, setCoils] = useState<Coil[]>([
    createFreshCoil(0, "Coil A"),
    createFreshCoil(1, "Coil B")
  ]);
  const pathRefs = useRef<(SVGPathElement | null)[]>([null, null]);
  const [pathLengths, setPathLengths] = useState<number[]>([280, 280]);
  
  useEffect(() => {
    const lengths = pathRefs.current.map(ref => ref?.getTotalLength() || 280);
    setPathLengths(lengths);
  }, []);

  const isAnyCoilBurning = useCallback((coilsToCheck: Coil[]) => {
    return coilsToCheck.some(coil => isCoilBurning(coil));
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
            if (isCoilFullyBurnt(coil)) return coil;
            
            let newOuterBurnt = coil.outerBurnt;
            let newInnerBurnt = coil.innerBurnt;
            
            const maxBurn = COIL_DURATION - newOuterBurnt - newInnerBurnt;
            
            if (coil.outerLit && maxBurn > 0) {
              newOuterBurnt += 1;
            }
            if (coil.innerLit && maxBurn > (coil.outerLit ? 1 : 0)) {
              newInnerBurnt += 1;
            }
            
            const totalBurnt = newOuterBurnt + newInnerBurnt;
            if (totalBurnt >= COIL_DURATION) {
              newOuterBurnt = Math.min(newOuterBurnt, COIL_DURATION - newInnerBurnt);
              newInnerBurnt = Math.min(newInnerBurnt, COIL_DURATION - newOuterBurnt);
            }

            return { 
              ...coil, 
              outerBurnt: newOuterBurnt,
              innerBurnt: newInnerBurnt,
              outerLit: coil.outerLit && (COIL_DURATION - newOuterBurnt - newInnerBurnt) > 0,
              innerLit: coil.innerLit && (COIL_DURATION - newOuterBurnt - newInnerBurnt) > 0
            };
          });
        });
      }, TICK_RATE_MS);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameState, isAnyCoilBurning]);

  const lightCoilAt = useCallback((coilIndex: number, clickProgress: number) => {
    if (gameState !== 'running' && gameState !== 'idle') return;
    if (gameState === 'idle') setGameState('running');

    setCoils(prev => prev.map((coil, idx) => {
      if (idx !== coilIndex) return coil;
      if (isCoilFullyBurnt(coil)) return coil;

      const outerEdge = coil.outerBurnt / COIL_DURATION;
      const innerEdge = 1 - (coil.innerBurnt / COIL_DURATION);
      
      if (clickProgress < outerEdge || clickProgress > innerEdge) return coil;

      const EDGE_THRESHOLD = 0.08;
      
      if (clickProgress <= outerEdge + EDGE_THRESHOLD) {
        return { ...coil, outerLit: true };
      } else if (clickProgress >= innerEdge - EDGE_THRESHOLD) {
        return { ...coil, innerLit: true };
      } else {
        return { ...coil, outerLit: true, innerLit: true };
      }
    }));
  }, [gameState]);

  const checkPotjie = useCallback(() => {
    if (elapsedTime >= TARGET_TIME - 1 && elapsedTime <= TARGET_TIME + 1) {
      setGameState('won');
      onComplete?.();
    } else {
      setGameState('lost');
    }
  }, [elapsedTime]);

  const resetGame = useCallback(() => {
    setGameState('idle');
    setElapsedTime(0);
    setCoils([
      createFreshCoil(0, "Coil A"),
      createFreshCoil(1, "Coil B")
    ]);
  }, []);

  const getPointOnPath = (pathEl: SVGPathElement | null, progress: number): { x: number; y: number } => {
    if (!pathEl) return { x: 50, y: 50 };
    const length = pathEl.getTotalLength();
    const point = pathEl.getPointAtLength(progress * length);
    return { x: point.x, y: point.y };
  };

  const handleCoilClick = (coilIndex: number, event: React.MouseEvent<SVGSVGElement>) => {
    const svg = event.currentTarget;
    const rect = svg.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    
    const pathEl = pathRefs.current[coilIndex];
    if (!pathEl) return;
    
    const length = pathEl.getTotalLength();
    let closestDist = Infinity;
    let closestProgress = 0;
    
    for (let i = 0; i <= 100; i++) {
      const progress = i / 100;
      const point = pathEl.getPointAtLength(progress * length);
      const dist = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
      if (dist < closestDist) {
        closestDist = dist;
        closestProgress = progress;
      }
    }
    
    if (closestDist > 12) return;
    
    lightCoilAt(coilIndex, closestProgress);
  };

  const renderCoilSpiral = (coil: Coil, coilIndex: number) => {
    const isBurnt = isCoilFullyBurnt(coil);
    const pathLength = pathLengths[coilIndex] || 280;
    
    const outerBurntPct = coil.outerBurnt / COIL_DURATION;
    const innerBurntPct = coil.innerBurnt / COIL_DURATION;
    
    const outerAshLength = outerBurntPct * pathLength;
    const innerAshLength = innerBurntPct * pathLength;
    const greenStart = outerAshLength;
    const greenLength = Math.max(0, pathLength - outerAshLength - innerAshLength);
    
    const outerFrontProgress = outerBurntPct;
    const innerFrontProgress = 1 - innerBurntPct;
    
    const setPathRef = (el: SVGPathElement | null) => {
      if (el && !pathRefs.current[coilIndex]) {
        pathRefs.current[coilIndex] = el;
        const len = el.getTotalLength();
        if (len !== pathLengths[coilIndex]) {
          setPathLengths(prev => {
            const newLengths = [...prev];
            newLengths[coilIndex] = len;
            return newLengths;
          });
        }
      }
    };
    
    return (
      <div className="relative w-full aspect-square mx-auto" data-testid={`coil-spiral-${coil.id}`}>
        <svg 
          viewBox="0 0 100 100" 
          className="w-full h-full cursor-pointer"
          onClick={(e) => handleCoilClick(coilIndex, e)}
        >
          <defs>
            <linearGradient id={`greenGradient-${coil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#16a34a" />
            </linearGradient>
            <linearGradient id={`ashGradient-${coil.id}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6b7280" />
              <stop offset="100%" stopColor="#4b5563" />
            </linearGradient>
          </defs>
          
          {/* Main path for reference - always rendered for consistent ref */}
          <path
            ref={setPathRef}
            d={SPIRAL_PATH}
            fill="none"
            stroke="transparent"
            strokeWidth="1"
          />
          
          {/* Dark background outline */}
          <path
            d={SPIRAL_PATH}
            fill="none"
            stroke="#1f2937"
            strokeWidth="8"
            strokeLinecap="round"
          />
          
          {/* Ash layer (full path, will be covered by green) */}
          <path
            d={SPIRAL_PATH}
            fill="none"
            stroke={`url(#ashGradient-${coil.id})`}
            strokeWidth="6"
            strokeLinecap="round"
          />
          
          {/* Green unburnt portion */}
          {greenLength > 0 && (
            <path
              d={SPIRAL_PATH}
              fill="none"
              stroke={`url(#greenGradient-${coil.id})`}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${greenLength} ${pathLength}`}
              strokeDashoffset={-greenStart}
              className="transition-all duration-300"
            />
          )}
          
          {/* Invisible click area */}
          <path
            d={SPIRAL_PATH}
            fill="none"
            stroke="transparent"
            strokeWidth="20"
            strokeLinecap="round"
          />
        </svg>
        
        {/* Outer burn front marker (red circle) */}
        {coil.outerLit && getRemaining(coil) > 0 && (
          <BurnFrontMarker 
            pathRef={pathRefs.current[coilIndex]} 
            progress={outerFrontProgress} 
          />
        )}
        
        {/* Inner burn front marker (red circle) */}
        {coil.innerLit && getRemaining(coil) > 0 && (
          <BurnFrontMarker 
            pathRef={pathRefs.current[coilIndex]} 
            progress={innerFrontProgress} 
          />
        )}
        
        {/* Smoke effect when burning */}
        {isCoilBurning(coil) && (
          <motion.div
            className="absolute top-0 left-1/2 transform -translate-x-1/2"
            initial={{ opacity: 0, y: 0 }}
            animate={{ opacity: [0, 0.4, 0], y: -20 }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <Wind className="w-6 h-6 text-gray-500" />
          </motion.div>
        )}
        
        {isBurnt && (
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-gray-400 text-lg font-bold bg-gray-800/80 px-3 py-2 rounded" data-testid={`coil-ash-${coil.id}`}>ASH</span>
          </div>
        )}

        {/* Click hint when not burning */}
        {!isCoilBurning(coil) && !isBurnt && !coil.outerLit && !coil.innerLit && (
          <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 text-sm text-gray-400 whitespace-nowrap bg-gray-900/70 px-2 py-1 rounded">
            Click to light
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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4 pb-24">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-4">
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

        <div className="text-center mb-4">
          <h1 className="text-2xl font-bold text-white mb-1 font-fredoka flex items-center justify-center gap-2">
            <Flame className="w-6 h-6 text-orange-500" />
            The Potjie Timer
          </h1>
          <p className="text-gray-300 text-sm" data-testid="text-game-subtitle">
            Measure exactly 45 minutes using two mosquito coils!
          </p>
        </div>

        <AnimatePresence>
          {showInstructions && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-4"
            >
              <Card className="bg-gray-800/50 border-gray-700">
                <CardContent className="p-4 text-gray-100 text-sm space-y-2" data-testid="text-instructions">
                  <p><strong>The Scenario:</strong> Your potjie needs exactly 45 minutes more cooking.</p>
                  <p><strong>The Tools:</strong> Two mosquito coils. Each burns for exactly 60 minutes total.</p>
                  <p><strong>The Catch:</strong> The coils burn unevenly! You can't measure time by looking at how much is left.</p>
                  <p><strong>How to Light:</strong> Click anywhere on the coil!</p>
                  <ul className="list-disc list-inside ml-2 space-y-1">
                    <li>Light at an <strong>end</strong> = burns ONE direction</li>
                    <li>Light in the <strong>middle</strong> = burns BOTH directions (2x speed)</li>
                  </ul>
                  <p className="text-orange-300 italic">How do you measure exactly 45 minutes?</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-center mb-4">
          <CookingPot className="w-12 h-12 text-orange-500 mx-auto mb-2" />
          <p className="text-gray-300 text-sm" data-testid="text-game-status">
            {gameState === 'idle' ? 'Light a coil to start timing!' : 'Potjie is cooking...'}
          </p>
          <p className="text-orange-400/80 text-xs mt-1">
            Each coil burns for 1 HOUR total
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-6">
          {coils.map((coil, index) => {
            const isBurnt = isCoilFullyBurnt(coil);
            const burning = isCoilBurning(coil);
            const bothLit = coil.outerLit && coil.innerLit;
            
            return (
              <Card key={coil.id} className="bg-gray-900/50 border-gray-600" data-testid={`card-coil-${index}`}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-2">
                    <div>
                      <span className="text-white font-bold" data-testid={`text-coil-name-${index}`}>{coil.name}</span>
                      <span className="text-gray-500 text-xs ml-2">(1 hour)</span>
                    </div>
                    <span className={`text-sm px-2 py-1 rounded ${
                      isBurnt ? 'bg-gray-600 text-gray-300' :
                      burning ? 'bg-orange-600 text-white' : 'bg-gray-700 text-gray-300'
                    }`} data-testid={`text-coil-status-${index}`}>
                      {isBurnt ? 'Burnt Out' : burning ? 'Burning...' : 'Ready'}
                    </span>
                  </div>

                  {renderCoilSpiral(coil, index)}

                  {bothLit && !isBurnt && (
                    <p className="text-orange-400 text-xs text-center mt-2" data-testid={`text-double-burn-${index}`}>
                      Burning from both ends! (2x speed)
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Floating Add Potatoes Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-gray-900 via-gray-900/95 to-transparent">
        <div className="max-w-4xl mx-auto">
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
          <p className="text-center text-gray-500 text-xs mt-2" data-testid="text-target-hint">
            Target: Exactly 45 minutes
          </p>
        </div>
      </div>
    </div>
  );
}

function BurnFrontMarker({ pathRef, progress }: { pathRef: SVGPathElement | null; progress: number }) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  
  useEffect(() => {
    if (!pathRef) return;
    const length = pathRef.getTotalLength();
    const point = pathRef.getPointAtLength(progress * length);
    setPos({ x: point.x, y: point.y });
  }, [pathRef, progress]);
  
  return (
    <motion.div
      className="absolute pointer-events-none"
      style={{ 
        left: `${pos.x}%`, 
        top: `${pos.y}%`,
        transform: 'translate(-50%, -50%)'
      }}
      animate={{ scale: [1, 1.3, 1] }}
      transition={{ duration: 0.5, repeat: Infinity }}
    >
      <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-red-300 shadow-lg shadow-red-500/50" />
    </motion.div>
  );
}
