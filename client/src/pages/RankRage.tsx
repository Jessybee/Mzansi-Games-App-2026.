import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, Car, Bus, Trophy, Lock } from "lucide-react";
import { Link } from "wouter";
import confetti from "canvas-confetti";
import { rankRageLevels, Vehicle, RankRageLevel } from "@/data/rankRageLevels";

const GRID_SIZE = 6;
const CELL_SIZE = 55;

type GameState = "menu" | "playing" | "exiting" | "won";

export default function RankRage() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [currentLevel, setCurrentLevel] = useState<RankRageLevel | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [moves, setMoves] = useState(0);
  const [completedLevels, setCompletedLevels] = useState<number[]>(() => {
    const saved = localStorage.getItem("rankrage-completed");
    return saved ? JSON.parse(saved) : [];
  });
  const [draggedVehicle, setDraggedVehicle] = useState<string | null>(null);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [heroExitX, setHeroExitX] = useState(0);

  const startLevel = (level: RankRageLevel) => {
    setCurrentLevel(level);
    setVehicles(level.vehicles.map(v => ({ ...v })));
    setMoves(0);
    setGameState("playing");
  };

  const resetLevel = () => {
    if (currentLevel) {
      setVehicles(currentLevel.vehicles.map(v => ({ ...v })));
      setMoves(0);
    }
  };

  const isLevelUnlocked = (_levelId: number) => {
    return true; // All levels unlocked
  };

  const checkWin = useCallback((vehicleList: Vehicle[]) => {
    const hero = vehicleList.find(v => v.type === 'hero');
    if (!hero || !currentLevel) return false;
    
    const heroRight = hero.x + hero.width;
    if (heroRight >= GRID_SIZE && hero.y === currentLevel.exitRow) {
      return true;
    }
    return false;
  }, [currentLevel]);

  const canMoveTo = (vehicle: Vehicle, newX: number, newY: number, vehicleList: Vehicle[]): boolean => {
    if (newX < 0 || newY < 0) return false;
    if (newX + vehicle.width > GRID_SIZE || newY + vehicle.height > GRID_SIZE) return false;
    
    for (const other of vehicleList) {
      if (other.id === vehicle.id) continue;
      if (other.type === 'obstacle') {
        if (newX < other.x + other.width && newX + vehicle.width > other.x &&
            newY < other.y + other.height && newY + vehicle.height > other.y) {
          return false;
        }
      } else {
        if (newX < other.x + other.width && newX + vehicle.width > other.x &&
            newY < other.y + other.height && newY + vehicle.height > other.y) {
          return false;
        }
      }
    }
    return true;
  };

  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, vehicleId: string) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    if (!vehicle || vehicle.type === 'obstacle') return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    setDraggedVehicle(vehicleId);
    setDragStart({ x: clientX, y: clientY });
    setDragOffset({ x: 0, y: 0 });
  };

  const handleDragMove = useCallback((e: MouseEvent | TouchEvent) => {
    if (!draggedVehicle) return;

    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

    const vehicle = vehicles.find(v => v.id === draggedVehicle);
    if (!vehicle) return;

    let offsetX = 0;
    let offsetY = 0;

    if (vehicle.orientation === 'horizontal') {
      offsetX = clientX - dragStart.x;
    } else {
      offsetY = clientY - dragStart.y;
    }

    setDragOffset({ x: offsetX, y: offsetY });
  }, [draggedVehicle, dragStart, vehicles]);

  const handleDragEnd = useCallback(() => {
    if (!draggedVehicle) return;

    const vehicle = vehicles.find(v => v.id === draggedVehicle);
    if (!vehicle) {
      setDraggedVehicle(null);
      setDragOffset({ x: 0, y: 0 });
      return;
    }

    const cellsMoved = vehicle.orientation === 'horizontal'
      ? Math.round(dragOffset.x / CELL_SIZE)
      : Math.round(dragOffset.y / CELL_SIZE);

    if (cellsMoved !== 0) {
      let newX = vehicle.x;
      let newY = vehicle.y;
      
      if (vehicle.orientation === 'horizontal') {
        const targetX = vehicle.x + cellsMoved;
        const direction = cellsMoved > 0 ? 1 : -1;
        for (let x = vehicle.x + direction; direction > 0 ? x <= targetX : x >= targetX; x += direction) {
          if (canMoveTo(vehicle, x, vehicle.y, vehicles)) {
            newX = x;
          } else {
            break;
          }
        }
      } else {
        const targetY = vehicle.y + cellsMoved;
        const direction = cellsMoved > 0 ? 1 : -1;
        for (let y = vehicle.y + direction; direction > 0 ? y <= targetY : y >= targetY; y += direction) {
          if (canMoveTo(vehicle, vehicle.x, y, vehicles)) {
            newY = y;
          } else {
            break;
          }
        }
      }

      if (newX !== vehicle.x || newY !== vehicle.y) {
        const newVehicles = vehicles.map(v => 
          v.id === draggedVehicle ? { ...v, x: newX, y: newY } : v
        );
        setVehicles(newVehicles);
        setMoves(m => m + 1);

        if (vehicle.type === 'hero' && checkWin(newVehicles)) {
          const hero = newVehicles.find(v => v.type === 'hero');
          if (hero) {
            setHeroExitX(hero.x * CELL_SIZE);
            setGameState("exiting");
            
            setTimeout(() => {
              setHeroExitX(window.innerWidth);
            }, 50);
            
            setTimeout(() => {
              setGameState("won");
              if (currentLevel && !completedLevels.includes(currentLevel.id)) {
                const newCompleted = [...completedLevels, currentLevel.id];
                setCompletedLevels(newCompleted);
                localStorage.setItem("rankrage-completed", JSON.stringify(newCompleted));
              }
              confetti({
                particleCount: 150,
                spread: 90,
                origin: { y: 0.6 },
                colors: ['#ef4444', '#f59e0b', '#22c55e', '#3b82f6', '#8b5cf6']
              });
            }, 1000);
          }
        }
      }
    }

    setDraggedVehicle(null);
    setDragOffset({ x: 0, y: 0 });
  }, [draggedVehicle, dragOffset, vehicles, checkWin, currentLevel, completedLevels]);

  useEffect(() => {
    if (draggedVehicle) {
      window.addEventListener('mousemove', handleDragMove);
      window.addEventListener('mouseup', handleDragEnd);
      window.addEventListener('touchmove', handleDragMove);
      window.addEventListener('touchend', handleDragEnd);

      return () => {
        window.removeEventListener('mousemove', handleDragMove);
        window.removeEventListener('mouseup', handleDragEnd);
        window.removeEventListener('touchmove', handleDragMove);
        window.removeEventListener('touchend', handleDragEnd);
      };
    }
  }, [draggedVehicle, handleDragMove, handleDragEnd]);

  const getVehicleStyle = (vehicle: Vehicle) => {
    const isDragging = draggedVehicle === vehicle.id;
    let x = vehicle.x * CELL_SIZE;
    let y = vehicle.y * CELL_SIZE;

    if (vehicle.type === 'hero' && gameState === 'exiting') {
      return {
        left: heroExitX,
        top: y,
        width: vehicle.width * CELL_SIZE - 4,
        height: vehicle.height * CELL_SIZE - 4,
        transition: 'left 0.9s ease-in',
        zIndex: 100,
      };
    }

    if (isDragging) {
      if (vehicle.orientation === 'horizontal') {
        x += dragOffset.x;
      } else {
        y += dragOffset.y;
      }
    }

    return {
      left: x,
      top: y,
      width: vehicle.width * CELL_SIZE - 4,
      height: vehicle.height * CELL_SIZE - 4,
    };
  };

  const getVehicleColor = (vehicle: Vehicle) => {
    switch (vehicle.type) {
      case 'hero':
        return 'bg-gradient-to-br from-red-400 via-red-500 to-red-700 border-red-900 shadow-lg shadow-red-500/40';
      case 'taxi':
        return 'bg-gradient-to-br from-yellow-100 via-white to-gray-100 border-gray-300 shadow-md';
      case 'bus':
        return 'bg-gradient-to-br from-yellow-400 via-yellow-500 to-yellow-600 border-yellow-700 shadow-md shadow-yellow-500/30';
      case 'obstacle':
        return 'bg-gradient-to-br from-gray-600 to-gray-800 border-gray-900';
      default:
        return 'bg-gray-500';
    }
  };

  const renderMenu = () => (
    <div className="min-h-screen bg-gradient-to-b from-gray-800 to-gray-900 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-white" data-testid="button-back-home">
              <ArrowLeft className="w-6 h-6" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-white font-display">Rank Rage</h1>
            <p className="text-gray-400">Escape the taxi rank!</p>
          </div>
        </div>

        <Card className="bg-gray-700/50 border-gray-600 mb-6">
          <CardContent className="p-4">
            <h3 className="font-bold text-white mb-2">How to Play</h3>
            <ul className="text-gray-300 text-sm space-y-1">
              <li>• Drag vehicles to slide them</li>
              <li>• Move the <span className="text-red-400 font-bold">red car</span> to the exit</li>
              <li>• Vehicles only move in their direction</li>
              <li>• Complete levels to unlock more!</li>
            </ul>
          </CardContent>
        </Card>

        <div className="space-y-3">
          {rankRageLevels.map((level) => {
            const unlocked = isLevelUnlocked(level.id);
            const completed = completedLevels.includes(level.id);
            
            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: level.id * 0.1 }}
              >
                <Card 
                  className={`cursor-pointer transition-all ${
                    unlocked 
                      ? 'bg-gray-700/80 border-gray-600 hover:border-yellow-500' 
                      : 'bg-gray-800/50 border-gray-700 opacity-60'
                  }`}
                  onClick={() => unlocked && startLevel(level)}
                  data-testid={`level-${level.id}`}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      completed 
                        ? 'bg-gradient-to-br from-yellow-400 to-yellow-600' 
                        : unlocked 
                          ? 'bg-gradient-to-br from-gray-500 to-gray-700'
                          : 'bg-gray-700'
                    }`}>
                      {completed ? (
                        <Trophy className="w-6 h-6 text-white" />
                      ) : unlocked ? (
                        <Car className="w-6 h-6 text-white" />
                      ) : (
                        <Lock className="w-5 h-5 text-gray-500" />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-white">{level.name}</h3>
                      <p className="text-gray-400 text-sm">{level.subtitle}</p>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                      level.difficulty === 'kids' ? 'bg-cyan-500/20 text-cyan-400'
                      : level.difficulty === 'easy' ? 'bg-green-500/20 text-green-400'
                      : level.difficulty === 'medium' ? 'bg-yellow-500/20 text-yellow-400'
                      : level.difficulty === 'hard' ? 'bg-orange-500/20 text-orange-400'
                      : level.difficulty === 'expert' ? 'bg-red-500/20 text-red-400'
                      : 'bg-purple-500/20 text-purple-400'
                    }`}>
                      {level.difficulty}
                    </span>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const renderGame = () => (
    <div 
      className="min-h-screen p-4 flex flex-col items-center overflow-hidden"
      style={{
        backgroundImage: 'url(/images/rankrage-bg.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="w-full max-w-lg">
        <div className="flex items-center justify-between mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white bg-black/30 hover:bg-black/50"
            onClick={() => setGameState("menu")}
            data-testid="button-back-menu"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div className="text-center bg-black/50 px-4 py-2 rounded-lg">
            <h2 className="text-xl font-bold text-white">{currentLevel?.name}</h2>
            <p className="text-gray-300 text-sm">Moves: {moves}{currentLevel?.par ? ` / Par: ${currentLevel.par}` : ''}</p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white bg-black/30 hover:bg-black/50"
            onClick={resetLevel}
            data-testid="button-reset"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
        </div>

        <div 
          className="relative mx-auto rounded-lg overflow-hidden shadow-2xl"
          style={{ 
            marginTop: '12vh',
            width: GRID_SIZE * CELL_SIZE + 20,
            height: GRID_SIZE * CELL_SIZE,
            background: 'rgba(55, 65, 81, 0.85)',
          }}
        >
          {/* Grid lines */}
          <div 
            className="absolute inset-0"
            style={{
              backgroundImage: `
                linear-gradient(to right, rgba(255,255,255,0.15) 1px, transparent 1px),
                linear-gradient(to bottom, rgba(255,255,255,0.15) 1px, transparent 1px)
              `,
              backgroundSize: `${CELL_SIZE}px ${CELL_SIZE}px`,
            }}
          />

          {/* Parking lines */}
          <div className="absolute inset-0">
            {Array.from({ length: GRID_SIZE + 1 }).map((_, i) => (
              <div
                key={`line-${i}`}
                className="absolute bg-yellow-400/30"
                style={{
                  left: i * CELL_SIZE - 1,
                  top: 0,
                  width: 2,
                  height: GRID_SIZE * CELL_SIZE,
                }}
              />
            ))}
          </div>

          {/* Exit gate */}
          <div 
            className="absolute bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center"
            style={{
              right: 0,
              top: (currentLevel?.exitRow || 2) * CELL_SIZE,
              width: 20,
              height: CELL_SIZE,
              borderTopLeftRadius: 4,
              borderBottomLeftRadius: 4,
            }}
          >
            <span className="text-white text-xs font-bold rotate-90">EXIT</span>
          </div>

          {/* Vehicles */}
          {vehicles.map((vehicle) => (
            <motion.div
              key={vehicle.id}
              className={`absolute rounded-lg border-2 flex items-center justify-center cursor-grab active:cursor-grabbing select-none ${getVehicleColor(vehicle)} ${
                draggedVehicle === vehicle.id ? 'z-20 scale-105' : 'z-10'
              }`}
              style={getVehicleStyle(vehicle)}
              onMouseDown={(e) => gameState === 'playing' && handleDragStart(e, vehicle.id)}
              onTouchStart={(e) => gameState === 'playing' && handleDragStart(e, vehicle.id)}
              data-testid={`vehicle-${vehicle.id}`}
              animate={draggedVehicle === vehicle.id ? {} : { 
                x: 0, 
                y: 0,
              }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              whileHover={gameState === 'playing' ? { scale: 1.02 } : {}}
            >
              {vehicle.type === 'hero' && (
                <div className="flex items-center gap-1">
                  <Car className="w-7 h-7 text-white drop-shadow-lg" />
                </div>
              )}
              {vehicle.type === 'taxi' && (
                <div className="flex flex-col items-center">
                  <span className="text-[10px] font-black text-gray-600 tracking-tight">TAXI</span>
                </div>
              )}
              {vehicle.type === 'bus' && (
                <div className="flex items-center">
                  <Bus className="w-5 h-5 text-white drop-shadow-md" />
                </div>
              )}
            </motion.div>
          ))}
        </div>

        <div className="mt-4 text-center text-gray-400 text-sm">
          Drag vehicles to clear a path for the red car
        </div>
      </div>
    </div>
  );

  const renderWon = () => (
    <div className="min-h-screen bg-gradient-to-b from-gray-800 to-gray-900 p-4 flex items-center justify-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center"
      >
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center">
          <Trophy className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-3xl font-bold text-white mb-2 font-display">
          Escape Successful!
        </h2>
        <p className="text-yellow-400 text-xl font-bold mb-2">+100 Airtime</p>
        <p className="text-gray-400 mb-6">Completed in {moves} moves</p>
        
        <div className="flex gap-3 justify-center">
          <Button
            onClick={resetLevel}
            variant="outline"
            className="gap-2"
            data-testid="button-play-again"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </Button>
          <Button
            onClick={() => setGameState("menu")}
            className="gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600"
            data-testid="button-next-level"
          >
            Level Select
          </Button>
        </div>
      </motion.div>
    </div>
  );

  return (
    <AnimatePresence mode="wait">
      {gameState === "menu" && renderMenu()}
      {(gameState === "playing" || gameState === "exiting") && renderGame()}
      {gameState === "won" && renderWon()}
    </AnimatePresence>
  );
}
