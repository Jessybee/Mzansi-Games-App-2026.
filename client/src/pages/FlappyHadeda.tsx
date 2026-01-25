import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";

interface Bird {
  x: number;
  y: number;
  velocity: number;
  width: number;
  height: number;
}

interface Wall {
  x: number;
  gapY: number;
  gapHeight: number;
  width: number;
  scored: boolean;
}

export default function FlappyHadeda() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  
  const birdRef = useRef<Bird>({ x: 80, y: 320, velocity: 0, width: 50, height: 35 });
  const wallsRef = useRef<Wall[]>([]);
  const animationRef = useRef<number>(0);
  const hadedaImgRef = useRef<HTMLImageElement | null>(null);
  const wallImgRef = useRef<HTMLImageElement | null>(null);
  const mountainImgRef = useRef<HTMLImageElement | null>(null);
  const screamAudioRef = useRef<HTMLAudioElement | null>(null);
  const lastWallTimeRef = useRef(0);
  const groundOffsetRef = useRef(0);

  const GRAVITY = 0.12;
  const JUMP_FORCE = -4.5;
  const WALL_SPEED = 2;
  const GAP_MIN = 180;
  const GAP_MAX = 220;
  const WALL_SPAWN_INTERVAL = 2000;
  const CANVAS_WIDTH = 480;
  const CANVAS_HEIGHT = 640;

  useEffect(() => {
    const loadAssets = async () => {
      const hadedaImg = new Image();
      const wallImg = new Image();
      const mountainImg = new Image();
      const screamAudio = new Audio("/games/flappy-hadeda/scream.mp3");
      
      hadedaImg.src = "/games/flappy-hadeda/hadeda.png";
      wallImg.src = "/games/flappy-hadeda/wall.png";
      mountainImg.src = "/games/flappy-hadeda/mountain.png";
      
      await Promise.all([
        new Promise((resolve) => {
          hadedaImg.onload = resolve;
          hadedaImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          wallImg.onload = resolve;
          wallImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          mountainImg.onload = resolve;
          mountainImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          screamAudio.oncanplaythrough = resolve;
          screamAudio.onerror = resolve;
        }),
      ]);
      
      if (hadedaImg.complete && hadedaImg.naturalWidth > 0) {
        hadedaImgRef.current = hadedaImg;
      }
      if (wallImg.complete && wallImg.naturalWidth > 0) {
        wallImgRef.current = wallImg;
      }
      if (mountainImg.complete && mountainImg.naturalWidth > 0) {
        mountainImgRef.current = mountainImg;
      }
      screamAudioRef.current = screamAudio;
      
      setLoading(false);
    };
    
    loadAssets();
  }, []);

  const resetGame = useCallback(() => {
    birdRef.current = { x: 80, y: 320, velocity: 0, width: 50, height: 35 };
    wallsRef.current = [];
    lastWallTimeRef.current = 0;
    groundOffsetRef.current = 0;
    setScore(0);
    setGameOver(false);
    setGameStarted(true);
  }, []);

  const drawScrollingGround = useCallback((ctx: CanvasRenderingContext2D) => {
    const mountainImg = mountainImgRef.current;
    if (!mountainImg) return;
    
    const mountainHeight = 80;
    const mountainWidth = 160;
    const groundY = CANVAS_HEIGHT - 20 - mountainHeight;
    
    groundOffsetRef.current = (groundOffsetRef.current + WALL_SPEED) % mountainWidth;
    
    for (let x = -groundOffsetRef.current; x < CANVAS_WIDTH + mountainWidth; x += mountainWidth) {
      ctx.drawImage(mountainImg, x, groundY, mountainWidth, mountainHeight);
    }
  }, []);

  const jump = useCallback(() => {
    if (gameOver) {
      resetGame();
      return;
    }
    if (!gameStarted) {
      setGameStarted(true);
    }
    birdRef.current.velocity = JUMP_FORCE;
  }, [gameOver, gameStarted, resetGame]);

  const spawnWall = useCallback(() => {
    const gapHeight = GAP_MIN + Math.random() * (GAP_MAX - GAP_MIN);
    const gapY = 80 + Math.random() * (CANVAS_HEIGHT - 160 - gapHeight);
    wallsRef.current.push({
      x: CANVAS_WIDTH,
      gapY,
      gapHeight,
      width: 60,
      scored: false,
    });
  }, []);

  const checkCollision = useCallback((bird: Bird, walls: Wall[]): boolean => {
    if (bird.y < 20 || bird.y + bird.height > CANVAS_HEIGHT - 20) {
      return true;
    }
    
    for (const wall of walls) {
      if (bird.x + bird.width > wall.x && bird.x < wall.x + wall.width) {
        if (bird.y < wall.gapY || bird.y + bird.height > wall.gapY + wall.gapHeight) {
          return true;
        }
      }
    }
    
    return false;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || loading) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let lastTime = 0;

    const gameLoop = (timestamp: number) => {
      if (!gameStarted) {
        ctx.fillStyle = "#87CEEB";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.fillStyle = "#646464";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
        ctx.fillRect(0, CANVAS_HEIGHT - 20, CANVAS_WIDTH, 20);
        
        const bird = birdRef.current;
        if (hadedaImgRef.current) {
          ctx.drawImage(hadedaImgRef.current, bird.x, bird.y, bird.width, bird.height);
        } else {
          ctx.fillStyle = "#5D4E37";
          ctx.fillRect(bird.x, bird.y, bird.width, bird.height);
        }
        
        ctx.fillStyle = "white";
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Tap or Press Space to Start", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2);
        
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      if (gameOver) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.fillStyle = "#FF3232";
        ctx.font = "bold 42px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("GAME OVER", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 40);
        
        ctx.fillStyle = "white";
        ctx.font = "bold 28px sans-serif";
        ctx.fillText(`Score: ${score}`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 10);
        
        ctx.fillStyle = "#C8C8C8";
        ctx.font = "18px sans-serif";
        ctx.fillText("Tap or Press Space to Restart", CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 60);
        
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }

      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;

      const bird = birdRef.current;
      bird.velocity += GRAVITY;
      bird.y += bird.velocity;

      if (lastWallTimeRef.current === 0) {
        lastWallTimeRef.current = timestamp + 1500;
      }
      
      if (timestamp - lastWallTimeRef.current > WALL_SPAWN_INTERVAL) {
        spawnWall();
        lastWallTimeRef.current = timestamp;
      }

      const walls = wallsRef.current;
      for (let i = walls.length - 1; i >= 0; i--) {
        walls[i].x -= WALL_SPEED;
        
        if (!walls[i].scored && walls[i].x + walls[i].width < bird.x) {
          walls[i].scored = true;
          setScore((s) => s + 1);
        }
        
        if (walls[i].x + walls[i].width < 0) {
          walls.splice(i, 1);
        }
      }

      if (checkCollision(bird, walls)) {
        setGameOver(true);
        if (screamAudioRef.current) {
          screamAudioRef.current.currentTime = 0;
          screamAudioRef.current.play().catch(() => {});
          setTimeout(() => {
            if (screamAudioRef.current) {
              screamAudioRef.current.pause();
              screamAudioRef.current.currentTime = 0;
            }
          }, 1000);
        }
        return;
      }

      ctx.fillStyle = "#87CEEB";
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      drawScrollingGround(ctx);

      ctx.fillStyle = "#646464";
      ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
      ctx.fillRect(0, CANVAS_HEIGHT - 20, CANVAS_WIDTH, 20);

      for (const wall of walls) {
        if (wallImgRef.current) {
          ctx.drawImage(wallImgRef.current, wall.x, 20, wall.width, wall.gapY - 20);
          ctx.drawImage(wallImgRef.current, wall.x, wall.gapY + wall.gapHeight, wall.width, CANVAS_HEIGHT - wall.gapY - wall.gapHeight - 20);
        } else {
          ctx.fillStyle = "#808080";
          ctx.fillRect(wall.x, 20, wall.width, wall.gapY - 20);
          ctx.fillRect(wall.x, wall.gapY + wall.gapHeight, wall.width, CANVAS_HEIGHT - wall.gapY - wall.gapHeight - 20);
        }
      }

      ctx.save();
      const angle = Math.min(Math.max(bird.velocity * 2, -30), 30) * Math.PI / 180;
      ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
      ctx.rotate(angle);
      
      if (hadedaImgRef.current) {
        ctx.drawImage(hadedaImgRef.current, -bird.width / 2, -bird.height / 2, bird.width, bird.height);
      } else {
        ctx.fillStyle = "#5D4E37";
        ctx.fillRect(-bird.width / 2, -bird.height / 2, bird.width, bird.height);
      }
      ctx.restore();

      ctx.fillStyle = "white";
      ctx.font = "bold 48px sans-serif";
      ctx.textAlign = "center";
      ctx.strokeStyle = "black";
      ctx.lineWidth = 3;
      ctx.strokeText(score.toString(), CANVAS_WIDTH / 2, 60);
      ctx.fillText(score.toString(), CANVAS_WIDTH / 2, 60);

      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [loading, gameStarted, gameOver, score, spawnWall, checkCollision, drawScrollingGround]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        jump();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [jump]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-sky-400 via-sky-500 to-sky-600 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <Button
          variant="ghost"
          size="sm"
          className="mb-4 text-white/80 gap-2"
          data-testid="button-back-lobby"
          asChild
        >
          <Link href="/">
            <ArrowLeft className="w-4 h-4" />
            Back to Games
          </Link>
        </Button>

        <h1 className="text-4xl md:text-5xl font-display font-black text-white tracking-tight drop-shadow-lg mb-2">
          Flappy Hadeda
        </h1>
        <p className="text-white/80 font-medium mb-4 drop-shadow">
          Tap or press Space to flap! Avoid the walls!
        </p>

        <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 relative">
          {loading && (
            <div className="absolute inset-0 bg-sky-500 flex items-center justify-center z-10" style={{ width: CANVAS_WIDTH, height: CANVAS_HEIGHT }}>
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          )}
          <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onClick={jump}
            data-testid="canvas-game"
            className="block cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
}
