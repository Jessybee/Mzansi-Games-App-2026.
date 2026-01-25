import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Loader2 } from "lucide-react";
import kaboom from "kaboom";

export default function FlappyHadeda() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameInitialized = useRef(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (gameInitialized.current || !canvasRef.current) return;
    gameInitialized.current = true;

    const k = kaboom({
      canvas: canvasRef.current,
      width: 480,
      height: 640,
      background: [135, 206, 235],
      scale: 1,
      crisp: true,
    });

    const GRAVITY = 1200;
    const JUMP_FORCE = 400;
    const WALL_SPEED = 200;
    const GAP_MIN = 120;
    const GAP_MAX = 180;
    const WALL_SPAWN_INTERVAL = 1.8;

    async function loadAssets() {
      try {
        await k.loadSprite("hadeda", "/games/flappy-hadeda/hadeda.png");
      } catch {
        try {
          await k.loadSprite("hadeda", "/games/flappy-hadeda/hadeda.svg");
        } catch {
          console.warn("Could not load hadeda sprite");
        }
      }

      try {
        await k.loadSprite("wall", "/games/flappy-hadeda/wall.png");
      } catch {
        try {
          await k.loadSprite("wall", "/games/flappy-hadeda/wall.svg");
        } catch {
          console.warn("Could not load wall sprite");
        }
      }

      try {
        await k.loadSound("flap", "/games/flappy-hadeda/flap.mp3");
      } catch {
        console.warn("Could not load flap sound");
      }

      try {
        await k.loadSound("scream", "/games/flappy-hadeda/scream.mp3");
      } catch {
        console.warn("Could not load scream sound");
      }
    }

    k.scene("game", () => {
      let score = 0;
      let gameOver = false;

      let hadeda;
      try {
        hadeda = k.add([
          k.sprite("hadeda"),
          k.pos(80, k.height() / 2),
          k.area({ shape: new k.Rect(k.vec2(0, 0), 40, 30) }),
          k.body(),
          k.anchor("center"),
          k.scale(0.15),
          k.rotate(0),
          "hadeda",
        ]);
      } catch {
        hadeda = k.add([
          k.rect(40, 30),
          k.color(93, 78, 55),
          k.pos(80, k.height() / 2),
          k.area(),
          k.body(),
          k.anchor("center"),
          k.rotate(0),
          "hadeda",
        ]);
      }

      hadeda.jump = () => {
        if (gameOver) return;
        hadeda.vel = k.vec2(0, -JUMP_FORCE);
        try { k.play("flap", { volume: 0.5 }); } catch {}
      };

      k.setGravity(GRAVITY);

      const scoreLabel = k.add([
        k.text("0", { size: 48, font: "sans-serif" }),
        k.pos(k.width() / 2, 50),
        k.anchor("center"),
        k.fixed(),
        k.z(100),
      ]);

      k.add([
        k.rect(k.width(), 20),
        k.pos(0, 0),
        k.area(),
        k.body({ isStatic: true }),
        k.color(100, 100, 100),
        "ceiling",
      ]);

      k.add([
        k.rect(k.width(), 20),
        k.pos(0, k.height() - 20),
        k.area(),
        k.body({ isStatic: true }),
        k.color(100, 100, 100),
        "ground",
      ]);

      function spawnWalls() {
        if (gameOver) return;

        const gapSize = k.rand(GAP_MIN, GAP_MAX);
        const gapY = k.rand(100, k.height() - 100 - gapSize);

        const topWallHeight = gapY;
        try {
          k.add([
            k.sprite("wall"),
            k.pos(k.width(), 0),
            k.area({ shape: new k.Rect(k.vec2(0, 0), 60, topWallHeight) }),
            k.move(k.LEFT, WALL_SPEED),
            k.offscreen({ destroy: true }),
            k.scale(60 / 100, topWallHeight / 400),
            k.anchor("topleft"),
            "wall",
            "top-wall",
          ]);
        } catch {
          k.add([
            k.rect(60, topWallHeight),
            k.color(128, 128, 128),
            k.pos(k.width(), 0),
            k.area(),
            k.move(k.LEFT, WALL_SPEED),
            k.offscreen({ destroy: true }),
            k.anchor("topleft"),
            "wall",
            "top-wall",
          ]);
        }

        const bottomWallY = gapY + gapSize;
        const bottomWallHeight = k.height() - bottomWallY - 20;
        try {
          k.add([
            k.sprite("wall"),
            k.pos(k.width(), bottomWallY),
            k.area({ shape: new k.Rect(k.vec2(0, 0), 60, bottomWallHeight) }),
            k.move(k.LEFT, WALL_SPEED),
            k.offscreen({ destroy: true }),
            k.scale(60 / 100, bottomWallHeight / 400),
            k.anchor("topleft"),
            "wall",
            "bottom-wall",
            { scored: false },
          ]);
        } catch {
          k.add([
            k.rect(60, bottomWallHeight),
            k.color(128, 128, 128),
            k.pos(k.width(), bottomWallY),
            k.area(),
            k.move(k.LEFT, WALL_SPEED),
            k.offscreen({ destroy: true }),
            k.anchor("topleft"),
            "wall",
            "bottom-wall",
            { scored: false },
          ]);
        }
      }

      k.loop(WALL_SPAWN_INTERVAL, spawnWalls);
      spawnWalls();

      k.onUpdate("bottom-wall", (wall) => {
        if (wall.pos.x + 60 < hadeda.pos.x && !wall.scored) {
          wall.scored = true;
          score++;
          scoreLabel.text = score.toString();
        }
      });

      k.onUpdate("hadeda", () => {
        if (gameOver) return;
        const angle = k.clamp(hadeda.vel.y / 10, -30, 30);
        hadeda.angle = angle;
      });

      function endGame() {
        if (gameOver) return;
        gameOver = true;
        try { k.play("scream", { volume: 0.7 }); } catch {}
        k.shake(10);

        k.add([
          k.text("GAME OVER", { size: 42, font: "sans-serif" }),
          k.pos(k.width() / 2, k.height() / 2 - 40),
          k.anchor("center"),
          k.color(255, 50, 50),
          k.fixed(),
          k.z(100),
        ]);

        k.add([
          k.text(`Score: ${score}`, { size: 28, font: "sans-serif" }),
          k.pos(k.width() / 2, k.height() / 2 + 10),
          k.anchor("center"),
          k.fixed(),
          k.z(100),
        ]);

        k.add([
          k.text("Tap or Press Space to Restart", { size: 18, font: "sans-serif" }),
          k.pos(k.width() / 2, k.height() / 2 + 60),
          k.anchor("center"),
          k.color(200, 200, 200),
          k.fixed(),
          k.z(100),
        ]);

        k.wait(0.5, () => {
          k.onKeyPress("space", () => k.go("game"));
          k.onClick(() => k.go("game"));
        });
      }

      k.onCollide("hadeda", "wall", endGame);
      k.onCollide("hadeda", "ground", endGame);
      k.onCollide("hadeda", "ceiling", endGame);

      k.onKeyPress("space", () => hadeda.jump());
      k.onClick(() => hadeda.jump());
    });

    loadAssets().then(() => {
      setLoading(false);
      k.go("game");
    });

    return () => {
      k.quit();
    };
  }, []);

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
            <div className="absolute inset-0 bg-sky-500 flex items-center justify-center z-10">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          )}
          <canvas
            ref={canvasRef}
            data-testid="canvas-game"
            className="block"
          />
        </div>
      </div>
    </div>
  );
}
