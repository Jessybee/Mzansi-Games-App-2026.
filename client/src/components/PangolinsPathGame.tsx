import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, Trophy, HelpCircle, ChevronDown, ChevronUp, ArrowUp, RotateCw } from "lucide-react";
import confetti from "canvas-confetti";

interface Position {
  r: number;
  c: number;
}

interface Direction {
  dr: number;
  dc: number;
}

interface LevelData {
  grid: number[][];
  start: Position;
  startDir: Direction;
  exit: Position;
}

interface PangolinsPathGameProps {
  onBack: () => void;
  onComplete: (moves: number) => void;
}

const levelData: LevelData = {
  grid: [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Row 0
    [1, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], // Row 1
    [1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Row 2
    [1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1], // Row 3
    [1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1], // Row 4
    [1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1], // Row 5
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1], // Row 6
    [0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1], // Row 7
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1], // Row 8
    [0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // Row 9
    [0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Row 10
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0], // Row 11
    [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0]  // Row 12
  ],
  start: { r: 12, c: 12 },
  startDir: { dr: -1, dc: 0 },
  exit: { r: 12, c: 2 }
};

const EXPECTED_ROW_SUMS = [15, 5, 14, 5, 12, 6, 13, 4, 12, 4, 13, 2, 2];
const EXPECTED_COL_SUMS = [7, 2, 13, 5, 8, 6, 6, 8, 7, 7, 7, 5, 12, 3, 11];

function verifyGridIntegrity(): boolean {
  console.log("Verifying 15x13 Grid Integrity...");
  let isValid = true;

  if (levelData.grid.length !== 13) {
    console.error(`CRITICAL ERROR: Grid has ${levelData.grid.length} rows, expected 13.`);
    isValid = false;
  }

  levelData.grid.forEach((row, rIndex) => {
    const sum = row.reduce((a, b) => a + b, 0);
    if (sum !== EXPECTED_ROW_SUMS[rIndex]) {
      console.error(`Row ${rIndex} Fail: Got ${sum}, Expected ${EXPECTED_ROW_SUMS[rIndex]}`);
      isValid = false;
    }
  });

  for (let c = 0; c < 15; c++) {
    let colSum = 0;
    for (let r = 0; r < 13; r++) colSum += levelData.grid[r][c];
    
    if (colSum !== EXPECTED_COL_SUMS[c]) {
      console.error(`Col ${c} Fail: Got ${colSum}, Expected ${EXPECTED_COL_SUMS[c]}`);
      isValid = false;
    }
  }

  if (isValid) {
    console.log("GRID VERIFIED: Perfect Match.");
  } else {
    console.error("Grid Data Mismatch! Check Console.");
  }
  
  return isValid;
}

const gridIsValid = verifyGridIntegrity();

const TILE_SIZE = 28;
const COLORS = {
  path: "#E6D690",
  water: "#4A90B8",
  waterDark: "#3A7098",
  player: "#8B4513",
  exit: "#CD5C00",
  playerOutline: "#5D2E0C",
  gridLine: "#C9B870",
};

const getDirectionName = (dir: Direction): string => {
  if (dir.dr === -1) return "North";
  if (dir.dr === 1) return "South";
  if (dir.dc === 1) return "East";
  if (dir.dc === -1) return "West";
  return "";
};

const getDirectionArrow = (dir: Direction): string => {
  if (dir.dr === -1) return "↑";
  if (dir.dr === 1) return "↓";
  if (dir.dc === 1) return "→";
  if (dir.dc === -1) return "←";
  return "";
};

