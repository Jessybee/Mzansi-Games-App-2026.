import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, RotateCcw, Trophy, HelpCircle, ChevronDown, ChevronUp } from "lucide-react";
import confetti from "canvas-confetti";

interface Node {
  id: number;
  x: number;
  y: number;
  label?: string;
}

interface Edge {
  from: number;
  to: number;
  type: 0 | 1; // 0 = Green (Kick), 1 = Gold (Pass)
}

interface PuzzleData {
  nodes: Node[];
  edges: Edge[];
  startNodeId: number;
  endNodeId: number;
}

interface SpringbokStrategyGameProps {
  onBack: () => void;
  onComplete: (moves: number) => void;
}

// Harder puzzle with 24 nodes and diagonal connections
// Solution: 0→1(K)→7(P)→8(K)→14(P)→15(K)→21(P)→22(K)→23(P)
const puzzleData: PuzzleData = {
  nodes: [
    // Row 1 (bottom) - y=550
    { id: 0, x: 60, y: 550, label: "KICK OFF" },
    { id: 1, x: 140, y: 550 },
    { id: 2, x: 220, y: 550 },
    { id: 3, x: 300, y: 550 },
    { id: 4, x: 380, y: 550 },
    { id: 5, x: 460, y: 550 },
    // Row 2 - y=440
    { id: 6, x: 60, y: 440 },
    { id: 7, x: 140, y: 440 },
    { id: 8, x: 220, y: 440 },
    { id: 9, x: 300, y: 440 },
    { id: 10, x: 380, y: 440 },
    { id: 11, x: 460, y: 440 },
    // Row 3 - y=330
    { id: 12, x: 60, y: 330 },
    { id: 13, x: 140, y: 330 },
    { id: 14, x: 220, y: 330 },
    { id: 15, x: 300, y: 330 },
    { id: 16, x: 380, y: 330 },
    { id: 17, x: 460, y: 330 },
    // Row 4 - y=220
    { id: 18, x: 100, y: 220 },
    { id: 19, x: 180, y: 220 },
    { id: 20, x: 260, y: 220 },
    { id: 21, x: 340, y: 220 },
    { id: 22, x: 420, y: 220 },
    // Row 5 (top) - y=110
    { id: 23, x: 260, y: 110, label: "TRY LINE" },
  ],
  edges: [
    // Row 1 horizontal connections
    { from: 0, to: 1, type: 0 },  // K - SOLUTION PATH
    { from: 1, to: 2, type: 0 },  // K - dead end (can't use after 0→1)
    { from: 2, to: 3, type: 1 },  // P
    { from: 3, to: 4, type: 0 },  // K
    { from: 4, to: 5, type: 1 },  // P
    
    // Row 1 to Row 2 vertical
    { from: 0, to: 6, type: 1 },  // P - trap (leads to dead end)
    { from: 1, to: 7, type: 1 },  // P - SOLUTION PATH
    { from: 2, to: 8, type: 0 },  // K
    { from: 3, to: 9, type: 1 },  // P
    { from: 4, to: 10, type: 0 }, // K
    { from: 5, to: 11, type: 0 }, // K
    
    // Row 1 to Row 2 diagonals
    { from: 0, to: 7, type: 0 },  // K - trap
    { from: 2, to: 9, type: 1 },  // P diagonal
    { from: 4, to: 11, type: 1 }, // P diagonal
    
    // Row 2 horizontal connections
    { from: 6, to: 7, type: 0 },  // K
    { from: 7, to: 8, type: 0 },  // K - SOLUTION PATH
    { from: 8, to: 9, type: 1 },  // P
    { from: 9, to: 10, type: 0 }, // K
    { from: 10, to: 11, type: 1 },// P
    
    // Row 2 to Row 3 vertical
    { from: 6, to: 12, type: 1 }, // P
    { from: 7, to: 13, type: 0 }, // K - trap
    { from: 8, to: 14, type: 1 }, // P - SOLUTION PATH
    { from: 9, to: 15, type: 0 }, // K
    { from: 10, to: 16, type: 1 },// P
    { from: 11, to: 17, type: 0 },// K
    
    // Row 2 to Row 3 diagonals
    { from: 7, to: 14, type: 1 }, // P - trap (same as solution edge type)
    { from: 9, to: 16, type: 1 }, // P diagonal
    { from: 10, to: 17, type: 0 },// K diagonal
    
    // Row 3 horizontal connections
    { from: 12, to: 13, type: 0 },// K
    { from: 13, to: 14, type: 1 },// P
    { from: 14, to: 15, type: 0 },// K - SOLUTION PATH
    { from: 15, to: 16, type: 1 },// P
    { from: 16, to: 17, type: 0 },// K
    
    // Row 3 to Row 4 vertical
    { from: 12, to: 18, type: 0 },// K
    { from: 13, to: 19, type: 1 },// P
    { from: 14, to: 20, type: 0 },// K - trap
    { from: 15, to: 21, type: 1 },// P - SOLUTION PATH
    { from: 16, to: 22, type: 0 },// K
    
    // Row 3 to Row 4 diagonals
    { from: 12, to: 19, type: 1 },// P diagonal
    { from: 14, to: 21, type: 1 },// P diagonal - trap
    { from: 16, to: 21, type: 1 },// P diagonal
    
    // Row 4 horizontal connections
    { from: 18, to: 19, type: 1 },// P
    { from: 19, to: 20, type: 0 },// K
    { from: 20, to: 21, type: 1 },// P
    { from: 21, to: 22, type: 0 },// K - SOLUTION PATH
    
    // Row 4 to Row 5 (goal)
    { from: 19, to: 23, type: 0 },// K - trap (need P to finish)
    { from: 20, to: 23, type: 1 },// P - trap
    { from: 21, to: 23, type: 0 },// K - trap (came from P, need K but wrong position)
    { from: 22, to: 23, type: 1 },// P - SOLUTION PATH (came from K)
  ],
  startNodeId: 0,
  endNodeId: 23
};

const CANVAS_WIDTH = 520;
const CANVAS_HEIGHT = 650;
const NODE_RADIUS = 20;
const KICK_COLOR = "#007A33"; // Springbok Green
const PASS_COLOR = "#FFB81C"; // Springbok Gold
const FIELD_COLOR = "#0a3d0a";
const NODE_FILL = "#0d4d0d";
const NODE_BORDER = "#FFB81C";
const CURRENT_NODE_FILL = "#FFB81C";

export default function SpringbokStrategyGame({ onBack, onComplete }: SpringbokStrategyGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentNodeId, setCurrentNodeId] = useState(puzzleData.startNodeId);
  const [lastMoveType, setLastMoveType] = useState<0 | 1 | null>(null);
  const [moves, setMoves] = useState(0);
  const [message, setMessage] = useState("Tap a connected player to move the ball!");
  const [hasWon, setHasWon] = useState(false);
  const [path, setPath] = useState<number[]>([puzzleData.startNodeId]);
  const [showInstructions, setShowInstructions] = useState(true);

  const getConnectedEdge = useCallback((fromId: number, toId: number): Edge | null => {
    return puzzleData.edges.find(
      e => (e.from === fromId && e.to === toId) || (e.from === toId && e.to === fromId)
    ) || null;
  }, []);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear and draw background
    ctx.fillStyle = FIELD_COLOR;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw field lines (decorative)
    ctx.strokeStyle = "rgba(255,255,255,0.1)";
    ctx.lineWidth = 2;
    for (let y = 100; y < CANVAS_HEIGHT; y += 100) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_WIDTH, y);
      ctx.stroke();
    }

    // Draw edges
    puzzleData.edges.forEach(edge => {
      const fromNode = puzzleData.nodes.find(n => n.id === edge.from);
      const toNode = puzzleData.nodes.find(n => n.id === edge.to);
      if (!fromNode || !toNode) return;

      ctx.strokeStyle = edge.type === 0 ? KICK_COLOR : PASS_COLOR;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fromNode.x, fromNode.y);
      ctx.lineTo(toNode.x, toNode.y);
      ctx.stroke();

      // Draw edge labels (K or P) at midpoint
      const midX = (fromNode.x + toNode.x) / 2;
      const midY = (fromNode.y + toNode.y) / 2;
      ctx.fillStyle = edge.type === 0 ? KICK_COLOR : PASS_COLOR;
      ctx.font = "bold 14px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      
      // Draw background circle for label
      ctx.beginPath();
      ctx.arc(midX, midY, 12, 0, Math.PI * 2);
      ctx.fillStyle = FIELD_COLOR;
      ctx.fill();
      ctx.strokeStyle = edge.type === 0 ? KICK_COLOR : PASS_COLOR;
      ctx.lineWidth = 2;
      ctx.stroke();
      
      ctx.fillStyle = edge.type === 0 ? KICK_COLOR : PASS_COLOR;
      ctx.fillText(edge.type === 0 ? "K" : "P", midX, midY);
    });

    // Draw nodes
    puzzleData.nodes.forEach(node => {
      const isCurrent = node.id === currentNodeId;
      const isStart = node.id === puzzleData.startNodeId;
      const isEnd = node.id === puzzleData.endNodeId;

      // Node circle
      ctx.beginPath();
      ctx.arc(node.x, node.y, NODE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = isCurrent ? CURRENT_NODE_FILL : NODE_FILL;
      ctx.fill();
      ctx.strokeStyle = NODE_BORDER;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Draw rugby ball icon in current node
      if (isCurrent) {
        ctx.fillStyle = "#8B4513";
        ctx.beginPath();
        ctx.ellipse(node.x, node.y, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(node.x, node.y - 6);
        ctx.lineTo(node.x, node.y + 6);
        ctx.stroke();
      }

      // Labels for start/end
      if (node.label) {
        ctx.fillStyle = "#fff";
        ctx.font = "bold 12px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const labelY = isEnd ? node.y - NODE_RADIUS - 15 : node.y + NODE_RADIUS + 15;
        ctx.fillText(node.label, node.x, labelY);
      }

      // Goal posts at end
      if (isEnd && hasWon) {
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(node.x - 20, node.y - 40);
        ctx.lineTo(node.x - 20, node.y - 60);
        ctx.moveTo(node.x + 20, node.y - 40);
        ctx.lineTo(node.x + 20, node.y - 60);
        ctx.moveTo(node.x - 20, node.y - 50);
        ctx.lineTo(node.x + 20, node.y - 50);
        ctx.stroke();
      }
    });
  }, [currentNodeId, hasWon]);

  useEffect(() => {
    draw();
  }, [draw]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (hasWon) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    // Find clicked node
    const clickedNode = puzzleData.nodes.find(node => {
      const dx = node.x - x;
      const dy = node.y - y;
      return Math.sqrt(dx * dx + dy * dy) <= NODE_RADIUS + 10;
    });

    if (!clickedNode) return;
    if (clickedNode.id === currentNodeId) return;

    // Check if connected
    const edge = getConnectedEdge(currentNodeId, clickedNode.id);
    if (!edge) {
      setMessage("That player is too far away!");
      return;
    }

    // Check alternating constraint
    if (lastMoveType !== null && edge.type === lastMoveType) {
      const tacticName = edge.type === 0 ? "Kick" : "Pass";
      setMessage(`Ag no man! You just used a ${tacticName}. Switch it up!`);
      return;
    }

    // Valid move!
    setCurrentNodeId(clickedNode.id);
    setLastMoveType(edge.type);
    setMoves(m => m + 1);
    setPath(p => [...p, clickedNode.id]);

    if (clickedNode.id === puzzleData.endNodeId) {
      setHasWon(true);
      setMessage("LEKKER! That's a Try! You win!");
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#007A33', '#FFB81C', '#fff']
      });
      onComplete(moves + 1);
    } else {
      const moveType = edge.type === 0 ? "Kick" : "Pass";
      setMessage(`Nice ${moveType}! Next move must be a ${edge.type === 0 ? "Pass (Gold)" : "Kick (Green)"}.`);
    }
  };

  const resetGame = () => {
    setCurrentNodeId(puzzleData.startNodeId);
    setLastMoveType(null);
    setMoves(0);
    setMessage("Tap a connected player to move the ball!");
    setHasWon(false);
    setPath([puzzleData.startNodeId]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 to-green-950 p-4">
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
            <h1 className="text-2xl font-bold text-white font-display">Springbok Strategy</h1>
            <p className="text-green-300 text-sm">Alternate Kicks & Passes to score!</p>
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
          className="bg-green-800/50 border-green-700 mb-4 cursor-pointer"
          onClick={() => setShowInstructions(!showInstructions)}
          data-testid="instructions-toggle"
        >
          <CardContent className="p-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-200 font-medium">How to Play</span>
              </div>
              {showInstructions ? (
                <ChevronUp className="w-5 h-5 text-green-300" />
              ) : (
                <ChevronDown className="w-5 h-5 text-green-300" />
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
                  <div className="mt-3 pt-3 border-t border-green-700 space-y-3 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-yellow-400 font-bold">Goal:</span>
                      <span className="text-green-200">Move the rugby ball from <span className="text-yellow-300 font-medium">KICK OFF</span> at the bottom to <span className="text-yellow-300 font-medium">TRY LINE</span> at the top.</span>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <span className="text-yellow-400 font-bold">The Catch:</span>
                      <span className="text-green-200">You must <span className="text-white font-medium">alternate</span> between Kicks and Passes. You cannot use the same move twice in a row!</span>
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-yellow-400 font-bold">Move Types:</p>
                      <div className="flex items-center gap-2 ml-2">
                        <div className="w-8 h-1 rounded" style={{ backgroundColor: KICK_COLOR }}></div>
                        <span className="text-green-300 font-medium">Green lines = Kicks (K)</span>
                      </div>
                      <div className="flex items-center gap-2 ml-2">
                        <div className="w-8 h-1 rounded" style={{ backgroundColor: PASS_COLOR }}></div>
                        <span className="text-yellow-300 font-medium">Gold lines = Passes (P)</span>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <span className="text-yellow-400 font-bold">How:</span>
                      <span className="text-green-200">Tap any player (circle) connected to the ball. Your first move can be either type.</span>
                    </div>
                    
                    <div className="bg-green-900/50 rounded p-2 text-center">
                      <span className="text-yellow-200">Example: Kick → Pass → Kick → Pass...</span>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        <Card className="bg-green-800/50 border-green-700 mb-4">
          <CardContent className="p-3">
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: KICK_COLOR }}></div>
                <span className="text-green-200">Kick</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded" style={{ backgroundColor: PASS_COLOR }}></div>
                <span className="text-yellow-200">Pass</span>
              </div>
              <div className="flex-1 text-right text-white font-mono">
                Moves: {moves}
              </div>
            </div>
          </CardContent>
        </Card>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative"
        >
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            className="w-full rounded-lg shadow-xl cursor-pointer border-4 border-green-700"
            onClick={handleCanvasClick}
            style={{ maxWidth: CANVAS_WIDTH }}
            data-testid="game-canvas"
          />
        </motion.div>

        <Card className={`mt-4 ${hasWon ? 'bg-yellow-500/20 border-yellow-500' : 'bg-green-800/50 border-green-700'}`}>
          <CardContent className="p-4 text-center">
            <p className={`font-medium ${hasWon ? 'text-yellow-300 text-lg' : 'text-green-200'}`}>
              {message}
            </p>
            {lastMoveType !== null && !hasWon && (
              <p className="text-sm text-green-400 mt-2">
                Last move: <span className={lastMoveType === 0 ? 'text-green-400' : 'text-yellow-400'}>
                  {lastMoveType === 0 ? 'Kick' : 'Pass'}
                </span> → Next must be: <span className={lastMoveType === 0 ? 'text-yellow-400' : 'text-green-400'}>
                  {lastMoveType === 0 ? 'Pass' : 'Kick'}
                </span>
              </p>
            )}
          </CardContent>
        </Card>

        {hasWon && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Trophy className="w-8 h-8 text-yellow-400" />
              <span className="text-2xl font-bold text-white">TRY!</span>
              <Trophy className="w-8 h-8 text-yellow-400" />
            </div>
            <p className="text-green-300 mb-4">Completed in {moves} moves</p>
            <div className="flex gap-3 justify-center">
              <Button
                onClick={resetGame}
                variant="outline"
                className="gap-2 border-green-500 text-green-300 hover:bg-green-800"
                data-testid="button-play-again"
              >
                <RotateCcw className="w-4 h-4" />
                Play Again
              </Button>
              <Button
                onClick={onBack}
                className="gap-2 bg-gradient-to-r from-yellow-500 to-yellow-600"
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