export default function PangolinsPathGame({ onBack, onComplete }: PangolinsPathGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [position, setPosition] = useState<Position>({ ...levelData.start });
  const [direction, setDirection] = useState<Direction>({ ...levelData.startDir });
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState("Help Pango reach the termites!");
  const [hasWon, setHasWon] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [hasTurnedRight, setHasTurnedRight] = useState(false);

  if (!gridIsValid) {
    return (
      <div className="min-h-screen bg-red-900 p-4 flex items-center justify-center">
        <Card className="p-6 max-w-md bg-white">
          <CardContent className="text-center">
            <h2 className="text-2xl font-bold text-red-600 mb-4">Grid Integrity Error</h2>
            <p className="text-gray-700 mb-4">
              The Pango's Path grid failed integrity verification. 
              Check the browser console for details.
            </p>
            <Button onClick={onBack}>Go Back</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canvasWidth = levelData.grid[0].length * TILE_SIZE;
  const canvasHeight = levelData.grid.length * TILE_SIZE;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    for (let r = 0; r < levelData.grid.length; r++) {
      for (let c = 0; c < levelData.grid[r].length; c++) {
        const x = c * TILE_SIZE;
        const y = r * TILE_SIZE;
        
        if (levelData.grid[r][c] === 1) {
          ctx.fillStyle = COLORS.path;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = COLORS.water;
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          
          ctx.fillStyle = COLORS.waterDark;
          ctx.beginPath();
          ctx.arc(x + TILE_SIZE * 0.3, y + TILE_SIZE * 0.4, 3, 0, Math.PI * 2);
          ctx.arc(x + TILE_SIZE * 0.7, y + TILE_SIZE * 0.6, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let r = 0; r <= levelData.grid.length; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * TILE_SIZE);
      ctx.lineTo(canvasWidth, r * TILE_SIZE);
      ctx.stroke();
    }
    for (let c = 0; c <= levelData.grid[0].length; c++) {
      ctx.beginPath();
      ctx.moveTo(c * TILE_SIZE, 0);
      ctx.lineTo(c * TILE_SIZE, canvasHeight);
      ctx.stroke();
    }

    const exitX = levelData.exit.c * TILE_SIZE;
    const exitY = levelData.exit.r * TILE_SIZE;
    ctx.fillStyle = COLORS.exit;
    ctx.beginPath();
    ctx.moveTo(exitX + TILE_SIZE / 2, exitY + 5);
    ctx.lineTo(exitX + TILE_SIZE - 5, exitY + TILE_SIZE - 5);
    ctx.lineTo(exitX + 5, exitY + TILE_SIZE - 5);
    ctx.closePath();
    ctx.fill();
    
    ctx.fillStyle = "#a04800";
    ctx.beginPath();
    ctx.arc(exitX + TILE_SIZE / 2, exitY + TILE_SIZE / 2 + 5, 3, 0, Math.PI * 2);
    ctx.fill();

    const px = position.c * TILE_SIZE + TILE_SIZE / 2;
    const py = position.r * TILE_SIZE + TILE_SIZE / 2;
    const radius = TILE_SIZE / 2 - 4;

    ctx.save();
    ctx.translate(px, py);
    
    let angle = 0;
    if (direction.dr === -1) angle = 0;
    else if (direction.dc === 1) angle = Math.PI / 2;
    else if (direction.dr === 1) angle = Math.PI;
    else if (direction.dc === -1) angle = -Math.PI / 2;
    
    ctx.rotate(angle);

    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.ellipse(0, 2, radius * 0.7, radius * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = COLORS.playerOutline;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = COLORS.player;
    ctx.beginPath();
    ctx.ellipse(0, -radius * 0.5, radius * 0.4, radius * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#654321";
    ctx.beginPath();
    ctx.arc(-3, -radius * 0.6, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(3, -radius * 0.6, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#654321";
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i++) {
      const scaleY = 0.15;
      ctx.beginPath();
      ctx.arc(0, i * 6 + 8, radius * 0.6, 0, Math.PI, false);
      ctx.stroke();
    }

    ctx.restore();

  }, [position, direction, canvasWidth, canvasHeight]);

  useEffect(() => {
    draw();
  }, [draw]);

  const turnRight = () => {
    if (hasWon) return;
    if (hasTurnedRight) {
      setMessage("Already turned! Move forward first.");
      return;
    }
    
    const newDir: Direction = {
      dr: direction.dc,
      dc: -direction.dr
    };
    
    setDirection(newDir);
    setMoves(m => m + 1);
    setHasTurnedRight(true);
    setMessage(`Turned right! Now facing ${getDirectionName(newDir)}`);
  };

  const moveForward = () => {
    if (hasWon) return;
    
    const newR = position.r + direction.dr;
    const newC = position.c + direction.dc;

    if (newR < 0 || newR >= levelData.grid.length || 
        newC < 0 || newC >= levelData.grid[0].length) {
      setMessage("Path blocked by the border!");
      return;
    }

    if (levelData.grid[newR][newC] === 0) {
      setMessage("Eina! Can't walk on water!");
      return;
    }

    const newPos = { r: newR, c: newC };
    setPosition(newPos);
    setMoves(m => m + 1);
    setHasTurnedRight(false);

    if (newR === levelData.exit.r && newC === levelData.exit.c) {
      setHasWon(true);
      setMessage("Lekker! Pango found the termites!");
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#8B4513', '#CD5C00', '#E6D690']
      });
      onComplete(moves + 1);
    } else {
      setMessage("Trundling forward...");
    }
  };

  const resetGame = () => {
    setPosition({ ...levelData.start });
    setDirection({ ...levelData.startDir });
    setMoves(0);
    setMessage("Help Pango reach the termites!");
    setHasWon(false);
    setHasTurnedRight(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-800 to-amber-950 p-4">
      <div className="max-w-lg mx-auto">
        <div className="flex items-center gap-4 mb-4">
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white hover:bg-white/20" 
            onClick={onBack}
            data-testid="button-back"
          >
            <ArrowLeft className="w-6 h-6" />
          </Button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-white font-display">Pango's Path</h1>
            <p className="text-amber-300 text-sm">The Right-Turn Rescue!</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={resetGame}
            data-testid="button-reset"
          >
            <RotateCcw className="w-5 h-5" />
          </Button>
        </div>

        <Card 
          className="bg-amber-900/50 border-amber-700 mb-4 cursor-pointer"
          onClick={() => setShowInstructions(!showInstructions)}
          data-testid="instructions-toggle"
        >
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-amber-400" />
                <span className="text-amber-200 font-medium">How to Play</span>
              </div>
              {showInstructions ? (
                <ChevronUp className="w-5 h-5 text-amber-300" />
              ) : (
                <ChevronDown className="w-5 h-5 text-amber-300" />
              )}
            </div>
            
            <AnimatePresence>
              {showInstructions && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="mt-3 pt-3 border-t border-amber-700 space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold">Goal:</span>
                      <span className="text-amber-200">Guide Pango the Pangolin from the <span className="text-amber-100 font-medium">bottom-right</span> to the <span className="text-orange-400 font-medium">Termite Mound</span> (orange triangle, bottom-left).</span>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold">The Catch:</span>
                      <span className="text-amber-200">Pango is stiff-jointed! He can only:</span>
                    </div>
                    
                    <div className="space-y-2 ml-2">
                      <div className="flex items-center gap-2">
                        <ArrowUp className="w-4 h-4 text-green-400" />
                        <span className="text-green-300">Move Forward (1 tile)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <RotateCw className="w-4 h-4 text-blue-400" />
                        <span className="text-blue-300">Turn Right (90°)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-red-400 text-lg">✗</span>
                        <span className="text-red-300">No left turns! No reversing!</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <span className="text-amber-400 font-bold">Tiles:</span>
                      <div className="flex gap-3">
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.path }}></div>
                          <span className="text-amber-200">Path</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="w-4 h-4 rounded" style={{ backgroundColor: COLORS.water }}></div>
                          <span className="text-amber-200">Water</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-amber-950/50 rounded p-2 text-center">
                      <span className="text-amber-300">Only ONE right turn per move - plan your path carefully!</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        <Card className="bg-amber-900/50 border-amber-700 mb-4">
          <CardContent className="p-3">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span className="text-amber-200">Facing:</span>
                <span className="text-white font-mono text-lg">{getDirectionArrow(direction)} {getDirectionName(direction)}</span>
              </div>
              <div className="text-white font-mono">
                Moves: {moves}
              </div>
            </div>
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative flex justify-center"
        >
          <canvas
            ref={canvasRef}
            width={canvasWidth}
            height={canvasHeight}
            className="rounded-lg shadow-xl border-4 border-amber-700"
            style={{ maxWidth: "100%" }}
            data-testid="game-canvas"
          />
        </motion.div>

        <div className="flex gap-3 mt-4">
          <Button
            onClick={moveForward}
            disabled={hasWon}
            className="flex-1 gap-2 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-500 hover:to-green-600 text-white py-6 text-lg"
            data-testid="button-forward"
          >
            <ArrowUp className="w-5 h-5" />
            Trundle Forward
          </Button>
          <Button
            onClick={turnRight}
            disabled={hasWon}
            className="flex-1 gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-500 hover:to-blue-600 text-white py-6 text-lg"
            data-testid="button-turn-right"
          >
            <RotateCw className="w-5 h-5" />
            Turn Right
          </Button>
        </div>

        <Card className={`mt-4 ${hasWon ? 'bg-orange-500/20 border-orange-500' : 'bg-amber-900/50 border-amber-700'}`}>
          <CardContent className="p-4 text-center">
            <p className={`font-medium ${hasWon ? 'text-orange-300 text-lg' : 'text-amber-200'}`}>
              {message}
            </p>
          </CardContent>
        </Card>

        {hasWon && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Trophy className="w-8 h-8 text-orange-400" />
              <span className="text-2xl font-bold text-white">Termites Found!</span>
              <Trophy className="w-8 h-8 text-orange-400" />
            </div>
            <p className="text-amber-300 mb-4">Completed in {moves} moves</p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={resetGame}
                variant="outline"
                className="gap-2 border-amber-500 text-amber-300 hover:bg-amber-800"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </Button>
              <Button
                onClick={onBack}
                className="gap-2 bg-gradient-to-r from-orange-500 to-orange-600"
                data-testid="button-back-to-menu"
              >
                Back to Puzzles
              </Button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
