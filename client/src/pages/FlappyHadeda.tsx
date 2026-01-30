import { useEffect, useRef, useState, useCallback } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Loader2, Trophy, Volume2, VolumeX, Zap, Ship } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { FlappyScore } from "@shared/schema";
import { GAME_STAGES, type GameStage, getFirstStageOfLevel, getNextStage, getLevelDisplayName, getTotalLevels } from "@shared/levels";

type GameMode = 'cruise' | 'challenge' | null;
type CruiseSpeed = 'slow' | 'medium';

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

interface Obstacle {
  x: number;
  type: 'soweto' | 'tablemountain' | 'spaza';
  width: number;
  height: number;
  scored: boolean;
}

interface Beetle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
}

interface Butterfly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
}

interface Windmill {
  x: number;
  width: number;
  height: number;
}

interface Ostrich {
  x: number;
  width: number;
  height: number;
}

interface OstrichEgg {
  x: number;
  y: number;
  vx: number;
  baseY: number;
  archPhase: number;
  archAmplitude: number;
  width: number;
  height: number;
  horizontalDrift: number;  // Random horizontal drift factor
}

interface Kota {
  x: number;
  y: number;
  vx: number;  // Horizontal velocity for arc motion
  vy: number;
  width: number;
  height: number;
}

interface Fish {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
}

interface WaterfrontObstacle {
  x: number;
  width: number;
  height: number;
  scored: boolean;
}

interface FlyingBag {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  width: number;
  height: number;
}

interface FlyingDonut {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  rotationSpeed: number;
  width: number;
  height: number;
  collected: boolean;
}

interface Sailboat {
  x: number;
  y: number;
  vx: number;
  width: number;
  height: number;
}

interface Raincloud {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseY: number;  // For floating effect
  floatPhase: number;
  width: number;
  height: number;
}

interface ForestTree {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface VervetMonkey {
  x: number;
  y: number;
  vx: number;
  baseY: number;  // Center of arching flight
  archPhase: number;  // For sinusoidal arching pattern
  archAmplitude: number;  // How high the arch goes
  width: number;
  height: number;
}

// Waterfront polygon hitbox (traced skyline - coordinates relative to obstacle, normalized 0-1)
const WATERFRONT_POLYGON = [
  { x: 0, y: 1 },       // bottom left
  { x: 0, y: 0.50 },    // left edge buildings
  { x: 0.04, y: 0.45 }, // first grey building peak (left dormer) - lowered
  { x: 0.07, y: 0.50 },
  { x: 0.10, y: 0.42 }, // second grey building peak (right dormer) - lowered
  { x: 0.14, y: 0.50 },
  { x: 0.18, y: 0.48 }, // between grey buildings and tower
  { x: 0.24, y: 0.45 }, // lower cream building
  { x: 0.28, y: 0.40 }, // approaching clock tower
  { x: 0.30, y: 0.25 }, // clock tower base left
  { x: 0.32, y: 0.05 }, // clock tower spire (tallest point) - shifted 100px left
  { x: 0.34, y: 0.25 }, // clock tower base right
  { x: 0.40, y: 0.42 }, // cream buildings after tower
  { x: 0.52, y: 0.45 }, // before ferris wheel
  // Ferris wheel semicircle (approximated with multiple points)
  { x: 0.58, y: 0.40 }, // ferris wheel base left
  { x: 0.60, y: 0.30 }, // rising left
  { x: 0.63, y: 0.20 }, // upper left
  { x: 0.67, y: 0.14 }, // near apex left
  { x: 0.70, y: 0.12 }, // ferris wheel apex (top of semicircle)
  { x: 0.73, y: 0.14 }, // near apex right
  { x: 0.77, y: 0.20 }, // upper right
  { x: 0.80, y: 0.30 }, // descending right
  { x: 0.82, y: 0.40 }, // ferris wheel base right
  { x: 0.88, y: 0.45 }, // right side buildings
  { x: 0.94, y: 0.48 }, // right warehouses
  { x: 1.0, y: 0.50 },  // right edge
  { x: 1.0, y: 1 },     // bottom right
];

// Load saved checkpoint from localStorage using lazy initializer
const getSavedCheckpoint = () => {
  if (typeof window === 'undefined') {
    return { level: 1, stageId: GAME_STAGES[0].id, highScore: 0 };
  }
  try {
    const saved = localStorage.getItem('flappy-hadeda-checkpoint');
    if (saved) {
      const data = JSON.parse(saved);
      return {
        level: data.level || 1,
        stageId: data.stageId || GAME_STAGES[0].id,
        highScore: data.highScore || 0,
      };
    }
  } catch (e) {
    console.error('Failed to load checkpoint:', e);
  }
  return { level: 1, stageId: GAME_STAGES[0].id, highScore: 0 };
};

export default function FlappyHadeda() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [showOpeningScreen, setShowOpeningScreen] = useState(true);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameMode, setGameMode] = useState<GameMode>(null);
  const [cruiseSpeed, setCruiseSpeed] = useState<CruiseSpeed>('medium');
  const [useCheckpointStart, setUseCheckpointStart] = useState(true);
  const [cheatLevel, setCheatLevel] = useState<number | null>(null);
  const [cheatSceneId, setCheatSceneId] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  const [debugPaused, setDebugPaused] = useState(false);  // DEBUG: Pause with 'S' key
  const [level, setLevel] = useState(1);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const levelUpBtnRef = useRef<{ x: number; y: number; width: number; height: number } | null>(null);
  // Scene intro system now handles welcome messages without pausing the game
  const [currentStage, setCurrentStage] = useState<GameStage>(GAME_STAGES[0]);
  const [checkpointLevel, setCheckpointLevel] = useState(() => getSavedCheckpoint().level);
  const [checkpointStageId, setCheckpointStageId] = useState(() => getSavedCheckpoint().stageId);
  const [checkpointHighScore, setCheckpointHighScore] = useState(() => getSavedCheckpoint().highScore);
  const [stageScore, setStageScore] = useState(0);
  const [deathReason, setDeathReason] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [bgImageLoaded, setBgImageLoaded] = useState<Record<string, boolean>>({});
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const soundEnabledRef = useRef(true);
  const scoreRef = useRef(0);
  const levelRef = useRef(1);
  const stageScoreRef = useRef(0);
  const currentStageRef = useRef<GameStage>(GAME_STAGES[0]);
  const gameModeRef = useRef<GameMode>(null);
  const cruiseSpeedRef = useRef<CruiseSpeed>('medium');
  const isFlappingRef = useRef(false);
  const flapTimeoutRef = useRef<number | null>(null);
  const hasFlappedRef = useRef(false);
  const gameOverRef = useRef(false);
  const bouldersSpawnedRef = useRef(0);
  const bgImagesRef = useRef<Record<string, HTMLImageElement>>({});
  
  const { data: leaderboard = [], isLoading: leaderboardLoading } = useQuery<FlappyScore[]>({
    queryKey: ['/api/flappy-scores'],
  });
  
  const submitScoreMutation = useMutation({
    mutationFn: async (data: { playerName: string; score: number; level: number }) => {
      return apiRequest('POST', '/api/flappy-scores', data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/flappy-scores'] });
      setScoreSubmitted(true);
    },
  });
  
  const birdRef = useRef<Bird>({ x: 80, y: 320, velocity: 0, width: 64, height: 45 });
  const wallsRef = useRef<Wall[]>([]);
  const obstaclesRef = useRef<Obstacle[]>([]);
  const animationRef = useRef<number>(0);
  const hadedaImgRef = useRef<HTMLImageElement | null>(null);
  const hadedaFlapImgRef = useRef<HTMLImageElement | null>(null);
  const wallImgRef = useRef<HTMLImageElement | null>(null);
  const grasslandImgRef = useRef<HTMLImageElement | null>(null);
  const fynbosImgRef = useRef<HTMLImageElement | null>(null);
  const spazaImgRef = useRef<HTMLImageElement | null>(null);
  const sowetoImgRef = useRef<HTMLImageElement | null>(null);
  const tablemountainImgRef = useRef<HTMLImageElement | null>(null);
  const mountainBackdropImgRef = useRef<HTMLImageElement | null>(null);
  const screamAudioRef = useRef<HTMLAudioElement | null>(null);
  const collectSoundRef = useRef<HTMLAudioElement | null>(null);
  const tutorialBgHueRef = useRef(0);  // Tutorial background color hue
  const groundOffsetRef = useRef(0);
  const wallCountRef = useRef(0);
  const wallsNeededRef = useRef(3);
  const nextLandmarkRef = useRef<'tablemountain' | 'soweto'>('tablemountain');
  const graceFramesRef = useRef(0);
  const floorDecorRef = useRef<{x: number, type: 'fynbos' | 'spaza' | 'kota', width: number, height: number}[]>([]);
  const beetlesRef = useRef<Beetle[]>([]);
  const beetleImgRef = useRef<HTMLImageElement | null>(null);
  const lastBeetleSpawnRef = useRef(0);
  const beetleMessageShownRef = useRef(false);
  const beetleMessageTimeRef = useRef(0);
  const kotasRef = useRef<Kota[]>([]);
  const kotaImgRef = useRef<HTMLImageElement | null>(null);
  const kotaShopImgRef = useRef<HTMLImageElement | null>(null);
  const powerLinesRef = useRef<Array<{ x: number; y: number; width: number; height: number }>>([]);
  const lastPowerLineSpawnRef = useRef(0);
  const kotaMessageShownRef = useRef(false);
  const kotaMessageTimeRef = useRef(0);
  const lastKotaSpawnRef = useRef(0);
  const fishRef = useRef<Fish[]>([]);
  const fishImgRef = useRef<HTMLImageElement | null>(null);
  const lastFishSpawnRef = useRef(0);
  const stageDistanceRef = useRef(0);  // Track distance for distance-based stages
  const boulderFloorImgRef = useRef<HTMLImageElement | null>(null);
  const boulderObstacleImgRef = useRef<HTMLImageElement | null>(null);
  const beachFloorImgRef = useRef<HTMLImageElement | null>(null);
  const penguinImgRef = useRef<HTMLImageElement | null>(null);
  const bouldersRef = useRef<Array<{ x: number; width: number; height: number }>>([]);
  const floatingBouldersRef = useRef<Array<{ x: number; y: number; count: number; width: number; height: number }>>([]);
  const penguinsRef = useRef<Array<{ baseX: number; baseY: number; offsetY: number; jumpPhase: number; width: number; height: number }>>([]);
  const starsRef = useRef<Array<{ x: number; y: number; vx: number; vy: number; life: number; size: number; color?: string }>>([]);
  // Knysna level refs
  const sailboatImgRef = useRef<HTMLImageElement | null>(null);
  const raincloudImgRef = useRef<HTMLImageElement | null>(null);
  const sailboatsRef = useRef<Sailboat[]>([]);
  const raincloudsRef = useRef<Raincloud[]>([]);
  const lastSailboatSpawnRef = useRef(0);
  const lastRaincloudSpawnRef = useRef(0);
  // Tsitsikamma level refs
  const tsitsikammaTreeImgRef = useRef<HTMLImageElement | null>(null);
  const vervetMonkeyImgRef = useRef<HTMLImageElement | null>(null);
  const stormsriverRockImgRef = useRef<HTMLImageElement | null>(null);
  const stormsriverFloorImgRef = useRef<HTMLImageElement | null>(null);
  const stormsriverFloorOffsetRef = useRef<number>(0);
  // Karoo level refs
  const windmillImgRef = useRef<HTMLImageElement | null>(null);
  const ostrichImgRef = useRef<HTMLImageElement | null>(null);
  const ostrichEggImgRef = useRef<HTMLImageElement | null>(null);
  const windmillsRef = useRef<Windmill[]>([]);
  const ostrichesRef = useRef<Ostrich[]>([]);
  const ostrichEggsRef = useRef<OstrichEgg[]>([]);
  const lastWindmillSpawnRef = useRef(0);
  const lastOstrichSpawnRef = useRef(0);
  const lastEggSpawnRef = useRef(0);
  // Knysna ocean floor
  const oceanWavesImgRef = useRef<HTMLImageElement | null>(null);
  const oceanFloorOffsetRef = useRef(0);
  // Tsitsikamma butterflies
  const butterflyImgRef = useRef<HTMLImageElement | null>(null);
  const butterfliesRef = useRef<Butterfly[]>([]);
  const lastButterflySpawnRef = useRef(0);
  const forestTreesRef = useRef<ForestTree[]>([]);
  const vervetMonkeysRef = useRef<VervetMonkey[]>([]);
  const lastTreeSpawnRef = useRef(0);
  const lastMonkeySpawnRef = useRef(0);
  const waterfrontImgRef = useRef<HTMLImageElement | null>(null);
  const wbagImgRef = useRef<HTMLImageElement | null>(null);
  const waterfrontsRef = useRef<WaterfrontObstacle[]>([]);
  const flyingBagsRef = useRef<FlyingBag[]>([]);
  const lastBagSpawnRef = useRef(0);
  const donutImgRef = useRef<HTMLImageElement | null>(null);
  const flyingDonutsRef = useRef<FlyingDonut[]>([]);
  const lastDonutSpawnRef = useRef(0);
  
  // Karoo lambchops (collectibles)
  const lambchopsImgRef = useRef<HTMLImageElement | null>(null);
  const lambchopsRef = useRef<FlyingDonut[]>([]);
  const lastLambchopSpawnRef = useRef(0);
  
  // Drakensberg elements
  const drakensbergBgImgRef = useRef<HTMLImageElement | null>(null);
  const drakensbergRockImgRef = useRef<HTMLImageElement | null>(null);
  const eagleImgRef = useRef<HTMLImageElement | null>(null);
  const klipspringerImgRef = useRef<HTMLImageElement | null>(null);
  const drakensbergRocksRef = useRef<{ x: number; y: number; width: number; height: number; scored: boolean }[]>([]);
  const eaglesRef = useRef<{ x: number; y: number; width: number; height: number }[]>([]);
  const klipspringersRef = useRef<{ x: number; y: number; width: number; height: number; startX: number; startY: number; angle: number; direction: number }[]>([]);
  const lastRockSpawnRef = useRef(0);
  const lastEagleSpawnRef = useRef(0);
  const lastKlipspringerSpawnRef = useRef(0);
  
  // Golden Gate elements
  const orangeCliffsBgImgRef = useRef<HTMLImageElement | null>(null);
  const redRocksImgRef = useRef<HTMLImageElement | null>(null);
  const redRocksFloorImgRef = useRef<HTMLImageElement | null>(null);
  const giantLizardImgRef = useRef<HTMLImageElement | null>(null);
  const goldenGateRocksRef = useRef<{ x: number; y: number; width: number; height: number; hasLizard: boolean; lizardCollected: boolean }[]>([]);
  const lizardsCollectedRef = useRef(0);
  const lastGoldenGateRockSpawnRef = useRef(0);
  const redRocksFloorOffsetRef = useRef(0);
  const flyingRocksRef = useRef<{ x: number; y: number; vx: number; vy: number; rotation: number; rotationSpeed: number; width: number; height: number }[]>([]);
  const lastFlyingRockSpawnRef = useRef(0);
  const looseRockImgRef = useRef<HTMLImageElement | null>(null);
  const victoryImgRef = useRef<HTMLImageElement | null>(null);
  const victoryAudioRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const bgMusicTracksRef = useRef<string[]>([
    "/games/flappy-hadeda/background-music.mp3",
    "/games/flappy-hadeda/bg-music-2.mp3",
    "/games/flappy-hadeda/bg-music-3.mp3",
    "/games/flappy-hadeda/bg-music-4.mp3",
    "/games/flappy-hadeda/bg-music-5.mp3",
  ]);
  const currentBgMusicIndexRef = useRef(0);
  
  const currentStageIndexRef = useRef(0);
  const stageObstacleCountRef = useRef(0);
  const inTransitionRef = useRef(false);
  const transitionStartTimeRef = useRef(0);
  const TRANSITION_DURATION = 2000;
  
  // Scene intro messages
  const sceneIntroRef = useRef<{ name: string; instructions: string; startTime: number } | null>(null);
  const shownInstructionsRef = useRef<Set<string>>(new Set());
  
  // Scene instructions map
  const SCENE_INSTRUCTIONS: Record<string, string> = {
    'practice': 'Tap or click to flap! Stay in the air!',
    'walls': 'Fly through the gaps! Collect butterflies!',
    'spaza': 'Collect kotas and beetles! Avoid power lines!',
    'waterfront': 'Eat donuts! Avoid shopping bags!',
    'tablemountain': 'Fly over Table Mountain for 5 bonus points!',
    'boulders': 'Collect fish! Avoid penguins and boulders!',
    'knysna': 'Eat fish! Avoid sailboats and rainclouds!',
    'tsitsikamma': 'Collect butterflies! Avoid vervet monkeys!',
    'stormsriver': 'Navigate the rock walls! Collect butterflies!',
    'karoo': 'Eat lambchops! Avoid windmills, ostriches and eggs!',
    'drakensberg': 'Dodge rocks, eagles and klipspringers!',
    'goldengate': 'Catch giant lizards (10pts)! Dodge rocks and flying boulders!',
  };
  
    const stageMountainRef = useRef<{ x: number; width: number; height: number; scored: boolean } | null>(null);

  const GRAVITY = 0.015;
  const JUMP_FORCE = -1.0;
  const BASE_SPEED = 1.6;
  const GAP_MIN = 240;
  const GAP_MAX = 280;
  const CANVAS_WIDTH = 480;
  const CANVAS_HEIGHT = 640;
  const MIN_WALL_SPACING = Math.floor(CANVAS_WIDTH / 3);
  const LANDMARK_SPACING = CANVAS_WIDTH;
  const SOWETO_HEIGHT = Math.floor(CANVAS_HEIGHT * 0.3);
  const TABLEMOUNTAIN_HEIGHT = Math.floor(CANVAS_HEIGHT * 0.65);
  const TABLEMOUNTAIN_WIDTH = 1040;
  const STAGE_TABLEMOUNTAIN_HEIGHT = Math.floor(TABLEMOUNTAIN_HEIGHT * 1.32);
  const STAGE_TABLEMOUNTAIN_WIDTH = Math.floor(TABLEMOUNTAIN_WIDTH * 1.32);
  const WATERFRONT_WIDTH = 1000;  // Waterfront width
  const WATERFRONT_HEIGHT = Math.floor(1000 * (400 / 1024)); // Preserve aspect ratio ~390px
  const WATERFRONT_Y_OFFSET = 0.10; // Slight offset down
  const BAG_SIZE = 34;  // 30% smaller
  const DONUT_SIZE = 20;  // 50% smaller
  
  const getSpeed = useCallback(() => {
    // Cruise mode: fixed speed based on user selection
    if (gameModeRef.current === 'cruise') {
      const cruiseMultiplier = cruiseSpeedRef.current === 'slow' ? 0.7 : 1.0;
      return BASE_SPEED * cruiseMultiplier;
    }
    // Challenge mode: speed increases by 5% every 5 points
    const speedIncrements = Math.floor(scoreRef.current / 5);
    const speedMultiplier = 1.0 + (speedIncrements * 0.05);
    return BASE_SPEED * speedMultiplier;
  }, []);

  useEffect(() => {
    const loadAssets = async () => {
      const hadedaImg = new Image();
      const hadedaFlapImg = new Image();
      const wallImg = new Image();
      const grasslandImg = new Image();
      const fynbosImg = new Image();
      const spazaImg = new Image();
      const sowetoImg = new Image();
      const tablemountainImg = new Image();
      const screamAudio = new Audio("/games/flappy-hadeda/scream.mp3");
      const collectSound = new Audio("/games/flappy-hadeda/collect-sound.mp3");
      collectSound.volume = 0.4;
      
      hadedaImg.src = "/games/flappy-hadeda/hadeda.png";
      hadedaFlapImg.src = "/games/flappy-hadeda/hadedaflap.png";
      wallImg.src = "/games/flappy-hadeda/wall.png";
      grasslandImg.src = "/games/flappy-hadeda/grassland.png";
      fynbosImg.src = "/games/flappy-hadeda/Fynbos.png";
      spazaImg.src = "/games/flappy-hadeda/Spaza.png";
      sowetoImg.src = "/games/flappy-hadeda/sowetotowers.png";
      tablemountainImg.src = "/games/flappy-hadeda/tablemountain.png";
      
      const mountainBackdropImg = new Image();
      mountainBackdropImg.src = "/games/flappy-hadeda/mountain-backdrop.png";
      
      const beetleImg = new Image();
      beetleImg.src = "/games/flappy-hadeda/beetle.png";
      
      const kotaImg = new Image();
      kotaImg.src = "/games/flappy-hadeda/kota.png";
      
      const kotaShopImg = new Image();
      kotaShopImg.src = "/games/flappy-hadeda/kota-shop.png";
      
      const boulderFloorImg = new Image();
      boulderFloorImg.src = "/games/flappy-hadeda/boulder-floor.png";
      
      const beachFloorImg = new Image();
      beachFloorImg.src = "/games/flappy-hadeda/beach-floor.png";
      
      const boulderObstacleImg = new Image();
      boulderObstacleImg.src = "/games/flappy-hadeda/boulders.png";
      
      const penguinImg = new Image();
      penguinImg.src = "/games/flappy-hadeda/penguin.png";
      
      const fishImg = new Image();
      fishImg.src = "/games/flappy-hadeda/fish.png";
      
      const waterfrontImg = new Image();
      waterfrontImg.src = "/images/obstacles/waterfront.png";
      
      const wbagImg = new Image();
      wbagImg.src = "/images/obstacles/wbag.png";
      
      const donutImg = new Image();
      donutImg.src = "/images/obstacles/donut.png";
      
      const sailboatImg = new Image();
      sailboatImg.src = "/games/flappy-hadeda/sailboat.png";
      
      const raincloudImg = new Image();
      raincloudImg.src = "/games/flappy-hadeda/raincloud.png";
      
      const tsitsikammaTreeImg = new Image();
      tsitsikammaTreeImg.src = "/games/flappy-hadeda/tsitsikamma-tree.png";
      
      const vervetMonkeyImg = new Image();
      vervetMonkeyImg.src = "/games/flappy-hadeda/vervet-monkey.png";
      
      const oceanWavesImg = new Image();
      oceanWavesImg.src = "/games/flappy-hadeda/ocean-waves.png";
      
      const butterflyImg = new Image();
      butterflyImg.src = "/games/flappy-hadeda/butterfly.png";
      
      const stormsriverRockImg = new Image();
      stormsriverRockImg.src = "/games/flappy-hadeda/stormsriver-rocks.png";
      
      const stormsriverFloorImg = new Image();
      stormsriverFloorImg.src = "/games/flappy-hadeda/stormsriver-floor.png";
      
      const windmillImg = new Image();
      windmillImg.src = "/games/flappy-hadeda/windmill.png";
      
      const ostrichImg = new Image();
      ostrichImg.src = "/games/flappy-hadeda/ostrich.png";
      
      const ostrichEggImg = new Image();
      ostrichEggImg.src = "/games/flappy-hadeda/ostrich-egg.png";
      
      const lambchopsImg = new Image();
      lambchopsImg.src = "/games/flappy-hadeda/lambchops.png";
      
      // Drakensberg images
      const drakensbergBgImg = new Image();
      drakensbergBgImg.src = "/games/flappy-hadeda/drakensberg-bg.png";
      const drakensbergRockImg = new Image();
      drakensbergRockImg.src = "/games/flappy-hadeda/drakensberg-rock.png";
      const eagleImg = new Image();
      eagleImg.src = "/games/flappy-hadeda/eagle.png";
      const klipspringerImg = new Image();
      klipspringerImg.src = "/games/flappy-hadeda/klipspringer.png";
      
      // Golden Gate images
      const orangeCliffsBgImg = new Image();
      orangeCliffsBgImg.src = "/games/flappy-hadeda/orangecliffs-bg.jpg";
      const redRocksImg = new Image();
      redRocksImg.src = "/games/flappy-hadeda/redrocks.png";
      const redRocksFloorImg = new Image();
      redRocksFloorImg.src = "/games/flappy-hadeda/redrocksfloor.png";
      const giantLizardImg = new Image();
      giantLizardImg.src = "/games/flappy-hadeda/giant-lizard.png";
      const looseRockImg = new Image();
      looseRockImg.src = "/games/flappy-hadeda/looserock.png";
      const victoryImg = new Image();
      victoryImg.src = "/games/flappy-hadeda/egoli-victory.png";
      const victoryAudio = new Audio("/games/flappy-hadeda/amapiano-victory.mp3");
      victoryAudio.loop = true;
      victoryAudioRef.current = victoryAudio;
      // Select a random initial background music track
      const randomIndex = Math.floor(Math.random() * bgMusicTracksRef.current.length);
      currentBgMusicIndexRef.current = randomIndex;
      const bgMusic = new Audio(bgMusicTracksRef.current[randomIndex]);
      bgMusic.volume = 0.075;  // Very soft background music (50% softer)
      // When song ends, play a different random track
      bgMusic.onended = () => {
        if (bgMusicRef.current && !gameOverRef.current) {
          // Select a different random track
          let newIndex;
          do {
            newIndex = Math.floor(Math.random() * bgMusicTracksRef.current.length);
          } while (newIndex === currentBgMusicIndexRef.current && bgMusicTracksRef.current.length > 1);
          currentBgMusicIndexRef.current = newIndex;
          bgMusicRef.current.src = bgMusicTracksRef.current[newIndex];
          bgMusicRef.current.play().catch(() => {});
        }
      };
      bgMusicRef.current = bgMusic;
      
      await Promise.all([
        new Promise((resolve) => {
          hadedaImg.onload = resolve;
          hadedaImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          hadedaFlapImg.onload = resolve;
          hadedaFlapImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          wallImg.onload = resolve;
          wallImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          grasslandImg.onload = resolve;
          grasslandImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          fynbosImg.onload = resolve;
          fynbosImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          spazaImg.onload = resolve;
          spazaImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          sowetoImg.onload = resolve;
          sowetoImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          tablemountainImg.onload = resolve;
          tablemountainImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          screamAudio.oncanplaythrough = resolve;
          screamAudio.onerror = resolve;
        }),
        new Promise((resolve) => {
          collectSound.oncanplaythrough = resolve;
          collectSound.onerror = resolve;
        }),
        new Promise((resolve) => {
          beetleImg.onload = resolve;
          beetleImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          kotaImg.onload = resolve;
          kotaImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          kotaShopImg.onload = resolve;
          kotaShopImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          boulderFloorImg.onload = resolve;
          boulderFloorImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          boulderObstacleImg.onload = resolve;
          boulderObstacleImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          penguinImg.onload = resolve;
          penguinImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          fishImg.onload = resolve;
          fishImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          waterfrontImg.onload = resolve;
          waterfrontImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          wbagImg.onload = resolve;
          wbagImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          sailboatImg.onload = resolve;
          sailboatImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          raincloudImg.onload = resolve;
          raincloudImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          tsitsikammaTreeImg.onload = resolve;
          tsitsikammaTreeImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          vervetMonkeyImg.onload = resolve;
          vervetMonkeyImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          oceanWavesImg.onload = resolve;
          oceanWavesImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          butterflyImg.onload = resolve;
          butterflyImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          stormsriverRockImg.onload = resolve;
          stormsriverRockImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          stormsriverFloorImg.onload = resolve;
          stormsriverFloorImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          windmillImg.onload = resolve;
          windmillImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          ostrichImg.onload = resolve;
          ostrichImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          ostrichEggImg.onload = resolve;
          ostrichEggImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          lambchopsImg.onload = resolve;
          lambchopsImg.onerror = resolve;
        }),
        new Promise((resolve) => {
          mountainBackdropImg.onload = resolve;
          mountainBackdropImg.onerror = resolve;
        }),
      ]);
      
      if (hadedaImg.complete && hadedaImg.naturalWidth > 0) {
        hadedaImgRef.current = hadedaImg;
      }
      if (hadedaFlapImg.complete && hadedaFlapImg.naturalWidth > 0) {
        hadedaFlapImgRef.current = hadedaFlapImg;
      }
      if (wallImg.complete && wallImg.naturalWidth > 0) {
        wallImgRef.current = wallImg;
      }
      if (grasslandImg.complete && grasslandImg.naturalWidth > 0) {
        grasslandImgRef.current = grasslandImg;
      }
      if (fynbosImg.complete && fynbosImg.naturalWidth > 0) {
        fynbosImgRef.current = fynbosImg;
      }
      if (spazaImg.complete && spazaImg.naturalWidth > 0) {
        spazaImgRef.current = spazaImg;
      }
      if (sowetoImg.complete && sowetoImg.naturalWidth > 0) {
        sowetoImgRef.current = sowetoImg;
      }
      if (tablemountainImg.complete && tablemountainImg.naturalWidth > 0) {
        tablemountainImgRef.current = tablemountainImg;
      }
      if (mountainBackdropImg.complete && mountainBackdropImg.naturalWidth > 0) {
        mountainBackdropImgRef.current = mountainBackdropImg;
      }
      screamAudioRef.current = screamAudio;
      collectSoundRef.current = collectSound;
      if (beetleImg.complete && beetleImg.naturalWidth > 0) {
        beetleImgRef.current = beetleImg;
      }
      if (kotaImg.complete && kotaImg.naturalWidth > 0) {
        kotaImgRef.current = kotaImg;
      }
      if (kotaShopImg.complete && kotaShopImg.naturalWidth > 0) {
        kotaShopImgRef.current = kotaShopImg;
      }
      if (boulderFloorImg.complete && boulderFloorImg.naturalWidth > 0) {
        boulderFloorImgRef.current = boulderFloorImg;
      }
      if (beachFloorImg.complete && beachFloorImg.naturalWidth > 0) {
        beachFloorImgRef.current = beachFloorImg;
      }
      if (boulderObstacleImg.complete && boulderObstacleImg.naturalWidth > 0) {
        boulderObstacleImgRef.current = boulderObstacleImg;
      }
      if (penguinImg.complete && penguinImg.naturalWidth > 0) {
        penguinImgRef.current = penguinImg;
      }
      if (fishImg.complete && fishImg.naturalWidth > 0) {
        fishImgRef.current = fishImg;
      }
      if (waterfrontImg.complete && waterfrontImg.naturalWidth > 0) {
        waterfrontImgRef.current = waterfrontImg;
      }
      if (wbagImg.complete && wbagImg.naturalWidth > 0) {
        wbagImgRef.current = wbagImg;
      }
      if (donutImg.complete && donutImg.naturalWidth > 0) {
        donutImgRef.current = donutImg;
      }
      if (sailboatImg.complete && sailboatImg.naturalWidth > 0) {
        sailboatImgRef.current = sailboatImg;
      }
      if (raincloudImg.complete && raincloudImg.naturalWidth > 0) {
        raincloudImgRef.current = raincloudImg;
      }
      if (tsitsikammaTreeImg.complete && tsitsikammaTreeImg.naturalWidth > 0) {
        tsitsikammaTreeImgRef.current = tsitsikammaTreeImg;
      }
      if (vervetMonkeyImg.complete && vervetMonkeyImg.naturalWidth > 0) {
        vervetMonkeyImgRef.current = vervetMonkeyImg;
      }
      if (oceanWavesImg.complete && oceanWavesImg.naturalWidth > 0) {
        oceanWavesImgRef.current = oceanWavesImg;
      }
      if (butterflyImg.complete && butterflyImg.naturalWidth > 0) {
        butterflyImgRef.current = butterflyImg;
      }
      if (stormsriverRockImg.complete && stormsriverRockImg.naturalWidth > 0) {
        stormsriverRockImgRef.current = stormsriverRockImg;
      }
      if (stormsriverFloorImg.complete && stormsriverFloorImg.naturalWidth > 0) {
        stormsriverFloorImgRef.current = stormsriverFloorImg;
      }
      if (windmillImg.complete && windmillImg.naturalWidth > 0) {
        windmillImgRef.current = windmillImg;
      }
      if (ostrichImg.complete && ostrichImg.naturalWidth > 0) {
        ostrichImgRef.current = ostrichImg;
      }
      if (ostrichEggImg.complete && ostrichEggImg.naturalWidth > 0) {
        ostrichEggImgRef.current = ostrichEggImg;
      }
      if (lambchopsImg.complete && lambchopsImg.naturalWidth > 0) {
        lambchopsImgRef.current = lambchopsImg;
      }
      if (drakensbergBgImg.complete && drakensbergBgImg.naturalWidth > 0) {
        drakensbergBgImgRef.current = drakensbergBgImg;
      }
      if (drakensbergRockImg.complete && drakensbergRockImg.naturalWidth > 0) {
        drakensbergRockImgRef.current = drakensbergRockImg;
      }
      if (eagleImg.complete && eagleImg.naturalWidth > 0) {
        eagleImgRef.current = eagleImg;
      }
      if (klipspringerImg.complete && klipspringerImg.naturalWidth > 0) {
        klipspringerImgRef.current = klipspringerImg;
      }
      
      // Golden Gate image refs
      if (orangeCliffsBgImg.complete && orangeCliffsBgImg.naturalWidth > 0) {
        orangeCliffsBgImgRef.current = orangeCliffsBgImg;
      }
      if (redRocksImg.complete && redRocksImg.naturalWidth > 0) {
        redRocksImgRef.current = redRocksImg;
      }
      if (redRocksFloorImg.complete && redRocksFloorImg.naturalWidth > 0) {
        redRocksFloorImgRef.current = redRocksFloorImg;
      }
      if (giantLizardImg.complete && giantLizardImg.naturalWidth > 0) {
        giantLizardImgRef.current = giantLizardImg;
      }
      if (looseRockImg.complete && looseRockImg.naturalWidth > 0) {
        looseRockImgRef.current = looseRockImg;
      }
      if (victoryImg.complete && victoryImg.naturalWidth > 0) {
        victoryImgRef.current = victoryImg;
      }
      
      // Load stage background images
      const stageBgAssets = GAME_STAGES
        .filter(s => s.bgAsset)
        .map(s => s.bgAsset as string);
      
      const uniqueAssets = Array.from(new Set(stageBgAssets));
      const bgLoadPromises = uniqueAssets.map(asset => {
        return new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            bgImagesRef.current[asset] = img;
            setBgImageLoaded(prev => ({ ...prev, [asset]: true }));
            resolve();
          };
          img.onerror = () => {
            console.warn(`Failed to load background: ${asset}`);
            resolve();
          };
          img.src = asset;
        });
      });
      
      await Promise.all(bgLoadPromises);
      
      setLoading(false);
    };
    
    loadAssets();
  }, []);

  // Handle background music when game state changes (stop on game over or pause)
  useEffect(() => {
    if (bgMusicRef.current) {
      if (gameOver || debugPaused || !soundEnabled) {
        bgMusicRef.current.pause();
      } else if (gameStarted && soundEnabled && !debugPaused) {
        bgMusicRef.current.play().catch(() => {});
      }
    }
  }, [gameOver, debugPaused, soundEnabled, gameStarted]);

  const resetGame = useCallback((useCheckpoint: boolean = true) => {
    birdRef.current = { x: 80, y: 320, velocity: 0, width: 64, height: 45 };
    wallsRef.current = [];
    obstaclesRef.current = [];
    floorDecorRef.current = [];
    beetlesRef.current = [];
    lastBeetleSpawnRef.current = 0;
    beetleMessageShownRef.current = false;
    beetleMessageTimeRef.current = 0;
    kotasRef.current = [];
    lastKotaSpawnRef.current = 0;
    kotaMessageShownRef.current = false;
    kotaMessageTimeRef.current = 0;
    fishRef.current = [];
    lastFishSpawnRef.current = 0;
    powerLinesRef.current = [];
    lastPowerLineSpawnRef.current = 0;
    stageDistanceRef.current = 0;
    bouldersRef.current = [];
    floatingBouldersRef.current = [];
    penguinsRef.current = [];
    starsRef.current = [];
    waterfrontsRef.current = [];
    flyingBagsRef.current = [];
    sailboatsRef.current = [];
    raincloudsRef.current = [];
    lastSailboatSpawnRef.current = 0;
    lastRaincloudSpawnRef.current = 0;
    forestTreesRef.current = [];
    vervetMonkeysRef.current = [];
    lastTreeSpawnRef.current = 0;
    lastMonkeySpawnRef.current = 0;
    oceanFloorOffsetRef.current = 0;
    stormsriverFloorOffsetRef.current = 0;
    windmillsRef.current = [];
    ostrichesRef.current = [];
    ostrichEggsRef.current = [];
    lambchopsRef.current = [];
    lastWindmillSpawnRef.current = 0;
    lastOstrichSpawnRef.current = 0;
    lastEggSpawnRef.current = 0;
    lastLambchopSpawnRef.current = 0;
    drakensbergRocksRef.current = [];
    eaglesRef.current = [];
    klipspringersRef.current = [];
    lastRockSpawnRef.current = 0;
    lastEagleSpawnRef.current = 0;
    lastKlipspringerSpawnRef.current = 0;
    goldenGateRocksRef.current = [];
    lizardsCollectedRef.current = 0;
    lastGoldenGateRockSpawnRef.current = 0;
    redRocksFloorOffsetRef.current = 0;
    flyingRocksRef.current = [];
    lastFlyingRockSpawnRef.current = 0;
    butterfliesRef.current = [];
    lastButterflySpawnRef.current = 0;
    tutorialBgHueRef.current = 0;  // Reset tutorial background color
    lastBagSpawnRef.current = 0;
    flyingDonutsRef.current = [];
    lastDonutSpawnRef.current = 0;
    groundOffsetRef.current = 0;
    wallCountRef.current = 0;
    wallsNeededRef.current = 2 + Math.floor(Math.random() * 4);
    nextLandmarkRef.current = 'tablemountain';
    graceFramesRef.current = 60;
    hasFlappedRef.current = false;
    isFlappingRef.current = false;
    bouldersSpawnedRef.current = 0;
    stageObstacleCountRef.current = 0;
    inTransitionRef.current = false;
    transitionStartTimeRef.current = 0;
    stageMountainRef.current = null;
    sceneIntroRef.current = null;
    shownInstructionsRef.current = new Set();
    if (flapTimeoutRef.current) {
      clearTimeout(flapTimeoutRef.current);
      flapTimeoutRef.current = null;
    }
    
    if (useCheckpoint && checkpointLevel > 1) {
      // Restart at the beginning of the current level (checkpoint)
      const checkpointStage = getFirstStageOfLevel(checkpointLevel) || GAME_STAGES[0];
      const stageIndex = GAME_STAGES.findIndex(s => s.id === checkpointStage.id);
      currentStageIndexRef.current = stageIndex >= 0 ? stageIndex : 0;
      currentStageRef.current = checkpointStage;
      setCurrentStage(checkpointStage);
      setLevel(checkpointLevel);
      levelRef.current = checkpointLevel;
      // Reset score to start of level (approximate)
      scoreRef.current = 0;
      setScore(0);
      stageScoreRef.current = 0;
      setStageScore(0);
    } else {
      // Full reset to Level 1
      currentStageIndexRef.current = 0;
      currentStageRef.current = GAME_STAGES[0];
      setCurrentStage(GAME_STAGES[0]);
      setCheckpointLevel(1);
      setCheckpointStageId(GAME_STAGES[0].id);
      scoreRef.current = 0;
      setScore(0);
      stageScoreRef.current = 0;
      setStageScore(0);
      setLevel(1);
      levelRef.current = 1;
    }
    
    setShowLevelUp(false);
    setDeathReason("");
    setScoreSubmitted(false);
    setPlayerName("");
    gameOverRef.current = false;
    setGameOver(false);
    setGameWon(false);
    // Stop victory music if playing
    if (victoryAudioRef.current) {
      victoryAudioRef.current.pause();
      victoryAudioRef.current.currentTime = 0;
    }
  }, [checkpointLevel]);

  // Update checkpoint when entering a new level
  const updateCheckpoint = useCallback((stage: GameStage) => {
    if (stage.sceneIndex === 0) {
      // First scene of a new level = checkpoint
      setCheckpointLevel(stage.level);
      setCheckpointStageId(stage.id);
      // Save to localStorage for persistence between sessions
      const currentHighScore = Math.max(scoreRef.current, checkpointHighScore);
      setCheckpointHighScore(currentHighScore);
      try {
        localStorage.setItem('flappy-hadeda-checkpoint', JSON.stringify({
          level: stage.level,
          stageId: stage.id,
          highScore: currentHighScore,
        }));
      } catch (e) {
        console.error('Failed to save checkpoint:', e);
      }
    }
  }, [checkpointHighScore]);

  // Handle stage progression
  const advanceToNextStage = useCallback(() => {
    const nextStage = getNextStage(currentStageRef.current.id);
    if (!nextStage) {
      // No more stages - player has WON THE GAME!
      gameOverRef.current = true;
      setGameWon(true);
      setGameOver(true);
      // Play victory music
      if (victoryAudioRef.current) {
        victoryAudioRef.current.currentTime = 0;
        victoryAudioRef.current.play().catch(() => {});
      }
      return;
    }
    if (nextStage) {
      const newIndex = GAME_STAGES.findIndex(s => s.id === nextStage.id);
      currentStageIndexRef.current = newIndex;
      currentStageRef.current = nextStage;
      setCurrentStage(nextStage);
      stageScoreRef.current = 0;
      setStageScore(0);
      stageObstacleCountRef.current = 0;
      
      // Show scene intro with transparent background - Hadeda keeps flying
      const obstacleType = nextStage.obstacleType;
      
      // Only show instructions if not shown before for this obstacle type
      if (!shownInstructionsRef.current.has(obstacleType)) {
        const instructions = SCENE_INSTRUCTIONS[obstacleType] || 'Keep flying!';
        sceneIntroRef.current = {
          name: nextStage.displayName,
          instructions: instructions,
          startTime: Date.now(),
        };
        shownInstructionsRef.current.add(obstacleType);
      }
      
      // Clear ALL scene-specific assets on ANY scene change
      butterfliesRef.current = [];
      windmillsRef.current = [];
      ostrichesRef.current = [];
      ostrichEggsRef.current = [];
      lambchopsRef.current = [];
      drakensbergRocksRef.current = [];
      eaglesRef.current = [];
      klipspringersRef.current = [];
      goldenGateRocksRef.current = [];
      lizardsCollectedRef.current = 0;
      flyingRocksRef.current = [];
      fishRef.current = [];
      sailboatsRef.current = [];
      raincloudsRef.current = [];
      forestTreesRef.current = [];
      vervetMonkeysRef.current = [];
      bouldersRef.current = [];
      floatingBouldersRef.current = [];
      penguinsRef.current = [];
      flyingBagsRef.current = [];
      flyingDonutsRef.current = [];
      waterfrontsRef.current = [];
      wallsRef.current = [];
      obstaclesRef.current = [];
      
      // Update level if entering new level
      if (nextStage.level !== level) {
        setLevel(nextStage.level);
        levelRef.current = nextStage.level;
        setShowLevelUp(true);
        // Wait for user to click 'Proceed' - no auto-dismiss
      }
      
      // Update checkpoint
      updateCheckpoint(nextStage);
      
      // Start transition (but Hadeda keeps flying)
      inTransitionRef.current = true;
      transitionStartTimeRef.current = Date.now();
    }
  }, [level, updateCheckpoint]);
  
  // Check if current stage should advance based on type (count vs points)
  const checkStageProgress = useCallback((pointsEarned: number) => {
    const stage = currentStageRef.current;
    stageScoreRef.current += pointsEarned;
    setStageScore(stageScoreRef.current);
    
    if (stage.type === 'points') {
      // Points-based: advance when accumulated points reach threshold
      if (stageScoreRef.current >= stage.threshold) {
        return true;
      }
    } else {
      // Count-based: advance when obstacle count reaches threshold
      stageObstacleCountRef.current += 1;
      if (stageObstacleCountRef.current >= stage.threshold) {
        return true;
      }
    }
    return false;
  }, []);

  const drawScrollingGround = useCallback((ctx: CanvasRenderingContext2D, speed: number, obstacleType?: string) => {
    // Use beach floor for Boulders Beach
    if (obstacleType === 'boulders') {
      const beachImg = beachFloorImgRef.current;
      if (!beachImg) return;
      
      const beachHeight = 64;
      const beachWidth = 256;  // Wider tile for beach
      const groundY = CANVAS_HEIGHT - beachHeight;
      
      groundOffsetRef.current = (groundOffsetRef.current + speed) % beachWidth;
      
      for (let x = -groundOffsetRef.current; x < CANVAS_WIDTH + beachWidth; x += beachWidth) {
        ctx.drawImage(beachImg, x, groundY, beachWidth, beachHeight);
      }
      return;
    }
    
    // Default grassland floor
    const grasslandImg = grasslandImgRef.current;
    if (!grasslandImg) return;
    
    const grassHeight = 64;
    const grassWidth = 128;
    const groundY = CANVAS_HEIGHT - grassHeight;  // Grass at very bottom
    
    groundOffsetRef.current = (groundOffsetRef.current + speed) % grassWidth;
    
    for (let x = -groundOffsetRef.current; x < CANVAS_WIDTH + grassWidth; x += grassWidth) {
      ctx.drawImage(grasslandImg, x, groundY, grassWidth, grassHeight);
    }
  }, []);

  const playHadedaSound = useCallback((duration: number, volume: number, isDeathSound = false) => {
    if (!soundEnabledRef.current) return;
    if (gameOverRef.current && !isDeathSound) return;
    
    const audio = screamAudioRef.current;
    if (!audio) return;
    
    const soundClone = audio.cloneNode() as HTMLAudioElement;
    soundClone.volume = Math.min(volume, 1.0);
    soundClone.play().catch(() => {});
    
    setTimeout(() => {
      soundClone.pause();
      soundClone.currentTime = 0;
    }, duration);
  }, []);

  // Play collect sound when eating anything
  const playCollectSound = useCallback(() => {
    if (!soundEnabledRef.current) return;
    if (gameOverRef.current) return;
    
    const audio = collectSoundRef.current;
    if (!audio) return;
    
    const soundClone = audio.cloneNode() as HTMLAudioElement;
    soundClone.volume = 0.35;
    soundClone.play().catch(() => {});
  }, []);

  // Start game from opening screen
  const startGame = useCallback(() => {
    if (!gameMode) return;
    
    // If cheat scene or level is selected, start at that scene/level
    if (cheatSceneId !== null || cheatLevel !== null) {
      // Prioritize specific scene, otherwise use first stage of cheat level
      const cheatStage = cheatSceneId 
        ? (GAME_STAGES.find(s => s.id === cheatSceneId) || GAME_STAGES[0])
        : (getFirstStageOfLevel(cheatLevel!) || GAME_STAGES[0]);
      const stageIndex = GAME_STAGES.findIndex(s => s.id === cheatStage.id);
      currentStageIndexRef.current = stageIndex >= 0 ? stageIndex : 0;
      currentStageRef.current = cheatStage;
      setCurrentStage(cheatStage);
      setLevel(cheatStage.level);
      levelRef.current = cheatStage.level;
      scoreRef.current = 0;
      setScore(0);
      stageScoreRef.current = 0;
      setStageScore(0);
      // Reset all game state
      birdRef.current = { x: 80, y: 320, velocity: 0, width: 64, height: 45 };
      wallsRef.current = [];
      obstaclesRef.current = [];
      floorDecorRef.current = [];
      beetlesRef.current = [];
      kotasRef.current = [];
      fishRef.current = [];
      powerLinesRef.current = [];
      stageDistanceRef.current = 0;
      bouldersRef.current = [];
      floatingBouldersRef.current = [];
      penguinsRef.current = [];
      starsRef.current = [];
      waterfrontsRef.current = [];
      flyingBagsRef.current = [];
      lastBagSpawnRef.current = 0;
      flyingDonutsRef.current = [];
      sailboatsRef.current = [];
      raincloudsRef.current = [];
      lastSailboatSpawnRef.current = 0;
      lastRaincloudSpawnRef.current = 0;
      forestTreesRef.current = [];
      vervetMonkeysRef.current = [];
      lastTreeSpawnRef.current = 0;
      lastMonkeySpawnRef.current = 0;
      lastDonutSpawnRef.current = 0;
      groundOffsetRef.current = 0;
      wallCountRef.current = 0;
      wallsNeededRef.current = 2 + Math.floor(Math.random() * 4);
      graceFramesRef.current = 60;
      hasFlappedRef.current = false;
      isFlappingRef.current = false;
      bouldersSpawnedRef.current = 0;
      stageObstacleCountRef.current = 0;
      inTransitionRef.current = false;
      transitionStartTimeRef.current = 0;
      stageMountainRef.current = null;
      setShowLevelUp(false);
      setDeathReason("");
      setScoreSubmitted(false);
      setPlayerName("");
      gameOverRef.current = false;
      setGameOver(false);
      
      // Reset scene intro ref for clean start
      sceneIntroRef.current = null;
      shownInstructionsRef.current = new Set();
      
      // Trigger scene intro for starting scene (and mark as shown)
      const startingStage = cheatStage;
      const obstacleType = startingStage.obstacleType;
      const instructions = SCENE_INSTRUCTIONS[obstacleType] || 'Keep flying!';
      sceneIntroRef.current = {
        name: startingStage.displayName,
        instructions: instructions,
        startTime: Date.now(),
      };
      shownInstructionsRef.current.add(obstacleType);
      
      // Initialize stage-specific obstacles when starting directly at a stage
      if (startingStage.obstacleType === 'tablemountain') {
        stageMountainRef.current = {
          x: CANVAS_WIDTH,
          width: STAGE_TABLEMOUNTAIN_WIDTH,
          height: STAGE_TABLEMOUNTAIN_HEIGHT,
          scored: false,
        };
      } else if (startingStage.obstacleType === 'waterfront') {
        waterfrontsRef.current = [{
          x: CANVAS_WIDTH,
          width: WATERFRONT_WIDTH,
          height: WATERFRONT_HEIGHT,
          scored: false,
        }];
      } else if (startingStage.obstacleType === 'boulders') {
        const boulderWidth = 480;
        const boulderHeight = 140;
        for (let i = 0; i < 10; i++) {
          bouldersRef.current.push({
            x: CANVAS_WIDTH + i * boulderWidth,
            width: boulderWidth,
            height: boulderHeight,
          });
        }
        bouldersSpawnedRef.current = 10;
      }
    } else {
      // Normal flow - use checkpoint or fresh start
      resetGame(useCheckpointStart && checkpointLevel > 1);
      
      // Trigger scene intro for starting scene (and mark as shown)
      const startingStage = currentStageRef.current;
      const obstacleType = startingStage.obstacleType;
      const instructions = SCENE_INSTRUCTIONS[obstacleType] || 'Keep flying!';
      sceneIntroRef.current = {
        name: startingStage.displayName,
        instructions: instructions,
        startTime: Date.now(),
      };
      shownInstructionsRef.current.add(obstacleType);
    }
    setShowOpeningScreen(false);
    setGameStarted(true);
    // Start background music with a new random track
    if (bgMusicRef.current && soundEnabled) {
      // Select a new random track each time game starts
      const newIndex = Math.floor(Math.random() * bgMusicTracksRef.current.length);
      currentBgMusicIndexRef.current = newIndex;
      bgMusicRef.current.src = bgMusicTracksRef.current[newIndex];
      bgMusicRef.current.currentTime = 0;
      bgMusicRef.current.play().catch(() => {});
    }
  }, [gameMode, useCheckpointStart, checkpointLevel, cheatLevel, cheatSceneId, resetGame, soundEnabled]);

  const jump = useCallback((e?: React.MouseEvent<HTMLCanvasElement>) => {
    if (showOpeningScreen) {
      return;
    }
    if (gameOver) {
      return;
    }
    
    // Handle level up "Proceed" button click
    if (showLevelUp && levelUpBtnRef.current && e) {
      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        const clickX = (e.clientX - rect.left) * scaleX;
        const clickY = (e.clientY - rect.top) * scaleY;
        
        const btn = levelUpBtnRef.current;
        if (clickX >= btn.x && clickX <= btn.x + btn.width &&
            clickY >= btn.y && clickY <= btn.y + btn.height) {
          setShowLevelUp(false);
          return;
        }
      }
      return;  // Don't allow flapping during level up screen
    }
    
    if (!gameStarted) {
      setGameStarted(true);
    }
    hasFlappedRef.current = true;
    birdRef.current.velocity = JUMP_FORCE;
    
    isFlappingRef.current = true;
    if (flapTimeoutRef.current) {
      clearTimeout(flapTimeoutRef.current);
    }
    flapTimeoutRef.current = window.setTimeout(() => {
      isFlappingRef.current = false;
    }, 150);
  }, [gameOver, gameStarted, showOpeningScreen, showLevelUp]);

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
    wallCountRef.current += 1;
  }, []);

  const spawnObstacle = useCallback(() => {
    const type = nextLandmarkRef.current;
    const height = type === 'soweto' ? SOWETO_HEIGHT : TABLEMOUNTAIN_HEIGHT;
    const width = type === 'soweto' ? 140 : TABLEMOUNTAIN_WIDTH;
    
    nextLandmarkRef.current = type === 'tablemountain' ? 'soweto' : 'tablemountain';
    
    obstaclesRef.current.push({
      x: CANVAS_WIDTH,
      type,
      width,
      height,
      scored: false,
    });
    
    wallCountRef.current = 0;
    wallsNeededRef.current = 2 + Math.floor(Math.random() * 4);
    
    if (Math.random() < 0.8) {
      const fynbosWidth = 200;
      const fynbosHeight = 60;
      floorDecorRef.current.push({
        x: CANVAS_WIDTH + width + 100 + Math.random() * 200,
        type: 'fynbos',
        width: fynbosWidth,
        height: fynbosHeight,
      });
    }
    
    if (Math.random() < 0.5) {
      const spazaWidth = 180;
      const spazaHeight = 140;
      floorDecorRef.current.push({
        x: CANVAS_WIDTH + width + 400 + Math.random() * 300,
        type: 'spaza',
        width: spazaWidth,
        height: spazaHeight,
      });
    }
  }, []);

  const spawnWaterfront = useCallback(() => {
    const waterfronts = waterfrontsRef.current;
    // Find the rightmost waterfront
    const lastX = waterfronts.length > 0 ? Math.max(...waterfronts.map(w => w.x + w.width)) : 0;
    // Spawn back to back - new one starts where last one ends
    if (lastX < CANVAS_WIDTH + WATERFRONT_WIDTH) {
      waterfronts.push({
        x: lastX > 0 ? lastX : CANVAS_WIDTH,
        width: WATERFRONT_WIDTH,
        height: WATERFRONT_HEIGHT,
        scored: false,
      });
    }
  }, []);

  const spawnFlyingBag = useCallback(() => {
    const randomAngle = (Math.random() - 0.5) * Math.PI / 2; // -45 to +45 degrees
    const randomRotationSpeed = (Math.random() - 0.5) * 0.1; // Slow rotation
    const yPosition = 50 + Math.random() * (CANVAS_HEIGHT - 200); // Upper portion of screen
    
    flyingBagsRef.current.push({
      x: CANVAS_WIDTH + BAG_SIZE,
      y: yPosition,
      vx: -getSpeed() * 1.5, // Faster than normal scroll
      vy: (Math.random() - 0.5) * 0.5, // Slight vertical wobble
      rotation: randomAngle,
      rotationSpeed: randomRotationSpeed,
      width: BAG_SIZE,
      height: BAG_SIZE,
    });
  }, [getSpeed]);

  const spawnFlyingDonut = useCallback(() => {
    const randomAngle = Math.random() * Math.PI * 2; // Full rotation
    const randomRotationSpeed = (Math.random() - 0.5) * 0.15; // Faster spin than bags
    const yPosition = 80 + Math.random() * (CANVAS_HEIGHT - 250); // Flying area
    
    flyingDonutsRef.current.push({
      x: CANVAS_WIDTH + DONUT_SIZE,
      y: yPosition,
      vx: -getSpeed() * 1.2, // Slightly faster than scroll
      vy: (Math.random() - 0.5) * 0.8, // More wobble
      rotation: randomAngle,
      rotationSpeed: randomRotationSpeed,
      width: DONUT_SIZE,
      height: DONUT_SIZE,
      collected: false,
    });
  }, [getSpeed]);

  const LAMBCHOP_SIZE = 35;  // Lambchop collectible size
  
  const spawnLambchop = useCallback(() => {
    const randomAngle = Math.random() * Math.PI * 2;
    const randomRotationSpeed = (Math.random() - 0.5) * 0.1;
    const yPosition = 80 + Math.random() * (CANVAS_HEIGHT - 250);
    
    lambchopsRef.current.push({
      x: CANVAS_WIDTH + LAMBCHOP_SIZE,
      y: yPosition,
      vx: -getSpeed() * 1.2,  // Same speed as donuts
      vy: (Math.random() - 0.5) * 0.8,  // Gentle wobble like donuts
      rotation: randomAngle,
      rotationSpeed: randomRotationSpeed,
      width: LAMBCHOP_SIZE,
      height: LAMBCHOP_SIZE,
      collected: false,
    });
  }, [getSpeed]);

  const getWaterfrontPolygon = useCallback((obsX: number, obsWidth: number, obsHeight: number): {x: number, y: number}[] => {
    const baseY = CANVAS_HEIGHT - 20 + (obsHeight * WATERFRONT_Y_OFFSET);
    const xOffset = 70; // Shift polygon 70px right to align with image
    return WATERFRONT_POLYGON.map(point => ({
      x: obsX + point.x * obsWidth + xOffset,
      y: baseY - (1 - point.y) * obsHeight,
    }));
  }, []);

  const pointInPolygon = useCallback((px: number, py: number, polygon: {x: number, y: number}[]): boolean => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const xi = polygon[i].x, yi = polygon[i].y;
      const xj = polygon[j].x, yj = polygon[j].y;
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) {
        inside = !inside;
      }
    }
    return inside;
  }, []);

  const getTableMountainPolygon = useCallback((obsX: number, obsWidth: number, obsHeight: number): {x: number, y: number}[] => {
    const baseY = CANVAS_HEIGHT - 20;
    const inset = 40;
    const scale = 0.75;
    
    return [
      { x: obsX + inset, y: baseY },
      { x: obsX + obsWidth * 0.05, y: baseY - obsHeight * 0.15 * scale },
      { x: obsX + obsWidth * 0.10, y: baseY - obsHeight * 0.35 * scale },
      { x: obsX + obsWidth * 0.15, y: baseY - obsHeight * 0.55 * scale },
      { x: obsX + obsWidth * 0.20, y: baseY - obsHeight * 0.75 * scale },
      { x: obsX + obsWidth * 0.25, y: baseY - obsHeight * 0.88 * scale },
      { x: obsX + obsWidth * 0.30, y: baseY - obsHeight * 0.95 * scale },
      { x: obsX + obsWidth * 0.35, y: baseY - obsHeight * 0.98 * scale },
      { x: obsX + obsWidth * 0.40, y: baseY - obsHeight * scale },
      { x: obsX + obsWidth * 0.60, y: baseY - obsHeight * scale },
      { x: obsX + obsWidth * 0.65, y: baseY - obsHeight * 0.98 * scale },
      { x: obsX + obsWidth * 0.70, y: baseY - obsHeight * 0.95 * scale },
      { x: obsX + obsWidth * 0.75, y: baseY - obsHeight * 0.88 * scale },
      { x: obsX + obsWidth * 0.80, y: baseY - obsHeight * 0.75 * scale },
      { x: obsX + obsWidth * 0.85, y: baseY - obsHeight * 0.55 * scale },
      { x: obsX + obsWidth * 0.90, y: baseY - obsHeight * 0.35 * scale },
      { x: obsX + obsWidth * 0.95, y: baseY - obsHeight * 0.15 * scale },
      { x: obsX + obsWidth - inset, y: baseY },
    ];
  }, []);

  const checkCollision = useCallback((bird: Bird, walls: Wall[], obstacles: Obstacle[]): string | null => {
    const birdPadding = 18;
    const wallPadding = 25;
    const birdLeft = bird.x + birdPadding;
    const birdRight = bird.x + bird.width - birdPadding;
    const birdTop = bird.y + birdPadding;
    const birdBottom = bird.y + bird.height - birdPadding;
    const birdCenterX = (birdLeft + birdRight) / 2;
    const birdCenterY = (birdTop + birdBottom) / 2;
    
    if (birdBottom > CANVAS_HEIGHT - 25) {
      return `GROUND: birdBottom=${birdBottom.toFixed(1)} > ${CANVAS_HEIGHT - 25}`;
    }
    
    if (birdTop < 5) {
      return `CEILING: birdTop=${birdTop.toFixed(1)} < 5`;
    }
    
    for (const wall of walls) {
      if (birdRight > wall.x + wallPadding && birdLeft < wall.x + wall.width - wallPadding) {
        if (birdTop < wall.gapY - wallPadding || birdBottom > wall.gapY + wall.gapHeight + wallPadding) {
          return `WALL at x=${wall.x.toFixed(0)}: birdTop=${birdTop.toFixed(1)}, gapY=${wall.gapY}, gapEnd=${wall.gapY + wall.gapHeight}`;
        }
      }
    }
    
    for (const obs of obstacles) {
      if (obs.type === 'tablemountain') {
        const polygon = getTableMountainPolygon(obs.x, obs.width, obs.height);
        const testPoints = [
          { x: birdLeft, y: birdTop },
          { x: birdRight, y: birdTop },
          { x: birdLeft, y: birdBottom },
          { x: birdRight, y: birdBottom },
          { x: birdCenterX, y: birdBottom },
          { x: birdCenterX, y: birdCenterY },
        ];
        
        for (const point of testPoints) {
          if (pointInPolygon(point.x, point.y, polygon)) {
            return `LANDMARK ${obs.type} at x=${obs.x.toFixed(0)}: point (${point.x.toFixed(0)}, ${point.y.toFixed(0)}) inside polygon`;
          }
        }
      } else {
        const obsTop = CANVAS_HEIGHT - 20 - obs.height;
        const landmarkPadding = 30;
        if (birdRight > obs.x + landmarkPadding && birdLeft < obs.x + obs.width - landmarkPadding) {
          if (birdBottom > obsTop + landmarkPadding) {
            return `LANDMARK ${obs.type} at x=${obs.x.toFixed(0)}: birdBottom=${birdBottom.toFixed(1)} > obsTop+pad=${obsTop + landmarkPadding}`;
          }
        }
      }
    }
    
    for (const decor of floorDecorRef.current) {
      if (decor.type === 'spaza') {
        const spazaTop = CANVAS_HEIGHT - 20 - decor.height;
        const spazaPadding = 10;
        if (birdRight > decor.x + spazaPadding && birdLeft < decor.x + decor.width - spazaPadding) {
          if (birdBottom > spazaTop + spazaPadding) {
            return `SPAZA at x=${decor.x.toFixed(0)}: birdBottom=${birdBottom.toFixed(1)} > spazaTop+pad=${spazaTop + spazaPadding}`;
          }
        }
      }
    }
    
    return null;
  }, [pointInPolygon, getTableMountainPolygon]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || loading) return;

    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;
    
    // Enable image smoothing optimization for mobile
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'medium';

    let lastTime = 0;
    let lastFrameTime = 0;
    const TARGET_FPS = 60;
    const FRAME_TIME = 1000 / TARGET_FPS;

    const gameLoop = (timestamp: number) => {
      // Frame rate limiter for consistent performance on mobile
      const elapsed = timestamp - lastFrameTime;
      if (elapsed < FRAME_TIME * 0.9) {
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }
      lastFrameTime = timestamp;
      if (!gameStarted) {
        ctx.fillStyle = "#87CEEB";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        ctx.fillStyle = "#646464";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
        ctx.fillRect(0, CANVAS_HEIGHT - 20, CANVAS_WIDTH, 20);
        
        const bird = birdRef.current;
        const birdImg = isFlappingRef.current && hadedaFlapImgRef.current 
          ? hadedaFlapImgRef.current 
          : hadedaImgRef.current;
        if (birdImg) {
          ctx.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);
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

      if (gameOver || gameOverRef.current) {
        return;
      }

      // DEBUG: Pause game when 'S' is pressed - continue rendering but don't update
      if (debugPaused) {
        // Draw "PAUSED" indicator
        ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
        ctx.fillRect(CANVAS_WIDTH / 2 - 100, 80, 200, 40);
        ctx.fillStyle = "yellow";
        ctx.font = "bold 24px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("PAUSED (Press S)", CANVAS_WIDTH / 2, 108);
        animationRef.current = requestAnimationFrame(gameLoop);
        return;
      }
      
      // Scene intro system handles welcome messages while game continues

      const deltaTime = timestamp - lastTime;
      lastTime = timestamp;

      const bird = birdRef.current;
      bird.velocity += GRAVITY;
      bird.y += bird.velocity;

      const currentSpeed = getSpeed();

      const walls = wallsRef.current;
      const obstacles = obstaclesRef.current;
      const currentStage = currentStageRef.current;
      
      if (inTransitionRef.current) {
        const elapsed = Date.now() - transitionStartTimeRef.current;
        if (elapsed >= TRANSITION_DURATION) {
          inTransitionRef.current = false;
          stageObstacleCountRef.current = 0;
          
          wallsRef.current = [];
          obstaclesRef.current = [];
          floorDecorRef.current = [];
          bouldersRef.current = [];
          floatingBouldersRef.current = [];
          penguinsRef.current = [];
          stageMountainRef.current = null;
          wallCountRef.current = 0;
          wallsNeededRef.current = 2 + Math.floor(Math.random() * 4);
          bouldersSpawnedRef.current = 0;
          
          if (currentStage.obstacleType === 'boulders') {
            const boulderWidth = 480;
            const boulderHeight = 140;
            for (let i = 0; i < 10; i++) {
              bouldersRef.current.push({
                x: CANVAS_WIDTH + i * boulderWidth,
                width: boulderWidth,
                height: boulderHeight,
              });
            }
            bouldersSpawnedRef.current = 10;
          } else if (currentStage.obstacleType === 'tablemountain') {
            stageMountainRef.current = {
              x: CANVAS_WIDTH,
              width: STAGE_TABLEMOUNTAIN_WIDTH,
              height: STAGE_TABLEMOUNTAIN_HEIGHT,
              scored: false,
            };
          } else if (currentStage.obstacleType === 'waterfront') {
            waterfrontsRef.current = [{
              x: CANVAS_WIDTH,
              width: WATERFRONT_WIDTH,
              height: WATERFRONT_HEIGHT,
              scored: false,
            }];
            flyingBagsRef.current = [];
            lastBagSpawnRef.current = Date.now();
            flyingDonutsRef.current = [];
            lastDonutSpawnRef.current = Date.now();
          }
        }
      }
      
      if (!inTransitionRef.current) {
        if (currentStage.obstacleType === 'walls' || currentStage.obstacleType === 'stormsriver') {
          const lastWallX = walls.length > 0 ? Math.max(...walls.map(w => w.x + w.width)) : -999;
          const canSpawn = lastWallX < CANVAS_WIDTH - MIN_WALL_SPACING;
          
          if (canSpawn) {
            spawnWall();
          }
          
          // Spawn butterflies in Level 1 (walls) and Storms River
          const butterflies = butterfliesRef.current;
          if (Date.now() - lastButterflySpawnRef.current > 1200 + Math.random() * 800 && butterflies.length < 5) {
            const butterflySize = 50;
            butterflies.push({
              x: CANVAS_WIDTH + butterflySize,
              y: 100 + Math.random() * (CANVAS_HEIGHT - 200),
              vx: -getSpeed() * 1.2,
              vy: (Math.random() - 0.5) * 2,
              width: butterflySize,
              height: butterflySize * 0.8,
            });
            lastButterflySpawnRef.current = Date.now();
          }
        } else if (currentStage.obstacleType === 'spaza') {
          const lastObstacleX = obstacles.length > 0 ? Math.max(...obstacles.map(o => o.x + o.width)) : -999;
          const canSpawn = lastObstacleX < CANVAS_WIDTH - MIN_WALL_SPACING;
          
          if (canSpawn) {
            const spazaHeight = 80 + Math.random() * 100;
            const spazaAspectRatio = spazaImgRef.current ? spazaImgRef.current.naturalWidth / spazaImgRef.current.naturalHeight : 1.2;
            const spazaWidth = Math.floor(spazaHeight * spazaAspectRatio);
            obstacles.push({
              x: CANVAS_WIDTH,
              type: 'spaza',
              width: spazaWidth,
              height: spazaHeight,
              scored: false,
            });
            
            // Always spawn kota shop next to spaza (side by side, not on top)
            const kotaShopHeight = 80;
            const kotaShopAspectRatio = kotaShopImgRef.current ? kotaShopImgRef.current.naturalWidth / kotaShopImgRef.current.naturalHeight : 1.5;
            const kotaShopWidth = Math.floor(kotaShopHeight * kotaShopAspectRatio);
            floorDecorRef.current.push({
              x: CANVAS_WIDTH + spazaWidth + 30 + Math.random() * 50,  // Position next to spaza with gap
              type: 'kota',
              width: kotaShopWidth,
              height: kotaShopHeight,
            });
          }
          
          const kotas = kotasRef.current;
          const kotaShops = floorDecorRef.current.filter(d => d.type === 'kota');
          if (kotaShops.length > 0 && Date.now() - lastKotaSpawnRef.current > 1000 && kotas.length < 6) {
            const shop = kotaShops[Math.floor(Math.random() * kotaShops.length)];
            if (shop.x > 100 && shop.x < CANVAS_WIDTH - 50) {
              if (!kotaMessageShownRef.current) {
                kotaMessageShownRef.current = true;
                kotaMessageTimeRef.current = Date.now();
              }
              const kotaSize = Math.floor(bird.width / 3);
              // Float across screen like donuts
              const yPosition = 80 + Math.random() * (CANVAS_HEIGHT - 250);
              kotas.push({
                x: CANVAS_WIDTH + kotaSize,
                y: yPosition,
                vx: -getSpeed() * 1.2,  // Same speed as donuts
                vy: (Math.random() - 0.5) * 0.8,  // Gentle wobble like donuts
                width: kotaSize,
                height: kotaSize,
              });
              lastKotaSpawnRef.current = Date.now();
            }
          }
          
          // Spawn power lines at the top of the township stage
          const powerLines = powerLinesRef.current;
          if (Date.now() - lastPowerLineSpawnRef.current > 2500 + Math.random() * 1500 && powerLines.length < 3) {
            const lineWidth = CANVAS_WIDTH * 0.6 + Math.random() * 100;  // Power lines span most of screen
            const lineHeight = 25;  // Height of danger zone
            powerLines.push({
              x: CANVAS_WIDTH,
              y: 30 + Math.random() * 40,  // Near top of screen (y: 30-70)
              width: lineWidth,
              height: lineHeight,
            });
            lastPowerLineSpawnRef.current = Date.now();
          }
          
          // Update power lines
          for (let i = powerLines.length - 1; i >= 0; i--) {
            powerLines[i].x -= currentSpeed;
            if (powerLines[i].x + powerLines[i].width < 0) {
              powerLines.splice(i, 1);
            }
          }
          
          // Check collision with power lines
          for (const line of powerLines) {
            if (bird.x + bird.width * 0.8 > line.x &&
                bird.x + bird.width * 0.2 < line.x + line.width &&
                bird.y + bird.height * 0.2 < line.y + line.height &&
                bird.y + bird.height * 0.8 > line.y) {
              // Electrocution death!
              gameOverRef.current = true;
              setGameOver(true);
              setDeathReason("Zapped by power lines! ⚡");
              break;
            }
          }
        } else if (currentStage.obstacleType === 'waterfront') {
          // Spawn waterfronts back to back
          spawnWaterfront();
          // Spawn flying bags periodically
          if (Date.now() - lastBagSpawnRef.current > 1150 + Math.random() * 850) { // 30% fewer bags
            spawnFlyingBag();
            lastBagSpawnRef.current = Date.now();
          }
          // Spawn flying donuts for bonus points
          if (Date.now() - lastDonutSpawnRef.current > 1200 + Math.random() * 800) {
            spawnFlyingDonut();
            lastDonutSpawnRef.current = Date.now();
          }
        } else if (currentStage.obstacleType === 'boulders') {
          const floatingBoulders = floatingBouldersRef.current;
          const lastFloatingX = floatingBoulders.length > 0 ? Math.max(...floatingBoulders.map(f => f.x + f.width)) : 0;
          if (lastFloatingX < CANVAS_WIDTH - 200 && bouldersSpawnedRef.current <= currentStage.threshold) {
            const boulderCount = 3 + Math.floor(Math.random() * 4); // 3-6 boulders
            const singleBoulderWidth = 80;
            const singleBoulderHeight = 50;
            // Heights in bottom 20% of screen (from 80% to 95% of canvas height)
            const minY = CANVAS_HEIGHT * 0.80;
            const maxY = CANVAS_HEIGHT * 0.95;
            const heightRange = maxY - minY;
            const heightOptions = [
              minY,
              minY + heightRange * 0.25,
              minY + heightRange * 0.50,
              minY + heightRange * 0.75,
              maxY
            ];
            const randomY = heightOptions[Math.floor(Math.random() * heightOptions.length)];
            const floatingX = CANVAS_WIDTH + 50;
            floatingBoulders.push({
              x: floatingX,
              y: randomY,
              count: boulderCount,
              width: singleBoulderWidth * boulderCount,
              height: singleBoulderHeight,
            });
            bouldersSpawnedRef.current++;
            
            const penguinWidth = 50;
            const penguinHeight = 60;
            penguinsRef.current.push({
              baseX: floatingX + (singleBoulderWidth * boulderCount) / 2 - penguinWidth / 2,
              baseY: randomY - penguinHeight,
              offsetY: 0,
              jumpPhase: Math.random() * Math.PI * 2,
              width: penguinWidth,
              height: penguinHeight,
            });
          }
          
          // Spawn flying fish at Boulders Beach (same path as donuts)
          const fishes = fishRef.current;
          if (Date.now() - lastFishSpawnRef.current > 1200 + Math.random() * 800 && fishes.length < 4) {
            const fishSize = 30;
            const yPosition = 80 + Math.random() * (CANVAS_HEIGHT - 250);
            fishes.push({
              x: CANVAS_WIDTH + fishSize,
              y: yPosition,
              vx: -getSpeed() * 1.2,  // Same speed as donuts
              vy: (Math.random() - 0.5) * 0.8,  // Gentle wobble like donuts
              width: fishSize,
              height: fishSize * 0.7,
            });
            lastFishSpawnRef.current = Date.now();
          }
        }
      }
      
      // === KNYSNA STAGE SPAWNING ===
      if (currentStage.obstacleType === 'knysna' && !inTransitionRef.current) {
        // Spawn fish for points (middle of screen)
        const fishes = fishRef.current;
        if (Date.now() - lastFishSpawnRef.current > 1500 + Math.random() * 1000 && fishes.length < 4) {
          const fishSize = 30;
          // Spawn fish in the middle 60% of screen (avoiding sailboat and raincloud zones)
          const yPosition = CANVAS_HEIGHT * 0.25 + Math.random() * (CANVAS_HEIGHT * 0.50);
          fishes.push({
            x: CANVAS_WIDTH + fishSize,
            y: yPosition,
            vx: -getSpeed() * 1.2,
            vy: (Math.random() - 0.5) * 0.8,
            width: fishSize,
            height: fishSize * 0.7,
          });
          lastFishSpawnRef.current = Date.now();
        }
        
        // Spawn sailboats (bottom 20% of screen, random directions and speeds)
        const sailboats = sailboatsRef.current;
        if (Date.now() - lastSailboatSpawnRef.current > 2000 + Math.random() * 2000 && sailboats.length < 4) {
          const sailboatWidth = 204;  // 70% bigger than 120
          const sailboatHeight = 255; // 70% bigger than 150
          // Spawn between bottom 10% and 25% height from bottom
          const minY = CANVAS_HEIGHT * 0.75 - sailboatHeight;  // 25% from bottom
          const maxY = CANVAS_HEIGHT * 0.90 - sailboatHeight;  // 10% from bottom
          const yPosition = minY + Math.random() * (maxY - minY);
          // Random speed between -0.7 and +0.7 times base speed
          const speedMultiplier = (Math.random() * 1.4 - 0.7);  // -0.7 to +0.7
          const vx = getSpeed() * speedMultiplier;
          // Spawn from left or right depending on direction
          const startX = vx >= 0 ? -sailboatWidth : CANVAS_WIDTH + sailboatWidth;
          sailboats.push({
            x: startX,
            y: yPosition,
            vx: vx,
            width: sailboatWidth,
            height: sailboatHeight,
          });
          lastSailboatSpawnRef.current = Date.now();
        }
        
        // Spawn rainclouds (top 20% of screen with floating motion)
        const rainclouds = raincloudsRef.current;
        if (Date.now() - lastRaincloudSpawnRef.current > 3000 + Math.random() * 2000 && rainclouds.length < 3) {
          const cloudWidth = 100;
          const cloudHeight = 80;
          // Top portion of screen
          const minY = 30;
          const maxY = 120;  // Stay in top area
          const yPosition = minY + Math.random() * (maxY - minY);
          rainclouds.push({
            x: CANVAS_WIDTH + cloudWidth,
            y: yPosition,
            vx: -getSpeed() * 0.5,  // Slow horizontal
            vy: 0,
            baseY: yPosition,
            floatPhase: Math.random() * Math.PI * 2,  // Random starting phase
            width: cloudWidth,
            height: cloudHeight,
          });
          lastRaincloudSpawnRef.current = Date.now();
        }
      }
      
      // === TSITSIKAMMA STAGE SPAWNING ===
      if (currentStage.obstacleType === 'tsitsikamma' && !inTransitionRef.current) {
        // Spawn forest trees (ground-based, 10-60% height)
        const trees = forestTreesRef.current;
        if (Date.now() - lastTreeSpawnRef.current > 800 + Math.random() * 600 && trees.length < 6) {
          // Random height between 10% and 60% of screen
          const heightPercent = 0.10 + Math.random() * 0.50;
          const treeHeight = CANVAS_HEIGHT * heightPercent;
          const treeWidth = treeHeight * 1.2;  // Wider trees based on height
          trees.push({
            x: CANVAS_WIDTH + treeWidth,
            y: CANVAS_HEIGHT - treeHeight,  // Ground-based
            width: treeWidth,
            height: treeHeight,
          });
          lastTreeSpawnRef.current = Date.now();
        }
        
        // Spawn vervet monkeys (flying in arching patterns)
        const monkeys = vervetMonkeysRef.current;
        if (Date.now() - lastMonkeySpawnRef.current > 2000 + Math.random() * 2000 && monkeys.length < 3) {
          const monkeyWidth = 60;
          const monkeyHeight = 60;
          // Start in middle portion of screen
          const baseY = CANVAS_HEIGHT * 0.3 + Math.random() * (CANVAS_HEIGHT * 0.4);
          monkeys.push({
            x: CANVAS_WIDTH + monkeyWidth,
            y: baseY,
            vx: -getSpeed() * 1.3,  // Fast moving
            baseY: baseY,
            archPhase: 0,  // Start at beginning of arch
            archAmplitude: 80 + Math.random() * 60,  // 80-140px arch height
            width: monkeyWidth,
            height: monkeyHeight,
          });
          lastMonkeySpawnRef.current = Date.now();
        }
        
        // Spawn butterflies for points (like beetles, but 2x size)
        const butterflies = butterfliesRef.current;
        if (Date.now() - lastButterflySpawnRef.current > 1200 + Math.random() * 800 && butterflies.length < 5) {
          const butterflySize = 50;  // 2x beetle size (beetles are ~25)
          butterflies.push({
            x: CANVAS_WIDTH + butterflySize,
            y: 100 + Math.random() * (CANVAS_HEIGHT - 200),  // Avoid top/bottom
            vx: -getSpeed() * 1.2,
            vy: (Math.random() - 0.5) * 2,  // Random vertical wobble
            width: butterflySize,
            height: butterflySize * 0.8,
          });
          lastButterflySpawnRef.current = Date.now();
        }
      }
      
      // === KAROO STAGE SPAWNING ===
      if (currentStage.obstacleType === 'karoo' && !inTransitionRef.current) {
        // Spawn windmills (static ground obstacles - tall)
        const windmills = windmillsRef.current;
        if (Date.now() - lastWindmillSpawnRef.current > 2500 + Math.random() * 1500 && windmills.length < 3) {
          const windmillHeight = 250 + Math.random() * 100;  // Tall windmills
          const windmillWidth = windmillHeight * 0.4;
          windmills.push({
            x: CANVAS_WIDTH + windmillWidth,
            width: windmillWidth,
            height: windmillHeight,
          });
          lastWindmillSpawnRef.current = Date.now();
        }
        
        // Spawn ostriches (ground obstacles - smaller than windmills)
        const ostriches = ostrichesRef.current;
        if (Date.now() - lastOstrichSpawnRef.current > 1500 + Math.random() * 1000 && ostriches.length < 4) {
          const ostrichHeight = 100 + Math.random() * 40;
          const ostrichWidth = ostrichHeight * 0.8;
          ostriches.push({
            x: CANVAS_WIDTH + ostrichWidth,
            width: ostrichWidth,
            height: ostrichHeight,
          });
          lastOstrichSpawnRef.current = Date.now();
        }
        
        // Spawn ostrich eggs (flying in HUGE slow arcs with random horizontal drift)
        const eggs = ostrichEggsRef.current;
        if (Date.now() - lastEggSpawnRef.current > 3000 + Math.random() * 2500 && eggs.length < 3) {
          const eggSize = 45;
          const baseY = CANVAS_HEIGHT * 0.4 + Math.random() * (CANVAS_HEIGHT * 0.3);
          eggs.push({
            x: CANVAS_WIDTH + eggSize,
            y: baseY,
            vx: -getSpeed() * 0.5,  // Very slow horizontal movement
            baseY: baseY,
            archPhase: Math.random() * Math.PI,  // Random starting phase
            archAmplitude: 150 + Math.random() * 100,  // Huge 150-250px arcs!
            width: eggSize,
            height: eggSize * 1.2,  // Slightly oval
            horizontalDrift: (Math.random() - 0.5) * 0.8,  // Random horizontal drift factor
          });
          lastEggSpawnRef.current = Date.now();
        }
        
        // Spawn flying lambchops (collectibles - same as donuts)
        if (Date.now() - lastLambchopSpawnRef.current > 800 + Math.random() * 600 && lambchopsRef.current.length < 5) {
          spawnLambchop();
          lastLambchopSpawnRef.current = Date.now();
        }
      }
      
      // === DRAKENSBERG STAGE SPAWNING ===
      if (currentStage.obstacleType === 'drakensberg' && !inTransitionRef.current) {
        // Delay obstacle spawning for first 3 seconds (give player time to adjust)
        const drakensbergGracePeriod = stageDistanceRef.current < 600;  // ~3 seconds at normal speed
        
        // Spawn high rocks (triangular obstacles)
        const rocks = drakensbergRocksRef.current;
        if (!drakensbergGracePeriod && Date.now() - lastRockSpawnRef.current > 2000 + Math.random() * 1500 && rocks.length < 4) {
          const rockHeight = 180 + Math.random() * 120;  // High rocks
          const rockWidth = rockHeight * 0.8;  // Roughly triangular proportions
          rocks.push({
            x: CANVAS_WIDTH + rockWidth,
            y: CANVAS_HEIGHT - 100 - rockHeight,  // Base at floor level (100px floor)
            width: rockWidth,
            height: rockHeight,
            scored: false,
          });
          lastRockSpawnRef.current = Date.now();
        }
        
        // Spawn eagles (soaring slowly right to left)
        const eagles = eaglesRef.current;
        if (!drakensbergGracePeriod && Date.now() - lastEagleSpawnRef.current > 3500 + Math.random() * 2000 && eagles.length < 2) {
          const eagleHeight = 60 + Math.random() * 20;
          const eagleWidth = eagleHeight * 2;  // Eagles have wide wingspan
          eagles.push({
            x: CANVAS_WIDTH + eagleWidth,
            y: 100 + Math.random() * (CANVAS_HEIGHT * 0.4),  // Upper portion of screen
            width: eagleWidth,
            height: eagleHeight,
          });
          lastEagleSpawnRef.current = Date.now();
        }
        
        // Spawn klipspringers (jumping in arches left to right)
        const klipspringers = klipspringersRef.current;
        if (!drakensbergGracePeriod && Date.now() - lastKlipspringerSpawnRef.current > 2500 + Math.random() * 1500 && klipspringers.length < 3) {
          const klipHeight = 110 + Math.random() * 30;  // Bigger klipspringers
          const klipWidth = klipHeight * 0.6;  // Slightly wider ratio
          const startX = -klipWidth;  // Start from left side
          const startY = CANVAS_HEIGHT - 100 - klipHeight;  // Start at ground level (100px floor)
          klipspringers.push({
            x: startX,
            y: startY,
            width: klipWidth,
            height: klipHeight,
            startX: startX,
            startY: startY,
            angle: 0,  // Starting angle for arc motion
            direction: 1,  // Moving left to right
          });
          lastKlipspringerSpawnRef.current = Date.now();
        }
      }
      
      // === GOLDEN GATE STAGE SPAWNING ===
      if (currentStage.obstacleType === 'goldengate' && !inTransitionRef.current) {
        const rocks = goldenGateRocksRef.current;
        // Spawn red rock obstacles 3x more frequently with varied sizes
        // Only ~25% carry lizards
        if (Date.now() - lastGoldenGateRockSpawnRef.current > 700 + Math.random() * 400 && rocks.length < 12) {
          // Much more varied rock sizes: 80px to 280px tall
          const rockHeight = 80 + Math.random() * 200;
          // Width varies 100-150% of height (some much wider)
          const rockWidth = rockHeight * (1.0 + Math.random() * 0.5);
          const hasLizard = Math.random() < 0.25;  // Only 25% chance to have a lizard on top
          rocks.push({
            x: CANVAS_WIDTH + rockWidth,
            y: CANVAS_HEIGHT - 10 - rockHeight,  // 90px lower (was -100, now -10)
            width: rockWidth,
            height: rockHeight,
            hasLizard: hasLizard,
            lizardCollected: false,
          });
          lastGoldenGateRockSpawnRef.current = Date.now();
        }
        
        // Spawn flying loose rocks (same path as shopping bags/donuts) - deadly obstacles
        // Grace period: don't spawn until player has traveled 800 distance units (~4 seconds)
        const flyingRocks = flyingRocksRef.current;
        if (stageDistanceRef.current > 800 && Date.now() - lastFlyingRockSpawnRef.current > 1800 + Math.random() * 1200 && flyingRocks.length < 5) {
          const rockSize = 50 + Math.random() * 30;  // 50-80px size
          const yPosition = 80 + Math.random() * (CANVAS_HEIGHT - 250);
          flyingRocks.push({
            x: CANVAS_WIDTH + rockSize,
            y: yPosition,
            vx: -currentSpeed * 1.2,  // Same speed as donuts
            vy: (Math.random() - 0.5) * 0.8,  // Wobble
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.1,
            width: rockSize,
            height: rockSize,
          });
          lastFlyingRockSpawnRef.current = Date.now();
        }
      }
      
      // Track distance for distance-based stages
      if (currentStage.type === 'distance') {
        stageDistanceRef.current += currentSpeed;
        if (stageDistanceRef.current >= currentStage.threshold) {
          advanceToNextStage();
          stageDistanceRef.current = 0;
          bouldersRef.current = [];
          floatingBouldersRef.current = [];
          penguinsRef.current = [];
          fishRef.current = [];
          sailboatsRef.current = [];
          raincloudsRef.current = [];
          forestTreesRef.current = [];
          vervetMonkeysRef.current = [];
          butterfliesRef.current = [];
          windmillsRef.current = [];
          ostrichesRef.current = [];
          ostrichEggsRef.current = [];
          lambchopsRef.current = [];
          drakensbergRocksRef.current = [];
          eaglesRef.current = [];
          klipspringersRef.current = [];
          goldenGateRocksRef.current = [];
          flyingRocksRef.current = [];
        }
      }
      
      const boulders = bouldersRef.current;
      for (let i = boulders.length - 1; i >= 0; i--) {
        boulders[i].x -= currentSpeed;
        if (boulders[i].x + boulders[i].width < 0) {
          boulders.splice(i, 1);
          if (currentStage.obstacleType === 'boulders') {
            const pointsEarned = currentStage.pointsPerObstacle;
            scoreRef.current += pointsEarned;
            setScore(scoreRef.current);
            playHadedaSound(500, 0.3);
            
            if (checkStageProgress(pointsEarned)) {
              advanceToNextStage();
              bouldersRef.current = [];
              floatingBouldersRef.current = [];
              wallCountRef.current = 0;
              wallsNeededRef.current = 2 + Math.floor(Math.random() * 4);
              stageMountainRef.current = null;
            }
          }
        }
      }
      
      const floatingBoulders = floatingBouldersRef.current;
      const penguins = penguinsRef.current;
      for (let i = floatingBoulders.length - 1; i >= 0; i--) {
        floatingBoulders[i].x -= currentSpeed;
        if (penguins[i]) {
          penguins[i].baseX -= currentSpeed;
          penguins[i].jumpPhase += 0.02;  // 2x slower jumping
          penguins[i].offsetY = Math.sin(penguins[i].jumpPhase) * 300;  // 2x higher jump (300px)
        }
        if (floatingBoulders[i].x + floatingBoulders[i].width < 0) {
          floatingBoulders.splice(i, 1);
          if (penguins[i]) {
            penguins.splice(i, 1);
          }
        }
      }
      
      if (stageMountainRef.current && !inTransitionRef.current) {
        stageMountainRef.current.x -= currentSpeed;
        if (!stageMountainRef.current.scored && stageMountainRef.current.x + stageMountainRef.current.width < bird.x) {
          stageMountainRef.current.scored = true;
          const pointsEarned = currentStage.pointsPerObstacle;
          scoreRef.current += pointsEarned;
          setScore(scoreRef.current);
          playHadedaSound(800, 0.5);
          
          if (checkStageProgress(pointsEarned)) {
            advanceToNextStage();
            stageMountainRef.current = null;
          }
        }
        if (stageMountainRef.current && stageMountainRef.current.x + stageMountainRef.current.width < 0) {
          stageMountainRef.current = null;
        }
      }
      
      // Update waterfronts (back to back)
      if (!inTransitionRef.current) {
        const waterfronts = waterfrontsRef.current;
        for (let i = waterfronts.length - 1; i >= 0; i--) {
          const wf = waterfronts[i];
          wf.x -= currentSpeed;
          if (!wf.scored && wf.x + wf.width < bird.x) {
            wf.scored = true;
            const pointsEarned = currentStage.pointsPerObstacle;
            scoreRef.current += pointsEarned;
            setScore(scoreRef.current);
            playHadedaSound(800, 0.5);
            
            if (checkStageProgress(pointsEarned)) {
              advanceToNextStage();
              waterfrontsRef.current = [];
              flyingBagsRef.current = [];
              flyingDonutsRef.current = [];
              break;
            }
          }
          if (wf.x + wf.width < 0) {
            waterfronts.splice(i, 1);
          }
        }
      }
      
      // Update flying bags
      const flyingBags = flyingBagsRef.current;
      for (let i = flyingBags.length - 1; i >= 0; i--) {
        flyingBags[i].x += flyingBags[i].vx;
        flyingBags[i].y += flyingBags[i].vy;
        flyingBags[i].rotation += flyingBags[i].rotationSpeed;
        // Slight vertical oscillation
        flyingBags[i].vy += (Math.random() - 0.5) * 0.02;
        flyingBags[i].vy = Math.max(-1, Math.min(1, flyingBags[i].vy));
        // Keep in bounds
        if (flyingBags[i].y < 30) flyingBags[i].vy = Math.abs(flyingBags[i].vy);
        if (flyingBags[i].y > CANVAS_HEIGHT - 100) flyingBags[i].vy = -Math.abs(flyingBags[i].vy);
        // Remove if off screen
        if (flyingBags[i].x + flyingBags[i].width < 0) {
          flyingBags.splice(i, 1);
        }
      }
      
      // Update flying donuts
      const flyingDonuts = flyingDonutsRef.current;
      for (let i = flyingDonuts.length - 1; i >= 0; i--) {
        flyingDonuts[i].x += flyingDonuts[i].vx;
        flyingDonuts[i].y += flyingDonuts[i].vy;
        flyingDonuts[i].rotation += flyingDonuts[i].rotationSpeed;
        // Gentle floating motion
        flyingDonuts[i].vy += (Math.random() - 0.5) * 0.03;
        flyingDonuts[i].vy = Math.max(-1.2, Math.min(1.2, flyingDonuts[i].vy));
        // Keep in bounds
        if (flyingDonuts[i].y < 50) flyingDonuts[i].vy = Math.abs(flyingDonuts[i].vy);
        if (flyingDonuts[i].y > CANVAS_HEIGHT - 120) flyingDonuts[i].vy = -Math.abs(flyingDonuts[i].vy);
        // Remove if off screen or collected
        if (flyingDonuts[i].x + flyingDonuts[i].width < 0 || flyingDonuts[i].collected) {
          flyingDonuts.splice(i, 1);
        }
      }

      // Update lambchops (same movement as donuts)
      const lambchops = lambchopsRef.current;
      for (let i = lambchops.length - 1; i >= 0; i--) {
        lambchops[i].x += lambchops[i].vx;
        lambchops[i].y += lambchops[i].vy;
        lambchops[i].rotation += lambchops[i].rotationSpeed;
        // Gentle random wobble like donuts
        lambchops[i].vy += (Math.random() - 0.5) * 0.03;
        lambchops[i].vy = Math.max(-1.2, Math.min(1.2, lambchops[i].vy));
        // Bounce off top and bottom like donuts
        if (lambchops[i].y < 50) lambchops[i].vy = Math.abs(lambchops[i].vy);
        if (lambchops[i].y > CANVAS_HEIGHT - 120) lambchops[i].vy = -Math.abs(lambchops[i].vy);
        // Remove if off screen or collected
        if (lambchops[i].x + lambchops[i].width < 0 || lambchops[i].collected) {
          lambchops.splice(i, 1);
        }
      }

      // Update flying rocks (same movement as donuts - deadly obstacles)
      const flyingRocks = flyingRocksRef.current;
      for (let i = flyingRocks.length - 1; i >= 0; i--) {
        flyingRocks[i].x += flyingRocks[i].vx;
        flyingRocks[i].y += flyingRocks[i].vy;
        flyingRocks[i].rotation += flyingRocks[i].rotationSpeed;
        // Gentle random wobble like donuts
        flyingRocks[i].vy += (Math.random() - 0.5) * 0.03;
        flyingRocks[i].vy = Math.max(-1.2, Math.min(1.2, flyingRocks[i].vy));
        // Bounce off top and bottom
        if (flyingRocks[i].y < 50) flyingRocks[i].vy = Math.abs(flyingRocks[i].vy);
        if (flyingRocks[i].y > CANVAS_HEIGHT - 150) flyingRocks[i].vy = -Math.abs(flyingRocks[i].vy);
        // Remove if off screen
        if (flyingRocks[i].x + flyingRocks[i].width < 0) {
          flyingRocks.splice(i, 1);
        }
      }

      for (let i = walls.length - 1; i >= 0; i--) {
        walls[i].x -= currentSpeed;
        
        if (!walls[i].scored && walls[i].x + walls[i].width < bird.x) {
          walls[i].scored = true;
          const pointsEarned = currentStage.pointsPerObstacle;
          scoreRef.current += pointsEarned;
          setScore(scoreRef.current);
          playHadedaSound(500, 0.3);
          
          // Tutorial level: every 8 obstacles change bg color and spawn butterflies
          if (currentStage.level === 1 && scoreRef.current % 8 === 0) {
            // Shift background hue slightly
            tutorialBgHueRef.current = (tutorialBgHueRef.current + 15) % 360;
            
            // Spawn butterflies for collection
            for (let b = 0; b < 3; b++) {
              butterfliesRef.current.push({
                x: CANVAS_WIDTH + (b * 80),
                y: 100 + Math.random() * (CANVAS_HEIGHT - 250),
                vx: -getSpeed() * 0.8,
                vy: (Math.random() - 0.5) * 2,
                width: 30,
                height: 25,
              });
            }
          }
          
          if (checkStageProgress(pointsEarned)) {
            advanceToNextStage();
            wallsRef.current = [];
            obstaclesRef.current = [];
            floorDecorRef.current = [];
            wallCountRef.current = 0;
            stageMountainRef.current = null;
          }
        }
        
        if (walls[i].x + walls[i].width < 0) {
          walls.splice(i, 1);
        }
      }

      for (let i = obstacles.length - 1; i >= 0; i--) {
        obstacles[i].x -= currentSpeed;
        
        if (!obstacles[i].scored && obstacles[i].x + obstacles[i].width < bird.x) {
          obstacles[i].scored = true;
          const pointsEarned = currentStage.pointsPerObstacle;
          scoreRef.current += pointsEarned;
          setScore(scoreRef.current);
          playHadedaSound(500, 0.3);
          
          if (checkStageProgress(pointsEarned)) {
            advanceToNextStage();
            obstaclesRef.current = [];
            floorDecorRef.current = [];
            kotasRef.current = [];  // Clear flying kotas when leaving township
            powerLinesRef.current = [];  // Clear power lines
            stageMountainRef.current = null;
          }
        }
        
        if (obstacles[i].x + obstacles[i].width < 0) {
          obstacles.splice(i, 1);
        }
      }
      
      const floorDecor = floorDecorRef.current;
      for (let i = floorDecor.length - 1; i >= 0; i--) {
        floorDecor[i].x -= currentSpeed;
        if (floorDecor[i].x + floorDecor[i].width < 0) {
          floorDecor.splice(i, 1);
        }
      }
      
      const beetles = beetlesRef.current;
      const beetleSize = Math.floor(bird.width * 0.2);
      
      if (levelRef.current === 1 && scoreRef.current - lastBeetleSpawnRef.current >= 3 && beetles.length < 10) {
        if (!beetleMessageShownRef.current) {
          beetleMessageShownRef.current = true;
          beetleMessageTimeRef.current = Date.now();
        }
        const dir = Math.random() < 0.5 ? 1 : -1;
        beetles.push({
          x: CANVAS_WIDTH + 50,
          y: 100 + Math.random() * (CANVAS_HEIGHT - 250),
          vx: -(0.3 + Math.random() * 0.3),
          vy: dir * (0.2 + Math.random() * 0.3),
          width: beetleSize,
          height: beetleSize,
        });
        lastBeetleSpawnRef.current = scoreRef.current;
      }
      
      for (let i = beetles.length - 1; i >= 0; i--) {
        const beetle = beetles[i];
        beetle.x += beetle.vx - currentSpeed * 0.3;
        beetle.y += beetle.vy;
        
        if (beetle.y < 30 || beetle.y + beetle.height > CANVAS_HEIGHT - 50) {
          beetle.vy *= -1;
        }
        
        for (const wall of walls) {
          if (beetle.x + beetle.width > wall.x - 30 && beetle.x < wall.x + wall.width + 30) {
            if (beetle.y < wall.gapY || beetle.y + beetle.height > wall.gapY + wall.gapHeight) {
              beetle.vy *= -1;
              beetle.y += beetle.vy * 5;
            }
          }
        }
        
        for (const obs of obstacles) {
          const obsTop = CANVAS_HEIGHT - 20 - obs.height;
          if (beetle.x + beetle.width > obs.x - 30 && beetle.x < obs.x + obs.width + 30) {
            if (beetle.y + beetle.height > obsTop - 20) {
              beetle.vy = -Math.abs(beetle.vy);
              beetle.y = obsTop - beetle.height - 25;
            }
          }
        }
        
        for (const decor of floorDecor) {
          if (decor.type === 'spaza') {
            const decorTop = CANVAS_HEIGHT - 20 - decor.height;
            if (beetle.x + beetle.width > decor.x - 20 && beetle.x < decor.x + decor.width + 20) {
              if (beetle.y + beetle.height > decorTop - 15) {
                beetle.vy = -Math.abs(beetle.vy);
                beetle.y = decorTop - beetle.height - 20;
              }
            }
          }
        }
        
        const birdCenterX = bird.x + bird.width / 2;
        const birdCenterY = bird.y + bird.height / 2;
        const beetleCenterX = beetle.x + beetle.width / 2;
        const beetleCenterY = beetle.y + beetle.height / 2;
        const dist = Math.sqrt((birdCenterX - beetleCenterX) ** 2 + (birdCenterY - beetleCenterY) ** 2);
        
        if (dist < (bird.width + beetle.width) / 2.5) {
          beetles.splice(i, 1);
          scoreRef.current += 1;
          setScore(scoreRef.current);
          playCollectSound(); // 8-bit collect sound
          
          for (let s = 0; s < 8; s++) {
            const angle = (s / 8) * Math.PI * 2;
            starsRef.current.push({
              x: beetleCenterX,
              y: beetleCenterY,
              vx: Math.cos(angle) * 2,
              vy: Math.sin(angle) * 2,
              life: 30,
              size: 4 + Math.random() * 4,
            });
          }
          continue;
        }
        
        if (beetle.x + beetle.width < 0) {
          beetles.splice(i, 1);
        }
      }
      
      const kotas = kotasRef.current;
      for (let i = kotas.length - 1; i >= 0; i--) {
        const kota = kotas[i];
        kota.x += kota.vx;
        kota.y += kota.vy;
        
        // Gentle random wobble like donuts
        kota.vy += (Math.random() - 0.5) * 0.03;
        kota.vy = Math.max(-1.2, Math.min(1.2, kota.vy));
        
        // Bounce off top and bottom like donuts
        if (kota.y < 50) kota.vy = Math.abs(kota.vy);
        if (kota.y > CANVAS_HEIGHT - 120) kota.vy = -Math.abs(kota.vy);
        
        if (kota.x + kota.width < 0) {
          kotas.splice(i, 1);
          continue;
        }
        
        const birdCenterX = bird.x + bird.width / 2;
        const birdCenterY = bird.y + bird.height / 2;
        const kotaCenterX = kota.x + kota.width / 2;
        const kotaCenterY = kota.y + kota.height / 2;
        const dist = Math.sqrt((birdCenterX - kotaCenterX) ** 2 + (birdCenterY - kotaCenterY) ** 2);
        
        if (dist < (bird.width + kota.width) / 2.5) {
          kotas.splice(i, 1);
          scoreRef.current += 2;
          setScore(scoreRef.current);
          playCollectSound(); // 8-bit collect sound
          
          for (let j = 0; j < 12; j++) {
            const angle = (j / 12) * Math.PI * 2;
            const speed = 3 + Math.random() * 3;
            starsRef.current.push({
              x: kotaCenterX,
              y: kotaCenterY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 30,
              size: 4 + Math.random() * 4,
              color: ['#FFD700', '#FFA500', '#FF6B35', '#FFFF00'][Math.floor(Math.random() * 4)],
            });
          }
        }
      }
      
      const stars = starsRef.current;
      for (let i = stars.length - 1; i >= 0; i--) {
        stars[i].x += stars[i].vx;
        stars[i].y += stars[i].vy;
        stars[i].life -= 1;
        if (stars[i].life <= 0) {
          stars.splice(i, 1);
        }
      }
      
      // Update fish (same movement as donuts)
      const fishes = fishRef.current;
      for (let i = fishes.length - 1; i >= 0; i--) {
        const fish = fishes[i];
        fish.x += fish.vx;
        fish.y += fish.vy;
        
        // Gentle random wobble like donuts
        fish.vy += (Math.random() - 0.5) * 0.03;
        fish.vy = Math.max(-1.2, Math.min(1.2, fish.vy));
        
        // Bounce off top and bottom like donuts
        if (fish.y < 50) fish.vy = Math.abs(fish.vy);
        if (fish.y > CANVAS_HEIGHT - 120) fish.vy = -Math.abs(fish.vy);
        
        // Remove if off screen
        if (fish.x + fish.width < 0) {
          fishes.splice(i, 1);
          continue;
        }
        
        // Check collision with bird
        const birdCenterX = bird.x + bird.width / 2;
        const birdCenterY = bird.y + bird.height / 2;
        const fishCenterX = fish.x + fish.width / 2;
        const fishCenterY = fish.y + fish.height / 2;
        const dist = Math.sqrt((birdCenterX - fishCenterX) ** 2 + (birdCenterY - fishCenterY) ** 2);
        
        if (dist < (bird.width + fish.width) / 2.5) {
          fishes.splice(i, 1);
          // For Knysna, fish are worth pointsPerObstacle and trigger stage progress
          if (currentStage.obstacleType === 'knysna') {
            const pointsEarned = currentStage.pointsPerObstacle;
            scoreRef.current += pointsEarned;
            setScore(scoreRef.current);
            stageScoreRef.current += pointsEarned;
            setStageScore(stageScoreRef.current);
            playCollectSound(); // 8-bit collect sound
            if (checkStageProgress(pointsEarned)) {
              advanceToNextStage();
              fishRef.current = [];
              sailboatsRef.current = [];
              raincloudsRef.current = [];
              forestTreesRef.current = [];
              vervetMonkeysRef.current = [];
            }
          } else {
            scoreRef.current += 3;  // Fish worth 3 points at Boulders Beach
            setScore(scoreRef.current);
            playCollectSound(); // 8-bit collect sound
          }
          
          // Sparkle effect
          for (let j = 0; j < 10; j++) {
            const angle = (j / 10) * Math.PI * 2;
            const speed = 2 + Math.random() * 2;
            starsRef.current.push({
              x: fishCenterX,
              y: fishCenterY,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              life: 25,
              size: 3 + Math.random() * 3,
              color: ['#00CED1', '#40E0D0', '#48D1CC', '#7FFFD4'][Math.floor(Math.random() * 4)],
            });
          }
        }
      }
      
      // === KNYSNA SAILBOAT AND RAINCLOUD MOVEMENT ===
      if (currentStage.obstacleType === 'knysna' && !inTransitionRef.current) {
        // Update ocean floor scroll
        oceanFloorOffsetRef.current += currentSpeed;
        
        // Check collision with ocean floor
        const oceanHeight = 80;
        const oceanY = CANVAS_HEIGHT - oceanHeight;
        if (bird.y + bird.height > oceanY + 10) {  // Small buffer for visual overlap
          console.error('GAME OVER - OCEAN COLLISION');
          setDeathReason("Splashed into the ocean!");
          gameOverRef.current = true;
          setGameOver(true);
          playHadedaSound(2000, 1.0, true);
          return;
        }
        
        // Update sailboats
        const sailboats = sailboatsRef.current;
        for (let i = sailboats.length - 1; i >= 0; i--) {
          const sailboat = sailboats[i];
          sailboat.x += sailboat.vx;
          
          // Remove if off screen (either side, depending on direction)
          if (sailboat.x + sailboat.width < -50 || sailboat.x > CANVAS_WIDTH + 50) {
            sailboats.splice(i, 1);
            continue;
          }
          
          // Triangular collision detection with bird
          // Triangle points: top-center (mast), bottom-left, bottom-right
          const triTop = { x: sailboat.x + sailboat.width / 2, y: sailboat.y + 20 };
          const triBottomLeft = { x: sailboat.x + 20, y: sailboat.y + sailboat.height - 10 };
          const triBottomRight = { x: sailboat.x + sailboat.width - 20, y: sailboat.y + sailboat.height - 10 };
          
          // Check if bird center is inside the triangle
          const birdCenterX = bird.x + bird.width / 2;
          const birdCenterY = bird.y + bird.height / 2;
          
          // Point-in-triangle test using barycentric coordinates
          const sign = (p1x: number, p1y: number, p2x: number, p2y: number, p3x: number, p3y: number) => {
            return (p1x - p3x) * (p2y - p3y) - (p2x - p3x) * (p1y - p3y);
          };
          
          const d1 = sign(birdCenterX, birdCenterY, triTop.x, triTop.y, triBottomLeft.x, triBottomLeft.y);
          const d2 = sign(birdCenterX, birdCenterY, triBottomLeft.x, triBottomLeft.y, triBottomRight.x, triBottomRight.y);
          const d3 = sign(birdCenterX, birdCenterY, triBottomRight.x, triBottomRight.y, triTop.x, triTop.y);
          
          const hasNeg = (d1 < 0) || (d2 < 0) || (d3 < 0);
          const hasPos = (d1 > 0) || (d2 > 0) || (d3 > 0);
          const isInsideTriangle = !(hasNeg && hasPos);
          
          if (isInsideTriangle) {
            console.error('GAME OVER - SAILBOAT COLLISION');
            setDeathReason("Crashed into a sailboat!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Update rainclouds with floating motion
        const rainclouds = raincloudsRef.current;
        for (let i = rainclouds.length - 1; i >= 0; i--) {
          const cloud = rainclouds[i];
          cloud.x += cloud.vx;
          cloud.floatPhase += 0.02;  // Slow floating
          cloud.y = cloud.baseY + Math.sin(cloud.floatPhase) * 15;  // Float up/down 15px
          
          // Remove if off screen
          if (cloud.x + cloud.width < 0) {
            rainclouds.splice(i, 1);
            continue;
          }
          
          // Collision detection with bird
          const birdPadding = 8;
          if (bird.x + bird.width - birdPadding > cloud.x + 15 &&
              bird.x + birdPadding < cloud.x + cloud.width - 15 &&
              bird.y + bird.height - birdPadding > cloud.y + 5 &&
              bird.y + birdPadding < cloud.y + cloud.height - 30) {  // Exclude rain part
            console.error('GAME OVER - RAINCLOUD COLLISION');
            setDeathReason("Got caught in the rain!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      // === TSITSIKAMMA TREE AND MONKEY MOVEMENT ===
      if (currentStage.obstacleType === 'tsitsikamma' && !inTransitionRef.current) {
        // Update forest trees
        const trees = forestTreesRef.current;
        for (let i = trees.length - 1; i >= 0; i--) {
          const tree = trees[i];
          tree.x -= currentSpeed;
          
          // Remove if off screen
          if (tree.x + tree.width < 0) {
            trees.splice(i, 1);
            continue;
          }
          
          // Rectangular collision with tree (using tree canopy area - top 70%)
          const birdPadding = 10;
          const canopyTop = tree.y;
          const canopyHeight = tree.height * 0.7;
          const canopyLeft = tree.x + tree.width * 0.1;
          const canopyRight = tree.x + tree.width * 0.9;
          
          if (bird.x + bird.width - birdPadding > canopyLeft &&
              bird.x + birdPadding < canopyRight &&
              bird.y + bird.height - birdPadding > canopyTop &&
              bird.y + birdPadding < canopyTop + canopyHeight) {
            console.error('GAME OVER - TREE COLLISION');
            setDeathReason("Crashed into a Tsitsikamma tree!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Update vervet monkeys with arching motion
        const monkeys = vervetMonkeysRef.current;
        for (let i = monkeys.length - 1; i >= 0; i--) {
          const monkey = monkeys[i];
          monkey.x += monkey.vx;
          monkey.archPhase += 0.04;  // Speed of arch
          // Sinusoidal arch: negative sin goes up first, then down
          monkey.y = monkey.baseY - Math.sin(monkey.archPhase) * monkey.archAmplitude;
          
          // Remove if off screen
          if (monkey.x + monkey.width < 0) {
            monkeys.splice(i, 1);
            continue;
          }
          
          // Collision detection with bird
          const birdPadding = 8;
          if (bird.x + bird.width - birdPadding > monkey.x + 5 &&
              bird.x + birdPadding < monkey.x + monkey.width - 5 &&
              bird.y + bird.height - birdPadding > monkey.y + 5 &&
              bird.y + birdPadding < monkey.y + monkey.height - 5) {
            console.error('GAME OVER - MONKEY COLLISION');
            setDeathReason("Attacked by a vervet monkey!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Update butterflies (like beetles) and check collection
        const butterflies = butterfliesRef.current;
        for (let i = butterflies.length - 1; i >= 0; i--) {
          const butterfly = butterflies[i];
          butterfly.x += butterfly.vx;
          butterfly.vy += (Math.random() - 0.5) * 0.3;  // Random wobble
          butterfly.vy = Math.max(-2, Math.min(2, butterfly.vy));  // Clamp
          butterfly.y += butterfly.vy;
          // Keep in bounds
          butterfly.y = Math.max(50, Math.min(CANVAS_HEIGHT - 100, butterfly.y));
          
          // Remove if off screen
          if (butterfly.x + butterfly.width < 0) {
            butterflies.splice(i, 1);
            continue;
          }
          
          // Collection detection with bird
          if (bird.x + bird.width > butterfly.x + 5 &&
              bird.x < butterfly.x + butterfly.width - 5 &&
              bird.y + bird.height > butterfly.y + 5 &&
              bird.y < butterfly.y + butterfly.height - 5) {
            butterflies.splice(i, 1);
            scoreRef.current += 1;
            setScore(scoreRef.current);
            stageScoreRef.current += 1;
            setStageScore(stageScoreRef.current);
            playCollectSound(); // 8-bit collect sound
          }
        }
      }
      
      // === STORMSRIVER BUTTERFLY MOVEMENT ===
      if (currentStage.obstacleType === 'stormsriver' && !inTransitionRef.current) {
        const butterflies = butterfliesRef.current;
        for (let i = butterflies.length - 1; i >= 0; i--) {
          const butterfly = butterflies[i];
          butterfly.x += butterfly.vx;
          butterfly.vy += (Math.random() - 0.5) * 0.3;  // Random wobble
          butterfly.vy = Math.max(-2, Math.min(2, butterfly.vy));  // Clamp
          butterfly.y += butterfly.vy;
          // Keep in bounds
          butterfly.y = Math.max(50, Math.min(CANVAS_HEIGHT - 100, butterfly.y));
          
          // Remove if off screen
          if (butterfly.x + butterfly.width < 0) {
            butterflies.splice(i, 1);
            continue;
          }
          
          // Collection detection with bird
          if (bird.x + bird.width > butterfly.x + 5 &&
              bird.x < butterfly.x + butterfly.width - 5 &&
              bird.y + bird.height > butterfly.y + 5 &&
              bird.y < butterfly.y + butterfly.height - 5) {
            butterflies.splice(i, 1);
            scoreRef.current += 1;
            setScore(scoreRef.current);
            stageScoreRef.current += 1;
            setStageScore(stageScoreRef.current);
            playCollectSound(); // 8-bit collect sound
          }
        }
      }
      
      // === TUTORIAL BUTTERFLY MOVEMENT ===
      if (currentStage.level === 1 && !inTransitionRef.current) {
        const butterflies = butterfliesRef.current;
        for (let i = butterflies.length - 1; i >= 0; i--) {
          const butterfly = butterflies[i];
          butterfly.x += butterfly.vx;
          butterfly.vy += (Math.random() - 0.5) * 0.3;
          butterfly.vy = Math.max(-2, Math.min(2, butterfly.vy));
          butterfly.y += butterfly.vy;
          butterfly.y = Math.max(50, Math.min(CANVAS_HEIGHT - 100, butterfly.y));
          
          if (butterfly.x + butterfly.width < 0) {
            butterflies.splice(i, 1);
            continue;
          }
          
          // Collection detection
          if (bird.x + bird.width > butterfly.x + 5 &&
              bird.x < butterfly.x + butterfly.width - 5 &&
              bird.y + bird.height > butterfly.y + 5 &&
              bird.y < butterfly.y + butterfly.height - 5) {
            butterflies.splice(i, 1);
            scoreRef.current += 1;
            setScore(scoreRef.current);
            playCollectSound();
          }
        }
      }
      
      // === GLOBAL BUTTERFLY CLEANUP (for any stray butterflies in non-butterfly scenes) ===
      // This ensures any butterflies that weren't cleared still move off screen
      const butterflyScenes = ['tsitsikamma', 'stormsriver', 'walls', 'drakensberg'];
      if (!butterflyScenes.includes(currentStage.obstacleType) && currentStage.level > 1) {
        const butterflies = butterfliesRef.current;
        for (let i = butterflies.length - 1; i >= 0; i--) {
          const butterfly = butterflies[i];
          butterfly.x -= currentSpeed * 1.5;  // Move off screen
          if (butterfly.x + butterfly.width < 0) {
            butterflies.splice(i, 1);
          }
        }
      }
      
      // === KAROO MOVEMENT AND COLLISION ===
      if (currentStage.obstacleType === 'karoo' && !inTransitionRef.current) {
        // Move windmills
        const windmills = windmillsRef.current;
        for (let i = windmills.length - 1; i >= 0; i--) {
          const windmill = windmills[i];
          windmill.x -= currentSpeed;
          
          if (windmill.x + windmill.width < 0) {
            windmills.splice(i, 1);
            continue;
          }
          
          // Collision detection (windmill is ground-based)
          const windmillY = CANVAS_HEIGHT - 20 - windmill.height;
          const birdPadding = 10;
          if (bird.x + bird.width - birdPadding > windmill.x + windmill.width * 0.3 &&
              bird.x + birdPadding < windmill.x + windmill.width * 0.7 &&
              bird.y + bird.height - birdPadding > windmillY + 20) {
            console.error('GAME OVER - WINDMILL COLLISION');
            setDeathReason("Crashed into a windmill!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Move ostriches
        const ostriches = ostrichesRef.current;
        for (let i = ostriches.length - 1; i >= 0; i--) {
          const ostrich = ostriches[i];
          ostrich.x -= currentSpeed;
          
          if (ostrich.x + ostrich.width < 0) {
            ostriches.splice(i, 1);
            continue;
          }
          
          // Collision detection (ostrich is ground-based)
          const ostrichY = CANVAS_HEIGHT - 20 - ostrich.height;
          const birdPadding = 8;
          if (bird.x + bird.width - birdPadding > ostrich.x + 10 &&
              bird.x + birdPadding < ostrich.x + ostrich.width - 10 &&
              bird.y + bird.height - birdPadding > ostrichY + 15) {
            console.error('GAME OVER - OSTRICH COLLISION');
            setDeathReason("Got kicked by an ostrich!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Move ostrich eggs (HUGE slow arcing flight with random horizontal drift)
        const eggs = ostrichEggsRef.current;
        for (let i = eggs.length - 1; i >= 0; i--) {
          const egg = eggs[i];
          egg.x += egg.vx;
          egg.archPhase += 0.015;  // Very slow arc movement
          // Random horizontal drift based on egg's unique drift factor
          const horizontalWobble = Math.sin(egg.archPhase * 1.5) * 40 * egg.horizontalDrift;
          egg.y = egg.baseY - Math.sin(egg.archPhase) * egg.archAmplitude;
          egg.x += horizontalWobble * 0.03;  // More noticeable horizontal drift
          
          if (egg.x + egg.width < 0) {
            eggs.splice(i, 1);
            continue;
          }
          
          // Collision detection
          const birdPadding = 8;
          if (bird.x + bird.width - birdPadding > egg.x + 5 &&
              bird.x + birdPadding < egg.x + egg.width - 5 &&
              bird.y + bird.height - birdPadding > egg.y + 5 &&
              bird.y + birdPadding < egg.y + egg.height - 5) {
            console.error('GAME OVER - OSTRICH EGG COLLISION');
            setDeathReason("Hit by a flying ostrich egg!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      // === DRAKENSBERG MOVEMENT AND COLLISION ===
      if (currentStage.obstacleType === 'drakensberg' && !inTransitionRef.current) {
        // Move rocks
        const rocks = drakensbergRocksRef.current;
        for (let i = rocks.length - 1; i >= 0; i--) {
          const rock = rocks[i];
          rock.x -= currentSpeed;
          
          if (rock.x + rock.width < 0) {
            rocks.splice(i, 1);
            // Score point for passing rock
            if (!rock.scored) {
              rock.scored = true;
              scoreRef.current += 1;
              setScore(scoreRef.current);
              stageDistanceRef.current += 50;  // Bonus distance for passing rocks
            }
            continue;
          }
          
          // Triangular collision detection for rock
          // The rock is roughly triangular - wider at base, narrower at top
          const rockBaseY = CANVAS_HEIGHT - 80;
          const rockTopY = rock.y;
          const birdPadding = 8;
          
          // Check if bird is in the X range of the rock
          if (bird.x + bird.width - birdPadding > rock.x &&
              bird.x + birdPadding < rock.x + rock.width) {
            // Calculate the width of the rock at the bird's Y position (triangular shape)
            const birdCenterY = bird.y + bird.height / 2;
            if (birdCenterY > rockTopY && birdCenterY < rockBaseY) {
              // Linear interpolation for triangular shape
              const progressFromTop = (birdCenterY - rockTopY) / (rockBaseY - rockTopY);
              const rockWidthAtBirdY = rock.width * progressFromTop;
              const rockLeftAtBirdY = rock.x + (rock.width - rockWidthAtBirdY) / 2;
              const rockRightAtBirdY = rockLeftAtBirdY + rockWidthAtBirdY;
              
              if (bird.x + bird.width - birdPadding > rockLeftAtBirdY &&
                  bird.x + birdPadding < rockRightAtBirdY) {
                console.error('GAME OVER - ROCK COLLISION');
                setDeathReason("Crashed into a rock!");
                gameOverRef.current = true;
                setGameOver(true);
                playHadedaSound(2000, 1.0, true);
                return;
              }
            }
          }
        }
        
        // Move eagles (slow soaring)
        const eagles = eaglesRef.current;
        for (let i = eagles.length - 1; i >= 0; i--) {
          const eagle = eagles[i];
          eagle.x -= currentSpeed * 0.4;  // Eagles move slower than game speed
          
          if (eagle.x + eagle.width < 0) {
            eagles.splice(i, 1);
            continue;
          }
          
          // Collision detection
          const birdPadding = 10;
          if (bird.x + bird.width - birdPadding > eagle.x + 10 &&
              bird.x + birdPadding < eagle.x + eagle.width - 10 &&
              bird.y + bird.height - birdPadding > eagle.y + 5 &&
              bird.y + birdPadding < eagle.y + eagle.height - 5) {
            console.error('GAME OVER - EAGLE COLLISION');
            setDeathReason("Attacked by an eagle!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        // Move klipspringers (jumping in arches left to right)
        const klipspringers = klipspringersRef.current;
        for (let i = klipspringers.length - 1; i >= 0; i--) {
          const klip = klipspringers[i];
          
          // Move in arching pattern - much slower
          klip.angle += 0.015;  // Slower arc speed
          const arcRadius = 140;  // Height of jump arc
          const horizontalSpeed = 1.0;  // Much slower movement left to right
          
          klip.x = klip.startX + (klip.angle * horizontalSpeed * 30);
          klip.y = klip.startY - Math.sin(klip.angle) * arcRadius;
          
          // Remove if off screen (right side for left-to-right movement)
          if (klip.x > CANVAS_WIDTH + klip.width) {
            klipspringers.splice(i, 1);
            continue;
          }
          
          // Collision detection
          const birdPadding = 8;
          if (bird.x + bird.width - birdPadding > klip.x + 5 &&
              bird.x + birdPadding < klip.x + klip.width - 5 &&
              bird.y + bird.height - birdPadding > klip.y + 5 &&
              bird.y + birdPadding < klip.y + klip.height - 5) {
            console.error('GAME OVER - KLIPSPRINGER COLLISION');
            setDeathReason("Hit by a klipspringer!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      // === GOLDEN GATE MOVEMENT, COLLISION, AND COLLECTION ===
      if (currentStage.obstacleType === 'goldengate') {
        const rocks = goldenGateRocksRef.current;
        for (let i = rocks.length - 1; i >= 0; i--) {
          const rock = rocks[i];
          rock.x -= currentSpeed;
          
          // Remove if off screen
          if (rock.x + rock.width < 0) {
            rocks.splice(i, 1);
            continue;
          }
          
          // Lizard collection detection (on top of rock)
          if (rock.hasLizard && !rock.lizardCollected) {
            const lizardWidth = 60;
            const lizardHeight = 45;
            const lizardX = rock.x + (rock.width - lizardWidth) / 2;
            const lizardY = rock.y - lizardHeight + 10;  // Sitting on top of rock
            
            const birdPadding = 5;
            if (bird.x + bird.width - birdPadding > lizardX &&
                bird.x + birdPadding < lizardX + lizardWidth &&
                bird.y + bird.height - birdPadding > lizardY &&
                bird.y + birdPadding < lizardY + lizardHeight) {
              // Collect the lizard - 10 points with special effect!
              rock.lizardCollected = true;
              lizardsCollectedRef.current += 1;
              scoreRef.current += 10;
              setScore(scoreRef.current);
              
              // Special collect sound - triumphant tone
              playCollectSound();
              // Extra celebratory sound - higher pitched beep sequence
              setTimeout(() => playHadedaSound(1200, 0.15), 50);
              setTimeout(() => playHadedaSound(1500, 0.15), 100);
              setTimeout(() => playHadedaSound(1800, 0.2), 150);
              
              // Check if collected enough lizards to complete the stage
              if (currentStage.type === 'lizards' && lizardsCollectedRef.current >= currentStage.threshold) {
                // Golden Gate complete - trigger victory!
                setGameWon(true);
                setGameOver(true);
                if (bgMusicRef.current) {
                  bgMusicRef.current.pause();
                }
              }
            }
          }
          
          // Triangular collision detection for red rock
          const birdPadding = 8;
          const birdCenterX = bird.x + bird.width / 2;
          const birdCenterY = bird.y + bird.height / 2;
          
          // Triangle vertices: base at bottom, point at top
          const rockBaseY = rock.y + rock.height;  // Bottom of rock
          const rockTopY = rock.y;  // Top point of rock
          const rockLeftX = rock.x;
          const rockRightX = rock.x + rock.width;
          const rockCenterX = rock.x + rock.width / 2;
          
          // Check if bird is within the triangular boundary
          // Point-in-triangle test using barycentric coordinates
          const inTriangle = (px: number, py: number) => {
            const v0x = rockCenterX - rockLeftX;
            const v0y = rockTopY - rockBaseY;
            const v1x = rockRightX - rockLeftX;
            const v1y = 0;
            const v2x = px - rockLeftX;
            const v2y = py - rockBaseY;
            
            const dot00 = v0x * v0x + v0y * v0y;
            const dot01 = v0x * v1x + v0y * v1y;
            const dot02 = v0x * v2x + v0y * v2y;
            const dot11 = v1x * v1x + v1y * v1y;
            const dot12 = v1x * v2x + v1y * v2y;
            
            const invDenom = 1 / (dot00 * dot11 - dot01 * dot01);
            const u = (dot11 * dot02 - dot01 * dot12) * invDenom;
            const v = (dot00 * dot12 - dot01 * dot02) * invDenom;
            
            return (u >= 0) && (v >= 0) && (u + v < 1);
          };
          
          // Check bird corners for collision with triangle
          const corners = [
            { x: bird.x + birdPadding, y: bird.y + birdPadding },
            { x: bird.x + bird.width - birdPadding, y: bird.y + birdPadding },
            { x: bird.x + birdPadding, y: bird.y + bird.height - birdPadding },
            { x: bird.x + bird.width - birdPadding, y: bird.y + bird.height - birdPadding },
          ];
          
          for (const corner of corners) {
            if (inTriangle(corner.x, corner.y)) {
              console.error('GAME OVER - GOLDEN GATE RED ROCK COLLISION');
              setDeathReason("Crashed into the red rocks!");
              gameOverRef.current = true;
              setGameOver(true);
              playHadedaSound(2000, 1.0, true);
              return;
            }
          }
        }
        
        // Flying rocks collision check (deadly obstacles)
        const flyingRocksCollision = flyingRocksRef.current;
        const flyingRockPadding = 12;
        for (const fr of flyingRocksCollision) {
          if (bird.x + bird.width - flyingRockPadding > fr.x && 
              bird.x + flyingRockPadding < fr.x + fr.width &&
              bird.y + bird.height - flyingRockPadding > fr.y && 
              bird.y + flyingRockPadding < fr.y + fr.height) {
            console.error('GAME OVER - FLYING ROCK COLLISION');
            setDeathReason("Hit by a flying rock!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      if (currentStage.obstacleType === 'boulders' && !inTransitionRef.current) {
        const boulderHeight = 180;
        const boulderTop = CANVAS_HEIGHT - 20 - boulderHeight;
        const boulderPadding = 15;
        
        for (const boulder of bouldersRef.current) {
          if (bird.x + bird.width - boulderPadding > boulder.x && 
              bird.x + boulderPadding < boulder.x + boulder.width &&
              bird.y + bird.height > boulderTop + 20) {
            console.error(`GAME OVER - BOULDERS COLLISION: bird at x=${bird.x}, boulder at x=${boulder.x}`);
            setDeathReason("Crashed into the boulders!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        const floatingBoulders = floatingBouldersRef.current;
        const birdPadding = 15;
        for (const fb of floatingBoulders) {
          if (bird.x + bird.width - birdPadding > fb.x && 
              bird.x + birdPadding < fb.x + fb.width &&
              bird.y + bird.height - birdPadding > fb.y && 
              bird.y + birdPadding < fb.y + fb.height) {
            console.error(`GAME OVER - FLOATING BOULDER COLLISION`);
            setDeathReason("Hit a floating boulder!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
        
        for (const penguin of penguinsRef.current) {
          const penguinY = penguin.baseY + penguin.offsetY;
          if (bird.x + bird.width - birdPadding > penguin.baseX && 
              bird.x + birdPadding < penguin.baseX + penguin.width &&
              bird.y + bird.height - birdPadding > penguinY && 
              bird.y + birdPadding < penguinY + penguin.height) {
            console.error(`GAME OVER - PENGUIN COLLISION`);
            setDeathReason("Hit a penguin!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }

      // Clamp bird position to safe bounds (ceiling only)
      if (bird.y < 20) {
        bird.y = 20;
        bird.velocity = 0;
      }
      // Ground collision - bird dies when hitting the ground
      // Different floor heights for different scenes
      const floorHeight = (currentStage.obstacleType === 'stormsriver' || currentStage.obstacleType === 'drakensberg' || currentStage.obstacleType === 'goldengate') ? 100 : 25;
      if (bird.y + bird.height > CANVAS_HEIGHT - floorHeight) {
        if (hasFlappedRef.current && graceFramesRef.current <= 0) {
          console.error(`GAME OVER - HIT GROUND`);
          setDeathReason("Crashed into the ground!");
          gameOverRef.current = true;
          setGameOver(true);
          playHadedaSound(2000, 1.0, true);
          return;
        }
        bird.y = CANVAS_HEIGHT - floorHeight - bird.height;
      }
      
      if (stageMountainRef.current && !inTransitionRef.current && hasFlappedRef.current && graceFramesRef.current <= 0) {
        const sm = stageMountainRef.current;
        const polygon = getTableMountainPolygon(sm.x, sm.width, sm.height);
        const birdPadding = 18;
        const birdLeft = bird.x + birdPadding;
        const birdRight = bird.x + bird.width - birdPadding;
        const birdTop = bird.y + birdPadding;
        const birdBottom = bird.y + bird.height - birdPadding;
        const birdCenterX = (birdLeft + birdRight) / 2;
        const testPoints = [
          { x: birdLeft, y: birdTop },
          { x: birdRight, y: birdTop },
          { x: birdLeft, y: birdBottom },
          { x: birdRight, y: birdBottom },
          { x: birdCenterX, y: birdBottom },
        ];
        for (const pt of testPoints) {
          if (pointInPolygon(pt.x, pt.y, polygon)) {
            console.error(`GAME OVER - STAGE TABLE MOUNTAIN COLLISION`);
            setDeathReason("Hit the big Table Mountain!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      // Collision detection for waterfronts
      if (!inTransitionRef.current && hasFlappedRef.current && graceFramesRef.current <= 0) {
        for (const wf of waterfrontsRef.current) {
          const polygon = getWaterfrontPolygon(wf.x, wf.width, wf.height);
          const birdPadding = 18;
          const birdLeft = bird.x + birdPadding;
          const birdRight = bird.x + bird.width - birdPadding;
          const birdTop = bird.y + birdPadding;
          const birdBottom = bird.y + bird.height - birdPadding;
          const birdCenterX = (birdLeft + birdRight) / 2;
          const testPoints = [
            { x: birdLeft, y: birdTop },
            { x: birdRight, y: birdTop },
            { x: birdLeft, y: birdBottom },
            { x: birdRight, y: birdBottom },
            { x: birdCenterX, y: birdBottom },
          ];
          for (const pt of testPoints) {
            if (pointInPolygon(pt.x, pt.y, polygon)) {
              console.error(`GAME OVER - WATERFRONT COLLISION`);
              setDeathReason("Crashed into the Waterfront!");
              gameOverRef.current = true;
              setGameOver(true);
              playHadedaSound(2000, 1.0, true);
              return;
            }
          }
        }
      }
      
      // Collision detection for flying bags
      if (hasFlappedRef.current && graceFramesRef.current <= 0) {
        const flyingBags = flyingBagsRef.current;
        const birdPadding = 12;
        for (const bag of flyingBags) {
          const birdLeft = bird.x + birdPadding;
          const birdRight = bird.x + bird.width - birdPadding;
          const birdTop = bird.y + birdPadding;
          const birdBottom = bird.y + bird.height - birdPadding;
          
          const bagCenterX = bag.x + bag.width / 2;
          const bagCenterY = bag.y + bag.height / 2;
          const bagRadius = bag.width / 2;
          
          // Circle-rectangle collision
          const closestX = Math.max(birdLeft, Math.min(bagCenterX, birdRight));
          const closestY = Math.max(birdTop, Math.min(bagCenterY, birdBottom));
          const distX = bagCenterX - closestX;
          const distY = bagCenterY - closestY;
          const distSq = distX * distX + distY * distY;
          
          if (distSq < bagRadius * bagRadius) {
            console.error(`GAME OVER - FLYING BAG COLLISION`);
            setDeathReason("Hit by a flying Woolies bag!");
            gameOverRef.current = true;
            setGameOver(true);
            playHadedaSound(2000, 1.0, true);
            return;
          }
        }
      }
      
      // Collision detection for flying donuts (bonus points!)
      if (hasFlappedRef.current) {
        const flyingDonuts = flyingDonutsRef.current;
        const birdPadding = 8;
        for (const donut of flyingDonuts) {
          if (donut.collected) continue;
          
          const birdLeft = bird.x + birdPadding;
          const birdRight = bird.x + bird.width - birdPadding;
          const birdTop = bird.y + birdPadding;
          const birdBottom = bird.y + bird.height - birdPadding;
          
          const donutCenterX = donut.x + donut.width / 2;
          const donutCenterY = donut.y + donut.height / 2;
          const donutRadius = donut.width / 2;
          
          // Circle-rectangle collision
          const closestX = Math.max(birdLeft, Math.min(donutCenterX, birdRight));
          const closestY = Math.max(birdTop, Math.min(donutCenterY, birdBottom));
          const distX = donutCenterX - closestX;
          const distY = donutCenterY - closestY;
          const distSq = distX * distX + distY * distY;
          
          if (distSq < donutRadius * donutRadius) {
            // Collect the donut - bonus points!
            donut.collected = true;
            const bonusPoints = 2;
            scoreRef.current += bonusPoints;
            stageScoreRef.current += bonusPoints;
            setScore(scoreRef.current);
            setStageScore(stageScoreRef.current);
            playCollectSound(); // 8-bit collect sound
            
            // Spawn a quick star effect
            for (let s = 0; s < 4; s++) {
              starsRef.current.push({
                x: donutCenterX,
                y: donutCenterY,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 20,
                size: 4 + Math.random() * 4,
                color: '#FF69B4', // Pink for donuts
              });
            }
          }
        }
        
        // Collision detection for lambchops (bonus points in Karoo!)
        const lambchops = lambchopsRef.current;
        for (const chop of lambchops) {
          if (chop.collected) continue;
          
          const birdLeft = bird.x + birdPadding;
          const birdRight = bird.x + bird.width - birdPadding;
          const birdTop = bird.y + birdPadding;
          const birdBottom = bird.y + bird.height - birdPadding;
          
          const chopCenterX = chop.x + chop.width / 2;
          const chopCenterY = chop.y + chop.height / 2;
          const chopRadius = chop.width / 2;
          
          // Circle-rectangle collision
          const closestX = Math.max(birdLeft, Math.min(chopCenterX, birdRight));
          const closestY = Math.max(birdTop, Math.min(chopCenterY, birdBottom));
          const distX = chopCenterX - closestX;
          const distY = chopCenterY - closestY;
          const distSq = distX * distX + distY * distY;
          
          if (distSq < chopRadius * chopRadius) {
            // Collect the lambchop - bonus points!
            chop.collected = true;
            const bonusPoints = 2;
            scoreRef.current += bonusPoints;
            stageScoreRef.current += bonusPoints;
            setScore(scoreRef.current);
            setStageScore(stageScoreRef.current);
            playCollectSound(); // 8-bit collect sound
            
            // Spawn star effects (brown/red for meat)
            for (let s = 0; s < 4; s++) {
              starsRef.current.push({
                x: chopCenterX,
                y: chopCenterY,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 20,
                size: 4 + Math.random() * 4,
                color: '#8B4513', // Brown for lambchops
              });
            }
          }
        }
      }
      
      // Only check collision after first flap and grace period
      if (graceFramesRef.current > 0) {
        graceFramesRef.current--;
      } else if (hasFlappedRef.current) {
        const collisionReason = checkCollision(bird, walls, obstacles);
        if (collisionReason) {
          const fullReason = `${collisionReason} | Walls: ${walls.length} | Obs: ${obstacles.length}`;
          console.error(`GAME OVER - ${fullReason}`);
          setDeathReason(fullReason);
          gameOverRef.current = true;
          setGameOver(true);
          playHadedaSound(2000, 1.0, true);
          return;
        }
      }

      // Draw background - use image if available, otherwise solid color with placeholder text
      const bgAsset = currentStage.bgAsset;
      const bgImage = bgAsset ? bgImagesRef.current[bgAsset] : null;
      
      // Apply tutorial background hue shift
      if (currentStage.level === 1 && tutorialBgHueRef.current > 0) {
        // Convert base color to HSL and shift hue
        const baseHue = 197;  // Base sky blue hue
        const shiftedHue = (baseHue + tutorialBgHueRef.current) % 360;
        ctx.fillStyle = `hsl(${shiftedHue}, 70%, 72%)`;
      } else {
        ctx.fillStyle = currentStage.bgColor;
      }
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      
      // Draw mountain backdrop for Cape Town level (Level 2)
      if (currentStage.level === 2 && mountainBackdropImgRef.current) {
        const backdropImg = mountainBackdropImgRef.current;
        const imgRatio = backdropImg.width / backdropImg.height;
        const canvasRatio = CANVAS_WIDTH / CANVAS_HEIGHT;
        let drawWidth, drawHeight, drawX, drawY;
        
        // Cover the canvas with the backdrop (object-fit: cover)
        if (imgRatio > canvasRatio) {
          drawHeight = CANVAS_HEIGHT;
          drawWidth = drawHeight * imgRatio;
          drawX = (CANVAS_WIDTH - drawWidth) / 2;
          drawY = 0;
        } else {
          drawWidth = CANVAS_WIDTH;
          drawHeight = drawWidth / imgRatio;
          drawX = 0;
          drawY = 0;
        }
        
        ctx.globalAlpha = 0.6; // Semi-transparent to blend with sky
        ctx.drawImage(backdropImg, drawX, drawY, drawWidth, drawHeight);
        ctx.globalAlpha = 1.0;
      }
      
      if (bgImage) {
        // Draw background image, cover the canvas fully with overscan to prevent grey borders
        const imgRatio = bgImage.width / bgImage.height;
        const canvasRatio = CANVAS_WIDTH / CANVAS_HEIGHT;
        let drawWidth, drawHeight, drawX, drawY;
        
        // Scale to cover the entire canvas (object-fit: cover behavior)
        if (imgRatio > canvasRatio) {
          // Image is wider than canvas - fit height, crop sides
          drawHeight = CANVAS_HEIGHT;
          drawWidth = drawHeight * imgRatio;
          drawX = (CANVAS_WIDTH - drawWidth) / 2;  // Center horizontally
          drawY = 0;  // Align to top
        } else {
          // Image is taller than canvas - fit width, crop top/bottom
          drawWidth = CANVAS_WIDTH;
          drawHeight = drawWidth / imgRatio;
          drawX = 0;  // Align to left
          drawY = 0;  // Align to top (show sky, crop bottom)
        }
        
        ctx.drawImage(bgImage, drawX, drawY, drawWidth, drawHeight);
      } else if (bgAsset) {
        // Placeholder: show "[Scene Name] Incoming..." if asset should exist but failed to load
        ctx.font = "bold 20px Fredoka";
        ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
        ctx.textAlign = "center";
        ctx.fillText(`${currentStage.displayName} Incoming...`, CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60);
      }
      
      // Draw scene intro at the top (transparent background, Hadeda keeps flying)
      const SCENE_INTRO_DURATION = 4000;
      
      if (sceneIntroRef.current) {
        const elapsed = Date.now() - sceneIntroRef.current.startTime;
        if (elapsed < SCENE_INTRO_DURATION) {
          const fadeProgress = elapsed < 500 ? elapsed / 500 : 
                               elapsed > SCENE_INTRO_DURATION - 500 ? (SCENE_INTRO_DURATION - elapsed) / 500 : 1;
          const alpha = fadeProgress * 0.85;
          
          // Semi-transparent banner at top
          ctx.fillStyle = `rgba(0, 0, 0, ${alpha * 0.6})`;
          ctx.fillRect(0, 60, CANVAS_WIDTH, 100);
          
          // Scene name
          ctx.font = "bold 32px Fredoka";
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.textAlign = "center";
          ctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
          ctx.lineWidth = 3;
          ctx.strokeText(sceneIntroRef.current.name, CANVAS_WIDTH / 2, 100);
          ctx.fillText(sceneIntroRef.current.name, CANVAS_WIDTH / 2, 100);
          
          // Level name if new level
          if (currentStageRef.current.sceneIndex === 0) {
            ctx.font = "16px Nunito";
            ctx.fillStyle = `rgba(255, 215, 0, ${alpha})`;
            ctx.fillText(`Level ${currentStageRef.current.level}: ${getLevelDisplayName(currentStageRef.current.level)}`, CANVAS_WIDTH / 2, 125);
          }
          
          // Instructions
          ctx.font = "18px Nunito";
          ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
          ctx.strokeStyle = `rgba(0, 0, 0, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.strokeText(sceneIntroRef.current.instructions, CANVAS_WIDTH / 2, 148);
          ctx.fillText(sceneIntroRef.current.instructions, CANVAS_WIDTH / 2, 148);
        } else {
          sceneIntroRef.current = null;
        }
      }
      
      if (levelRef.current === 1 && beetleMessageShownRef.current && Date.now() - beetleMessageTimeRef.current < 3000) {
        ctx.font = "bold 20px Fredoka";
        ctx.fillStyle = "#FFD700";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 3;
        ctx.strokeText("Eat the christmas bugs!", CANVAS_WIDTH / 2, 80);
        ctx.fillText("Eat the christmas bugs!", CANVAS_WIDTH / 2, 80);
      }
      
      if (kotaMessageShownRef.current && Date.now() - kotaMessageTimeRef.current < 3000) {
        ctx.font = "bold 20px Fredoka";
        ctx.fillStyle = "#FF6B35";
        ctx.textAlign = "center";
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 3;
        ctx.strokeText("Eat the kotas!", CANVAS_WIDTH / 2, 110);
        ctx.fillText("Eat the kotas!", CANVAS_WIDTH / 2, 110);
      }

      // Skip grassland floor for Knysna stage (water scene)
      if (currentStage.obstacleType !== 'knysna') {
        drawScrollingGround(ctx, currentSpeed, currentStage.obstacleType);
      }
      
      // Skip floor decorations for Knysna and Boulders Beach (water/beach scenes)
      if (currentStage.obstacleType !== 'knysna' && currentStage.obstacleType !== 'boulders') {
        for (const decor of floorDecorRef.current) {
          const decorY = CANVAS_HEIGHT - 20 - decor.height;
          if (decor.type === 'fynbos' && fynbosImgRef.current) {
            ctx.drawImage(fynbosImgRef.current, decor.x, decorY, decor.width, decor.height);
          } else if (decor.type === 'spaza' && spazaImgRef.current) {
            ctx.drawImage(spazaImgRef.current, decor.x, decorY, decor.width, decor.height);
          } else if (decor.type === 'kota' && kotaShopImgRef.current) {
            ctx.drawImage(kotaShopImgRef.current, decor.x, decorY, decor.width, decor.height);
          }
        }
      }
      
      for (const kota of kotasRef.current) {
        if (kotaImgRef.current) {
          ctx.drawImage(kotaImgRef.current, kota.x, kota.y, kota.width, kota.height);
        } else {
          ctx.fillStyle = "#D2691E";
          ctx.fillRect(kota.x, kota.y, kota.width, kota.height);
        }
      }
      
      // Draw power lines (township stage)
      for (const line of powerLinesRef.current) {
        // Draw power poles on each end
        const poleWidth = 8;
        const poleHeight = line.y + line.height + 20;
        ctx.fillStyle = "#4A3728";  // Brown poles
        ctx.fillRect(line.x - poleWidth / 2, 0, poleWidth, poleHeight);
        ctx.fillRect(line.x + line.width - poleWidth / 2, 0, poleWidth, poleHeight);
        
        // Draw multiple power lines (wires)
        ctx.strokeStyle = "#1a1a1a";  // Dark wires
        ctx.lineWidth = 2;
        for (let w = 0; w < 3; w++) {
          const wireY = line.y + (w * line.height / 3) + 3;
          ctx.beginPath();
          ctx.moveTo(line.x, wireY);
          // Slight sag in the middle
          const midX = line.x + line.width / 2;
          const sagY = wireY + 8;
          ctx.quadraticCurveTo(midX, sagY, line.x + line.width, wireY);
          ctx.stroke();
        }
        
        // Draw electric sparks/glow effect
        ctx.strokeStyle = "#FFD700";
        ctx.lineWidth = 1;
        ctx.globalAlpha = 0.5 + Math.sin(Date.now() / 100) * 0.3;
        for (let w = 0; w < 3; w++) {
          const wireY = line.y + (w * line.height / 3) + 3;
          ctx.beginPath();
          ctx.moveTo(line.x, wireY);
          const midX = line.x + line.width / 2;
          const sagY = wireY + 8;
          ctx.quadraticCurveTo(midX, sagY, line.x + line.width, wireY);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        
        // Draw warning sign on pole
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 14px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("⚡", line.x, line.y + line.height + 15);
      }
      
      // Draw fish
      for (const fish of fishRef.current) {
        ctx.save();
        // Flip fish based on direction
        if (fish.vx < 0) {
          ctx.translate(fish.x + fish.width, fish.y);
          ctx.scale(-1, 1);
          if (fishImgRef.current) {
            ctx.drawImage(fishImgRef.current, 0, 0, fish.width, fish.height);
          } else {
            ctx.fillStyle = "#00CED1";
            ctx.fillRect(0, 0, fish.width, fish.height);
          }
        } else {
          if (fishImgRef.current) {
            ctx.drawImage(fishImgRef.current, fish.x, fish.y, fish.width, fish.height);
          } else {
            ctx.fillStyle = "#00CED1";
            ctx.fillRect(fish.x, fish.y, fish.width, fish.height);
          }
        }
        ctx.restore();
      }
      
      // Draw ocean floor (Knysna) - continuous scrolling waves at bottom
      if (currentStage.obstacleType === 'knysna') {
        const oceanHeight = 80;  // Height of the ocean floor
        const oceanY = CANVAS_HEIGHT - oceanHeight;
        
        if (oceanWavesImgRef.current) {
          const img = oceanWavesImgRef.current;
          const imgWidth = img.width;
          
          // Draw multiple tiles to cover the width and loop
          const offset = oceanFloorOffsetRef.current % imgWidth;
          for (let x = -offset; x < CANVAS_WIDTH + imgWidth; x += imgWidth) {
            ctx.drawImage(img, x, oceanY, imgWidth, oceanHeight);
          }
        } else {
          // Fallback: simple blue wave
          ctx.fillStyle = "#006994";
          ctx.fillRect(0, oceanY, CANVAS_WIDTH, oceanHeight);
        }
      }
      
      // Draw sailboats (Knysna) - flip based on direction
      for (const sailboat of sailboatsRef.current) {
        ctx.save();
        if (sailboat.vx > 0) {
          // Moving right - flip horizontally
          ctx.translate(sailboat.x + sailboat.width, sailboat.y);
          ctx.scale(-1, 1);
          if (sailboatImgRef.current) {
            ctx.drawImage(sailboatImgRef.current, 0, 0, sailboat.width, sailboat.height);
          } else {
            ctx.fillStyle = "#8B4513";
            ctx.fillRect(0, sailboat.height * 0.7, sailboat.width, sailboat.height * 0.3);
          }
        } else {
          // Moving left - normal orientation
          if (sailboatImgRef.current) {
            ctx.drawImage(sailboatImgRef.current, sailboat.x, sailboat.y, sailboat.width, sailboat.height);
          } else {
            ctx.fillStyle = "#8B4513";
            ctx.fillRect(sailboat.x, sailboat.y + sailboat.height * 0.7, sailboat.width, sailboat.height * 0.3);
          }
        }
        ctx.restore();
      }
      
      // Draw rainclouds (Knysna)
      for (const cloud of raincloudsRef.current) {
        if (raincloudImgRef.current) {
          ctx.drawImage(raincloudImgRef.current, cloud.x, cloud.y, cloud.width, cloud.height);
        } else {
          // Fallback: draw a simple cloud shape
          ctx.fillStyle = "#7B8B8B";
          ctx.beginPath();
          ctx.ellipse(cloud.x + cloud.width * 0.3, cloud.y + 25, 25, 20, 0, 0, Math.PI * 2);
          ctx.ellipse(cloud.x + cloud.width * 0.5, cloud.y + 20, 30, 25, 0, 0, Math.PI * 2);
          ctx.ellipse(cloud.x + cloud.width * 0.7, cloud.y + 25, 25, 20, 0, 0, Math.PI * 2);
          ctx.fill();
          // Rain lines
          ctx.strokeStyle = "#4682B4";
          ctx.lineWidth = 2;
          for (let i = 0; i < 5; i++) {
            const rx = cloud.x + cloud.width * (0.2 + i * 0.15);
            ctx.beginPath();
            ctx.moveTo(rx, cloud.y + 45);
            ctx.lineTo(rx - 5, cloud.y + cloud.height);
            ctx.stroke();
          }
        }
      }
      
      // Draw forest trees (Tsitsikamma)
      for (const tree of forestTreesRef.current) {
        if (tsitsikammaTreeImgRef.current) {
          ctx.drawImage(tsitsikammaTreeImgRef.current, tree.x, tree.y, tree.width, tree.height);
        } else {
          // Fallback: simple tree shape
          ctx.fillStyle = "#5D4037";  // Brown trunk
          const trunkWidth = tree.width * 0.2;
          const trunkHeight = tree.height * 0.4;
          ctx.fillRect(tree.x + tree.width / 2 - trunkWidth / 2, tree.y + tree.height - trunkHeight, trunkWidth, trunkHeight);
          ctx.fillStyle = "#2E7D32";  // Green canopy
          ctx.beginPath();
          ctx.ellipse(tree.x + tree.width / 2, tree.y + tree.height * 0.4, tree.width / 2, tree.height * 0.5, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      // Draw vervet monkeys (Tsitsikamma)
      for (const monkey of vervetMonkeysRef.current) {
        if (vervetMonkeyImgRef.current) {
          ctx.drawImage(vervetMonkeyImgRef.current, monkey.x, monkey.y, monkey.width, monkey.height);
        } else {
          // Fallback: simple monkey shape
          ctx.fillStyle = "#8B7355";
          ctx.beginPath();
          ctx.ellipse(monkey.x + monkey.width / 2, monkey.y + monkey.height / 2, monkey.width / 2, monkey.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#D2B48C";
          ctx.beginPath();
          ctx.ellipse(monkey.x + monkey.width / 2, monkey.y + monkey.height * 0.4, monkey.width / 4, monkey.height / 4, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw windmills (Karoo)
      for (const windmill of windmillsRef.current) {
        const windmillY = CANVAS_HEIGHT - 20 - windmill.height;
        if (windmillImgRef.current) {
          ctx.drawImage(windmillImgRef.current, windmill.x, windmillY, windmill.width, windmill.height);
        } else {
          // Fallback: simple windmill shape
          ctx.fillStyle = "#8B4513";
          ctx.fillRect(windmill.x + windmill.width * 0.4, windmillY + windmill.height * 0.3, windmill.width * 0.2, windmill.height * 0.7);
          ctx.fillStyle = "#A0522D";
          ctx.beginPath();
          ctx.arc(windmill.x + windmill.width / 2, windmillY + windmill.height * 0.2, windmill.width * 0.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      
      // Draw ostriches (Karoo)
      for (const ostrich of ostrichesRef.current) {
        const ostrichY = CANVAS_HEIGHT - 20 - ostrich.height;
        if (ostrichImgRef.current) {
          ctx.drawImage(ostrichImgRef.current, ostrich.x, ostrichY, ostrich.width, ostrich.height);
        } else {
          // Fallback: simple ostrich shape
          ctx.fillStyle = "#2F2F2F";
          ctx.beginPath();
          ctx.ellipse(ostrich.x + ostrich.width / 2, ostrichY + ostrich.height * 0.5, ostrich.width * 0.4, ostrich.height * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#DEB887";
          ctx.fillRect(ostrich.x + ostrich.width * 0.6, ostrichY, ostrich.width * 0.15, ostrich.height * 0.5);
        }
      }
      
      // Draw ostrich eggs (Karoo - flying in arcs)
      for (const egg of ostrichEggsRef.current) {
        if (ostrichEggImgRef.current) {
          ctx.drawImage(ostrichEggImgRef.current, egg.x, egg.y, egg.width, egg.height);
        } else {
          // Fallback: simple egg shape
          ctx.fillStyle = "#F5DEB3";
          ctx.beginPath();
          ctx.ellipse(egg.x + egg.width / 2, egg.y + egg.height / 2, egg.width / 2, egg.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#D2B48C";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Draw butterflies (Tsitsikamma)
      for (const butterfly of butterfliesRef.current) {
        if (butterflyImgRef.current) {
          ctx.drawImage(butterflyImgRef.current, butterfly.x, butterfly.y, butterfly.width, butterfly.height);
        } else {
          // Fallback: simple butterfly shape
          ctx.fillStyle = "#FFD700";
          ctx.beginPath();
          ctx.ellipse(butterfly.x + butterfly.width * 0.3, butterfly.y + butterfly.height / 2, butterfly.width * 0.25, butterfly.height * 0.4, 0, 0, Math.PI * 2);
          ctx.ellipse(butterfly.x + butterfly.width * 0.7, butterfly.y + butterfly.height / 2, butterfly.width * 0.25, butterfly.height * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#333";
          ctx.fillRect(butterfly.x + butterfly.width / 2 - 2, butterfly.y + butterfly.height * 0.3, 4, butterfly.height * 0.4);
        }
      }

      // Draw Drakensberg rocks (triangular)
      for (const rock of drakensbergRocksRef.current) {
        if (drakensbergRockImgRef.current) {
          ctx.drawImage(drakensbergRockImgRef.current, rock.x, rock.y, rock.width, rock.height);
        } else {
          // Fallback: triangular rock shape
          ctx.fillStyle = "#5D4E37";
          ctx.beginPath();
          ctx.moveTo(rock.x + rock.width / 2, rock.y);  // Top point
          ctx.lineTo(rock.x + rock.width, rock.y + rock.height);  // Bottom right
          ctx.lineTo(rock.x, rock.y + rock.height);  // Bottom left
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#3D2E17";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      
      // Draw eagles (Drakensberg)
      for (const eagle of eaglesRef.current) {
        if (eagleImgRef.current) {
          ctx.drawImage(eagleImgRef.current, eagle.x, eagle.y, eagle.width, eagle.height);
        } else {
          // Fallback: simple eagle shape
          ctx.fillStyle = "#4A3B2A";
          ctx.beginPath();
          // Body
          ctx.ellipse(eagle.x + eagle.width / 2, eagle.y + eagle.height / 2, eagle.width * 0.2, eagle.height * 0.3, 0, 0, Math.PI * 2);
          ctx.fill();
          // Wings
          ctx.fillStyle = "#3A2B1A";
          ctx.beginPath();
          ctx.moveTo(eagle.x + eagle.width / 2, eagle.y + eagle.height / 2);
          ctx.lineTo(eagle.x, eagle.y);
          ctx.lineTo(eagle.x + eagle.width * 0.2, eagle.y + eagle.height / 2);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(eagle.x + eagle.width / 2, eagle.y + eagle.height / 2);
          ctx.lineTo(eagle.x + eagle.width, eagle.y);
          ctx.lineTo(eagle.x + eagle.width * 0.8, eagle.y + eagle.height / 2);
          ctx.closePath();
          ctx.fill();
        }
      }
      
      // Draw klipspringers (Drakensberg)
      for (const klip of klipspringersRef.current) {
        if (klipspringerImgRef.current) {
          ctx.drawImage(klipspringerImgRef.current, klip.x, klip.y, klip.width, klip.height);
        } else {
          // Fallback: simple antelope shape
          ctx.fillStyle = "#8B7355";
          // Body
          ctx.beginPath();
          ctx.ellipse(klip.x + klip.width / 2, klip.y + klip.height * 0.6, klip.width * 0.4, klip.height * 0.25, 0, 0, Math.PI * 2);
          ctx.fill();
          // Head
          ctx.beginPath();
          ctx.ellipse(klip.x + klip.width * 0.7, klip.y + klip.height * 0.3, klip.width * 0.2, klip.height * 0.15, 0, 0, Math.PI * 2);
          ctx.fill();
          // Legs
          ctx.fillStyle = "#7A6345";
          ctx.fillRect(klip.x + klip.width * 0.2, klip.y + klip.height * 0.7, klip.width * 0.1, klip.height * 0.3);
          ctx.fillRect(klip.x + klip.width * 0.6, klip.y + klip.height * 0.7, klip.width * 0.1, klip.height * 0.3);
        }
      }

      // Draw Golden Gate red rocks with giant lizards on top
      for (const rock of goldenGateRocksRef.current) {
        // Draw the red rock (triangular)
        if (redRocksImgRef.current) {
          ctx.drawImage(redRocksImgRef.current, rock.x, rock.y, rock.width, rock.height);
        } else {
          // Fallback: triangular red rock shape
          ctx.fillStyle = "#A65C3A";
          ctx.beginPath();
          ctx.moveTo(rock.x + rock.width / 2, rock.y);  // Top point
          ctx.lineTo(rock.x + rock.width, rock.y + rock.height);  // Bottom right
          ctx.lineTo(rock.x, rock.y + rock.height);  // Bottom left
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#8B4A2E";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        
        // Draw giant lizard on top if present and not collected
        if (rock.hasLizard && !rock.lizardCollected) {
          const lizardWidth = 60;
          const lizardHeight = 45;
          const lizardX = rock.x + (rock.width - lizardWidth) / 2;
          const lizardY = rock.y - lizardHeight + 10;  // Sitting on top of rock
          
          if (giantLizardImgRef.current) {
            // Add glow effect for visibility
            ctx.save();
            ctx.shadowColor = "#FFD700";
            ctx.shadowBlur = 15;
            ctx.drawImage(giantLizardImgRef.current, lizardX, lizardY, lizardWidth, lizardHeight);
            ctx.restore();
          } else {
            // Fallback: simple lizard shape
            ctx.fillStyle = "#CD853F";
            ctx.beginPath();
            // Body
            ctx.ellipse(lizardX + lizardWidth / 2, lizardY + lizardHeight / 2, lizardWidth * 0.35, lizardHeight * 0.3, 0, 0, Math.PI * 2);
            ctx.fill();
            // Head
            ctx.beginPath();
            ctx.ellipse(lizardX + lizardWidth * 0.75, lizardY + lizardHeight * 0.4, lizardWidth * 0.15, lizardHeight * 0.2, 0, 0, Math.PI * 2);
            ctx.fill();
            // Tail
            ctx.strokeStyle = "#CD853F";
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(lizardX + lizardWidth * 0.15, lizardY + lizardHeight / 2);
            ctx.quadraticCurveTo(lizardX - 10, lizardY + lizardHeight * 0.3, lizardX - 20, lizardY + lizardHeight * 0.6);
            ctx.stroke();
            // Eye
            ctx.fillStyle = "#00FF00";
            ctx.beginPath();
            ctx.arc(lizardX + lizardWidth * 0.8, lizardY + lizardHeight * 0.35, 3, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      // Draw flying loose rocks (deadly obstacles in Golden Gate)
      for (const fr of flyingRocksRef.current) {
        ctx.save();
        ctx.translate(fr.x + fr.width / 2, fr.y + fr.height / 2);
        ctx.rotate(fr.rotation);
        if (looseRockImgRef.current) {
          ctx.drawImage(looseRockImgRef.current, -fr.width / 2, -fr.height / 2, fr.width, fr.height);
        } else {
          // Fallback: draw a jagged rock shape
          ctx.fillStyle = "#8B4513";
          ctx.beginPath();
          ctx.moveTo(0, -fr.height / 2);
          ctx.lineTo(fr.width / 3, -fr.height / 4);
          ctx.lineTo(fr.width / 2, 0);
          ctx.lineTo(fr.width / 3, fr.height / 3);
          ctx.lineTo(0, fr.height / 2);
          ctx.lineTo(-fr.width / 3, fr.height / 4);
          ctx.lineTo(-fr.width / 2, 0);
          ctx.lineTo(-fr.width / 4, -fr.height / 3);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = "#5D3A1A";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Draw ground bars (skip for Knysna, Stormsriver, Drakensberg, and Golden Gate - custom floors)
      if (currentStage.obstacleType !== 'knysna' && currentStage.obstacleType !== 'stormsriver' && currentStage.obstacleType !== 'drakensberg' && currentStage.obstacleType !== 'goldengate') {
        ctx.fillStyle = "#646464";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
        ctx.fillRect(0, CANVAS_HEIGHT - 10, CANVAS_WIDTH, 10);  // Thin bar at very bottom
      }
      
      // Stormsriver custom rocky floor
      if (currentStage.obstacleType === 'stormsriver') {
        const floorHeight = 100;  // Rocky floor at very bottom
        if (stormsriverFloorImgRef.current) {
          stormsriverFloorOffsetRef.current = (stormsriverFloorOffsetRef.current + currentSpeed) % stormsriverFloorImgRef.current.width;
          const floorImg = stormsriverFloorImgRef.current;
          for (let x = -stormsriverFloorOffsetRef.current; x < CANVAS_WIDTH; x += floorImg.width) {
            ctx.drawImage(floorImg, x, CANVAS_HEIGHT - floorHeight, floorImg.width, floorHeight);
          }
        }
        // Top bar only
        ctx.fillStyle = "#3A5F3A";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
      }
      
      // Drakensberg custom rocky floor (same as Stormsriver)
      if (currentStage.obstacleType === 'drakensberg') {
        const floorHeight = 100;  // Rocky floor at very bottom
        if (stormsriverFloorImgRef.current) {
          stormsriverFloorOffsetRef.current = (stormsriverFloorOffsetRef.current + currentSpeed) % stormsriverFloorImgRef.current.width;
          const floorImg = stormsriverFloorImgRef.current;
          for (let x = -stormsriverFloorOffsetRef.current; x < CANVAS_WIDTH; x += floorImg.width) {
            ctx.drawImage(floorImg, x, CANVAS_HEIGHT - floorHeight, floorImg.width, floorHeight);
          }
        }
        // Top bar only
        ctx.fillStyle = "#5A4B3A";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
      }
      
      // Golden Gate custom red rocks floor
      if (currentStage.obstacleType === 'goldengate') {
        const floorHeight = 100;  // Red rocks floor at very bottom
        if (redRocksFloorImgRef.current) {
          redRocksFloorOffsetRef.current = (redRocksFloorOffsetRef.current + currentSpeed) % redRocksFloorImgRef.current.width;
          const floorImg = redRocksFloorImgRef.current;
          for (let x = -redRocksFloorOffsetRef.current; x < CANVAS_WIDTH; x += floorImg.width) {
            ctx.drawImage(floorImg, x, CANVAS_HEIGHT - floorHeight, floorImg.width, floorHeight);
          }
        } else {
          // Fallback: solid red-brown floor
          ctx.fillStyle = "#A65C3A";
          ctx.fillRect(0, CANVAS_HEIGHT - floorHeight, CANVAS_WIDTH, floorHeight);
        }
        // Top bar - matching orange cliffs color
        ctx.fillStyle = "#8B5A3A";
        ctx.fillRect(0, 0, CANVAS_WIDTH, 20);
      }
      
      for (const boulder of bouldersRef.current) {
        const boulderY = CANVAS_HEIGHT - 20 - boulder.height;
        if (boulderFloorImgRef.current) {
          ctx.drawImage(boulderFloorImgRef.current, boulder.x, boulderY, boulder.width, boulder.height);
        } else {
          ctx.fillStyle = "#8B7355";
          ctx.fillRect(boulder.x, boulderY, boulder.width, boulder.height);
        }
      }
      
      for (const fb of floatingBouldersRef.current) {
        const singleWidth = fb.width / fb.count;
        for (let i = 0; i < fb.count; i++) {
          if (boulderObstacleImgRef.current) {
            ctx.drawImage(boulderObstacleImgRef.current, fb.x + i * singleWidth, fb.y, singleWidth, fb.height);
          } else {
            ctx.fillStyle = "#8B7355";
            ctx.fillRect(fb.x + i * singleWidth, fb.y, singleWidth - 2, fb.height);
          }
        }
      }
      
      for (const penguin of penguinsRef.current) {
        const penguinY = penguin.baseY + penguin.offsetY;
        if (penguinImgRef.current) {
          ctx.drawImage(penguinImgRef.current, penguin.baseX, penguinY, penguin.width, penguin.height);
        } else {
          ctx.fillStyle = "#1a1a2e";
          ctx.fillRect(penguin.baseX, penguinY, penguin.width, penguin.height);
        }
      }

      for (const wall of walls) {
        // Use stormsriver rocks if in that stage
        const wallImg = currentStage.obstacleType === 'stormsriver' && stormsriverRockImgRef.current 
          ? stormsriverRockImgRef.current 
          : wallImgRef.current;
        if (wallImg) {
          ctx.drawImage(wallImg, wall.x, 20, wall.width, wall.gapY - 20);
          ctx.drawImage(wallImg, wall.x, wall.gapY + wall.gapHeight, wall.width, CANVAS_HEIGHT - wall.gapY - wall.gapHeight - 20);
        } else {
          ctx.fillStyle = currentStage.obstacleType === 'stormsriver' ? "#3A5F3A" : "#808080";
          ctx.fillRect(wall.x, 20, wall.width, wall.gapY - 20);
          ctx.fillRect(wall.x, wall.gapY + wall.gapHeight, wall.width, CANVAS_HEIGHT - wall.gapY - wall.gapHeight - 20);
        }
      }

      for (const obs of obstacles) {
        const obsY = CANVAS_HEIGHT - 20 - obs.height;
        if (obs.type === 'soweto' && sowetoImgRef.current) {
          ctx.drawImage(sowetoImgRef.current, obs.x, obsY, obs.width, obs.height);
        } else if (obs.type === 'tablemountain' && tablemountainImgRef.current) {
          ctx.drawImage(tablemountainImgRef.current, obs.x, obsY, obs.width, obs.height);
        } else if (obs.type === 'spaza' && spazaImgRef.current) {
          ctx.drawImage(spazaImgRef.current, obs.x, obsY, obs.width, obs.height);
        } else {
          ctx.fillStyle = obs.type === 'soweto' ? "#FFD700" : (obs.type === 'spaza' ? "#8B4513" : "#4A6741");
          ctx.fillRect(obs.x, obsY, obs.width, obs.height);
        }
      }
      
      if (stageMountainRef.current && tablemountainImgRef.current && !inTransitionRef.current) {
        const sm = stageMountainRef.current;
        const smY = CANVAS_HEIGHT - 20 - sm.height;
        ctx.drawImage(tablemountainImgRef.current, sm.x, smY, sm.width, sm.height);
      }
      
      // Draw waterfronts (back to back)
      if (waterfrontImgRef.current && !inTransitionRef.current) {
        for (const wf of waterfrontsRef.current) {
          const wfY = CANVAS_HEIGHT - 20 - wf.height + (wf.height * WATERFRONT_Y_OFFSET);
          ctx.drawImage(waterfrontImgRef.current, wf.x, wfY, wf.width, wf.height);
        }
      }
      
      // Draw flying bags
      for (const bag of flyingBagsRef.current) {
        ctx.save();
        ctx.translate(bag.x + bag.width / 2, bag.y + bag.height / 2);
        ctx.rotate(bag.rotation);
        if (wbagImgRef.current) {
          ctx.drawImage(wbagImgRef.current, -bag.width / 2, -bag.height / 2, bag.width, bag.height);
        } else {
          // Fallback: draw a simple bag shape
          ctx.fillStyle = "#1a1a1a";
          ctx.fillRect(-bag.width / 2, -bag.height / 2, bag.width, bag.height);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 12px Arial";
          ctx.textAlign = "center";
          ctx.fillText("W", 0, 4);
        }
        ctx.restore();
      }
      
      // Draw flying donuts
      for (const donut of flyingDonutsRef.current) {
        if (donut.collected) continue;
        ctx.save();
        ctx.translate(donut.x + donut.width / 2, donut.y + donut.height / 2);
        ctx.rotate(donut.rotation);
        if (donutImgRef.current) {
          ctx.drawImage(donutImgRef.current, -donut.width / 2, -donut.height / 2, donut.width, donut.height);
        } else {
          // Fallback: draw a simple donut shape
          ctx.beginPath();
          ctx.arc(0, 0, donut.width / 2, 0, Math.PI * 2);
          ctx.fillStyle = "#D2691E"; // Chocolate brown
          ctx.fill();
          // Donut hole
          ctx.beginPath();
          ctx.arc(0, 0, donut.width / 5, 0, Math.PI * 2);
          ctx.fillStyle = "#87CEEB"; // Sky blue (see-through)
          ctx.fill();
          // Pink frosting on top half
          ctx.beginPath();
          ctx.arc(0, 0, donut.width / 2.5, Math.PI, 0);
          ctx.fillStyle = "#FF69B4";
          ctx.fill();
        }
        ctx.restore();
      }

      // Draw flying lambchops
      for (const chop of lambchopsRef.current) {
        if (chop.collected) continue;
        ctx.save();
        ctx.translate(chop.x + chop.width / 2, chop.y + chop.height / 2);
        ctx.rotate(chop.rotation);
        if (lambchopsImgRef.current) {
          ctx.drawImage(lambchopsImgRef.current, -chop.width / 2, -chop.height / 2, chop.width, chop.height);
        } else {
          // Fallback: draw a simple lambchop shape
          ctx.fillStyle = "#8B4513";  // Brown
          ctx.beginPath();
          ctx.ellipse(0, 0, chop.width / 2, chop.height / 3, 0, 0, Math.PI * 2);
          ctx.fill();
          // Bone
          ctx.fillStyle = "#F5DEB3";  // Wheat color
          ctx.fillRect(-3, -chop.height / 2, 6, chop.height / 3);
        }
        ctx.restore();
      }

      for (const beetle of beetlesRef.current) {
        if (beetleImgRef.current) {
          ctx.drawImage(beetleImgRef.current, beetle.x, beetle.y, beetle.width, beetle.height);
        } else {
          ctx.fillStyle = "#228B22";
          ctx.fillRect(beetle.x, beetle.y, beetle.width, beetle.height);
        }
      }
      
      for (const star of starsRef.current) {
        ctx.save();
        ctx.translate(star.x, star.y);
        ctx.rotate((Date.now() / 100) % (Math.PI * 2));
        const baseColor = star.color || '#FFD700';
        const r = parseInt(baseColor.slice(1, 3), 16);
        const g = parseInt(baseColor.slice(3, 5), 16);
        const b = parseInt(baseColor.slice(5, 7), 16);
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${star.life / 30})`;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const angle = (i * 4 * Math.PI) / 5 - Math.PI / 2;
          const rad = star.size;
          ctx.lineTo(Math.cos(angle) * rad, Math.sin(angle) * rad);
          const innerAngle = angle + Math.PI / 5;
          ctx.lineTo(Math.cos(innerAngle) * (rad * 0.4), Math.sin(innerAngle) * (rad * 0.4));
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      const angle = Math.min(Math.max(bird.velocity * 2, -30), 30) * Math.PI / 180;
      ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
      ctx.rotate(angle);
      
      const activeBirdImg = isFlappingRef.current && hadedaFlapImgRef.current 
        ? hadedaFlapImgRef.current 
        : hadedaImgRef.current;
      if (activeBirdImg) {
        ctx.drawImage(activeBirdImg, -bird.width / 2, -bird.height / 2, bird.width, bird.height);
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
      ctx.strokeText(scoreRef.current.toString(), CANVAS_WIDTH / 2, 60);
      ctx.fillText(scoreRef.current.toString(), CANVAS_WIDTH / 2, 60);

      // Draw lizard countdown for Golden Gate level
      if (currentStage.type === 'lizards' && !gameOver) {
        const lizardsNeeded = Math.max(0, currentStage.threshold - lizardsCollectedRef.current);
        const countdownText = lizardsNeeded > 0 
          ? `${lizardsNeeded} more lizard${lizardsNeeded !== 1 ? 's' : ''} needed!`
          : 'City of Gold reached!';
        
        ctx.font = "bold 20px Fredoka";
        ctx.fillStyle = "#FFD700"; // Gold color
        ctx.strokeStyle = "rgba(0, 0, 0, 0.8)";
        ctx.lineWidth = 3;
        ctx.strokeText(countdownText, CANVAS_WIDTH / 2, 95);
        ctx.fillText(countdownText, CANVAS_WIDTH / 2, 95);
      }

      if (showLevelUp) {
        // Draw semi-transparent overlay
        ctx.fillStyle = "rgba(0, 0, 0, 0.7)";
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
        
        // Draw level up box
        const boxWidth = 300;
        const boxHeight = 160;
        const boxX = CANVAS_WIDTH / 2 - boxWidth / 2;
        const boxY = CANVAS_HEIGHT / 2 - boxHeight / 2;
        
        // Rounded rectangle background
        const radius = 12;
        ctx.beginPath();
        ctx.moveTo(boxX + radius, boxY);
        ctx.lineTo(boxX + boxWidth - radius, boxY);
        ctx.quadraticCurveTo(boxX + boxWidth, boxY, boxX + boxWidth, boxY + radius);
        ctx.lineTo(boxX + boxWidth, boxY + boxHeight - radius);
        ctx.quadraticCurveTo(boxX + boxWidth, boxY + boxHeight, boxX + boxWidth - radius, boxY + boxHeight);
        ctx.lineTo(boxX + radius, boxY + boxHeight);
        ctx.quadraticCurveTo(boxX, boxY + boxHeight, boxX, boxY + boxHeight - radius);
        ctx.lineTo(boxX, boxY + radius);
        ctx.quadraticCurveTo(boxX, boxY, boxX + radius, boxY);
        ctx.closePath();
        
        const gradient = ctx.createLinearGradient(boxX, boxY, boxX, boxY + boxHeight);
        gradient.addColorStop(0, "rgba(30, 60, 40, 0.98)");
        gradient.addColorStop(1, "rgba(20, 40, 30, 0.98)");
        ctx.fillStyle = gradient;
        ctx.fill();
        
        ctx.strokeStyle = "#C9A227";
        ctx.lineWidth = 3;
        ctx.stroke();
        
        ctx.fillStyle = "#FFD700";
        ctx.font = "bold 32px 'Fredoka', sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("Lekker!", CANVAS_WIDTH / 2, boxY + 40);
        
        ctx.fillStyle = "white";
        ctx.font = "bold 22px 'Nunito', sans-serif";
        ctx.fillText(`Level ${levelRef.current}!`, CANVAS_WIDTH / 2, boxY + 70);
        
        // Show score persisting through level transition
        ctx.fillStyle = "#90EE90";
        ctx.font = "16px 'Nunito', sans-serif";
        ctx.fillText(`Score: ${scoreRef.current}`, CANVAS_WIDTH / 2, boxY + 95);
        
        // Draw Proceed button
        const btnWidth = 140;
        const btnHeight = 40;
        const btnX = CANVAS_WIDTH / 2 - btnWidth / 2;
        const btnY = boxY + boxHeight - 55;
        
        ctx.fillStyle = "#4CAF50";
        ctx.beginPath();
        ctx.roundRect(btnX, btnY, btnWidth, btnHeight, 8);
        ctx.fill();
        
        ctx.fillStyle = "white";
        ctx.font = "bold 18px 'Fredoka', sans-serif";
        ctx.fillText("Proceed", CANVAS_WIDTH / 2, btnY + 27);
        
        // Store button bounds for click detection
        levelUpBtnRef.current = { x: btnX, y: btnY, width: btnWidth, height: btnHeight };
      }
      
      
      animationRef.current = requestAnimationFrame(gameLoop);
    };

    animationRef.current = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [loading, gameStarted, gameOver, showLevelUp, currentStage, spawnWall, spawnObstacle, checkCollision, drawScrollingGround, getSpeed, level, advanceToNextStage, debugPaused]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        // If level up screen is showing, space/enter dismisses it
        if (showLevelUp) {
          setShowLevelUp(false);
          return;
        }
        jump();
      }
      if (e.code === "Enter" && showLevelUp) {
        e.preventDefault();
        setShowLevelUp(false);
        return;
      }
      // DEBUG: Press 'S' to pause/unpause for boundary inspection
      if (e.code === "KeyS") {
        e.preventDefault();
        setDebugPaused(prev => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [jump, showLevelUp]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-sky-400 via-sky-500 to-sky-600 flex flex-col items-center justify-center p-2 sm:p-4 box-border">
      <div className="w-full max-w-[480px] flex flex-col items-center px-2">
        <div className="w-full flex items-center justify-between mb-1 gap-2">
          <Button
            variant="ghost"
            size="sm"
            className="text-white/80 gap-1 h-8 px-2"
            data-testid="button-back-lobby"
            asChild
          >
            <Link href="/">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Back</span>
            </Link>
          </Button>
          
          <h1 className="text-lg sm:text-xl font-display font-black text-white tracking-tight drop-shadow-lg">
            Flappy Hadeda
          </h1>
          
          <Button
            variant="ghost"
            size="icon"
            className="text-white/80 h-8 w-8"
            data-testid="button-sound-toggle-header"
            onClick={() => {
              setSoundEnabled(!soundEnabled);
              soundEnabledRef.current = !soundEnabled;
            }}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
        </div>

        <div className="rounded-2xl overflow-hidden shadow-2xl border-4 border-white/20 relative w-full" style={{ maxWidth: CANVAS_WIDTH, aspectRatio: `${CANVAS_WIDTH} / ${CANVAS_HEIGHT}` }}>
          {loading && (
            <div className="absolute inset-0 bg-sky-500 flex items-center justify-center z-10">
              <Loader2 className="w-12 h-12 text-white animate-spin" />
            </div>
          )}
          
          {showOpeningScreen && !loading && (
            <div className="absolute inset-0 bg-gradient-to-b from-sky-600 via-sky-700 to-sky-900 flex flex-col items-center justify-start z-40 overflow-y-auto">
              <div className="w-full max-w-sm px-4 py-6 space-y-4">
                {checkpointLevel > 1 && (
                  <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20" data-testid="checkpoint-display">
                    <h3 className="text-lg font-bold text-yellow-300 mb-2 flex items-center gap-2">
                      <Trophy className="w-5 h-5" />
                      Last Checkpoint
                    </h3>
                    <div className="text-white space-y-1">
                      <p className="text-xl font-bold">Level {checkpointLevel} - {getLevelDisplayName(checkpointLevel)}</p>
                      <p className="text-white/70">High Score: <span className="text-yellow-400 font-bold">{checkpointHighScore}</span></p>
                    </div>
                  </div>
                )}
                
                <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
                  <h3 className="text-lg font-bold text-white mb-3">Start From</h3>
                  <div className="flex gap-2">
                    {checkpointLevel > 1 && (
                      <Button
                        onClick={() => setUseCheckpointStart(true)}
                        variant={useCheckpointStart ? 'default' : 'outline'}
                        className={`flex-1 h-12 ${useCheckpointStart ? 'bg-yellow-500 hover:bg-yellow-600' : 'border-white/30 text-white'}`}
                        data-testid="button-start-checkpoint"
                      >
                        <div className="text-center">
                          <div className="font-bold">Level {checkpointLevel}</div>
                          <div className="text-xs opacity-75">{getLevelDisplayName(checkpointLevel)}</div>
                        </div>
                      </Button>
                    )}
                    <Button
                      onClick={() => setUseCheckpointStart(false)}
                      variant={!useCheckpointStart || checkpointLevel === 1 ? 'default' : 'outline'}
                      className={`flex-1 h-12 ${!useCheckpointStart || checkpointLevel === 1 ? 'bg-green-500 hover:bg-green-600' : 'border-white/30 text-white'}`}
                      data-testid="button-start-fresh"
                    >
                      <div className="text-center">
                        <div className="font-bold">Level 1</div>
                        <div className="text-xs opacity-75">Fresh Start</div>
                      </div>
                    </Button>
                  </div>
                </div>
                
                <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/20">
                  <h3 className="text-lg font-bold text-white mb-3">Game Mode</h3>
                  <div className="space-y-3">
                    <Button
                      onClick={() => {
                        setGameMode('cruise');
                        gameModeRef.current = 'cruise';
                      }}
                      variant={gameMode === 'cruise' ? 'default' : 'outline'}
                      className={`w-full h-14 flex flex-col ${gameMode === 'cruise' ? 'bg-green-500 hover:bg-green-600' : 'border-white/30 text-white'}`}
                      data-testid="button-mode-cruise"
                    >
                      <div className="flex items-center gap-2">
                        <Ship className="w-4 h-4" />
                        <span className="font-bold">Cruise Mode</span>
                      </div>
                      <span className="text-xs opacity-75">Fixed speed - Enjoy the scenery</span>
                    </Button>
                    
                    {gameMode === 'cruise' && (
                      <div className="flex gap-2 pl-4">
                        <Button
                          onClick={() => { setCruiseSpeed('slow'); cruiseSpeedRef.current = 'slow'; }}
                          variant={cruiseSpeed === 'slow' ? 'default' : 'outline'}
                          className={`flex-1 ${cruiseSpeed === 'slow' ? 'bg-blue-500' : 'border-white/30 text-white'}`}
                          data-testid="button-speed-slow"
                        >
                          Slow
                        </Button>
                        <Button
                          onClick={() => { setCruiseSpeed('medium'); cruiseSpeedRef.current = 'medium'; }}
                          variant={cruiseSpeed === 'medium' ? 'default' : 'outline'}
                          className={`flex-1 ${cruiseSpeed === 'medium' ? 'bg-blue-500' : 'border-white/30 text-white'}`}
                          data-testid="button-speed-medium"
                        >
                          Medium
                        </Button>
                      </div>
                    )}
                    
                    <Button
                      onClick={() => {
                        setGameMode('challenge');
                        gameModeRef.current = 'challenge';
                      }}
                      variant={gameMode === 'challenge' ? 'default' : 'outline'}
                      className={`w-full h-14 flex flex-col ${gameMode === 'challenge' ? 'bg-orange-500 hover:bg-orange-600' : 'border-white/30 text-white'}`}
                      data-testid="button-mode-challenge"
                    >
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        <span className="font-bold">Challenge Mode</span>
                      </div>
                      <span className="text-xs opacity-75">Speed increases 5% every 5 points!</span>
                    </Button>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <div className="flex-1 bg-white/10 backdrop-blur rounded-xl p-3 border border-white/20">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">Sound</span>
                      <Button
                        onClick={() => {
                          setSoundEnabled(!soundEnabled);
                          soundEnabledRef.current = !soundEnabled;
                        }}
                        size="icon"
                        variant="ghost"
                        className="text-white hover:bg-white/20"
                        data-testid="button-sound-toggle"
                      >
                        {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="bg-purple-500/20 backdrop-blur rounded-xl p-4 border border-purple-400/30">
                  <h3 className="text-lg font-bold text-purple-300 mb-3 flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Scene Select (Dev Mode)
                  </h3>
                  <div className="grid grid-cols-4 gap-2 mb-3">
                    {Array.from({ length: getTotalLevels() }, (_, i) => i + 1).map((lvl) => (
                      <Button
                        key={lvl}
                        onClick={() => {
                          if (cheatLevel === lvl) {
                            setCheatLevel(null);
                            setCheatSceneId(null);
                          } else {
                            setCheatLevel(lvl);
                            setCheatSceneId(null);  // Reset scene when level changes
                          }
                          setUseCheckpointStart(false);
                        }}
                        variant={cheatLevel === lvl ? 'default' : 'outline'}
                        className={`h-12 flex flex-col ${cheatLevel === lvl ? 'bg-purple-500 hover:bg-purple-600' : 'border-purple-400/50 text-purple-200'}`}
                        data-testid={`button-cheat-level-${lvl}`}
                      >
                        <span className="text-lg font-bold">L{lvl}</span>
                        <span className="text-[10px] opacity-75 truncate">{getLevelDisplayName(lvl).substring(0, 8)}</span>
                      </Button>
                    ))}
                  </div>
                  {cheatLevel !== null && (
                    <div className="space-y-2">
                      <p className="text-xs text-purple-300 text-center">Select scene:</p>
                      <div className="grid grid-cols-2 gap-1 max-h-32 overflow-y-auto">
                        {GAME_STAGES.filter(s => s.level === cheatLevel).map((stage) => (
                          <Button
                            key={stage.id}
                            onClick={() => setCheatSceneId(cheatSceneId === stage.id ? null : stage.id)}
                            variant={cheatSceneId === stage.id ? 'default' : 'outline'}
                            size="sm"
                            className={`text-xs py-1 h-auto ${cheatSceneId === stage.id ? 'bg-pink-500 hover:bg-pink-600' : 'border-pink-400/50 text-pink-200'}`}
                            data-testid={`button-cheat-scene-${stage.id}`}
                          >
                            {stage.displayName}
                          </Button>
                        ))}
                      </div>
                      <p className="text-xs text-purple-300 text-center">
                        {cheatSceneId 
                          ? `Starting: ${GAME_STAGES.find(s => s.id === cheatSceneId)?.displayName}`
                          : `Starting: ${getLevelDisplayName(cheatLevel)} (first scene)`}
                      </p>
                    </div>
                  )}
                </div>
                
                <Button
                  onClick={startGame}
                  disabled={!gameMode}
                  className={`w-full h-16 text-2xl font-bold ${gameMode ? 'bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-500 hover:to-yellow-600 text-black' : 'bg-gray-500 text-gray-300'}`}
                  data-testid="button-go"
                >
                  GO!
                </Button>
              </div>
            </div>
          )}
          
                    <canvas
            ref={canvasRef}
            width={CANVAS_WIDTH}
            height={CANVAS_HEIGHT}
            onClick={jump}
            data-testid="canvas-game"
            className="block cursor-pointer w-full h-auto"
            style={{ willChange: 'contents', transform: 'translateZ(0)' }}
          />
          
          {gameOver && gameWon && (
            <div className="absolute inset-0 z-30">
              <img 
                src="/games/flappy-hadeda/egoli-victory.png" 
                alt="Victory - Hadeda in Johannesburg" 
                className="absolute inset-0 w-full h-full object-cover"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-start pt-8 px-4">
                <div className="text-center bg-black/50 rounded-xl p-4 backdrop-blur-sm max-w-md">
                  <h2 className="text-4xl font-bold text-yellow-400 drop-shadow-lg mb-2">YOU WON!</h2>
                  <p className="text-lg text-white leading-relaxed mb-2">
                    Congrats! The Hadeda has reached <span className="text-yellow-400 font-bold">Johannesburg</span> - <span className="text-orange-400 font-bold">Egoli</span> - the City Of Gold!!
                  </p>
                  <p className="text-2xl text-yellow-300 font-bold mb-4">
                    You scored <span className="text-3xl text-green-400">{score}</span> points!
                  </p>
                  
                  {!scoreSubmitted ? (
                    <div className="space-y-3">
                      <Input
                        type="text"
                        placeholder="Enter your name for the leaderboard"
                        value={playerName}
                        onChange={(e) => setPlayerName(e.target.value)}
                        className="bg-black/50 border-yellow-600 text-white placeholder:text-yellow-200/50"
                        data-testid="input-player-name-victory"
                      />
                      <Button
                        onClick={() => {
                          submitScoreMutation.mutate({ 
                            playerName: playerName.trim() || "Champion", 
                            score, 
                            level 
                          });
                        }}
                        disabled={submitScoreMutation.isPending}
                        className="w-full bg-yellow-500 hover:bg-yellow-400 text-black font-bold"
                        data-testid="button-submit-score-victory"
                      >
                        {submitScoreMutation.isPending ? "Saving..." : "Save Score"}
                      </Button>
                      <Button
                        onClick={() => {
                          if (victoryAudioRef.current) {
                            victoryAudioRef.current.pause();
                            victoryAudioRef.current.currentTime = 0;
                          }
                          setGameOver(false);
                          setGameWon(false);
                          gameOverRef.current = false;
                          setGameStarted(false);
                          setShowOpeningScreen(true);
                          setCheatLevel(null);
                        }}
                        className="w-full bg-green-600 hover:bg-green-500 font-bold text-xl py-3"
                        data-testid="button-yebo-victory"
                      >
                        Yebo!
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <p className="text-green-400 font-bold">Score saved! You're a champion!</p>
                      <Button
                        onClick={() => {
                          if (victoryAudioRef.current) {
                            victoryAudioRef.current.pause();
                            victoryAudioRef.current.currentTime = 0;
                          }
                          setGameOver(false);
                          setGameWon(false);
                          gameOverRef.current = false;
                          setGameStarted(false);
                          setShowOpeningScreen(true);
                          setCheatLevel(null);
                        }}
                        className="w-full bg-green-600 hover:bg-green-500 font-bold text-xl py-3"
                        data-testid="button-yebo-victory-saved"
                      >
                        Yebo!
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          
          {gameOver && !gameWon && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-30">
              <div className="bg-gray-900 rounded-lg p-6 max-w-sm w-full mx-4">
                <h2 className="text-2xl font-bold text-white text-center mb-2">Game Over!</h2>
                <p className="text-xl text-yellow-400 text-center mb-2">Score: {score}</p>
                <p className="text-lg text-white/70 text-center mb-4">Level {level} - {getLevelDisplayName(level)}</p>
                
                {!scoreSubmitted ? (
                  <div className="space-y-3">
                    <Input
                      type="text"
                      placeholder="Enter your name (optional)"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="bg-gray-800 border-gray-700 text-white"
                      data-testid="input-player-name"
                    />
                    <Button
                      onClick={() => {
                        submitScoreMutation.mutate({ 
                        playerName: playerName.trim() || "Anonymous", 
                        score, 
                        level 
                      });
                      }}
                      disabled={submitScoreMutation.isPending}
                      className="w-full bg-yellow-500"
                      data-testid="button-submit-score"
                    >
                      {submitScoreMutation.isPending ? "Saving..." : "Save Score"}
                    </Button>
                    <Button
                      onClick={() => {
                        setGameOver(false);
                        gameOverRef.current = false;
                        setGameStarted(false);
                        setShowOpeningScreen(true);
                        setCheatLevel(null);
                      }}
                      className="w-full bg-green-500 hover:bg-green-600"
                      data-testid="button-play-again"
                    >
                      Play Again
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-green-400 text-center">Score saved!</p>
                    <Button
                      onClick={() => {
                        setGameOver(false);
                        gameOverRef.current = false;
                        setGameStarted(false);
                        setShowOpeningScreen(true);
                        setCheatLevel(null);
                      }}
                      className="w-full bg-green-500"
                      data-testid="button-play-again-saved"
                    >
                      Play Again
                    </Button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div className="mt-4">
          <Button
            onClick={() => setShowLeaderboard(!showLeaderboard)}
            variant="outline"
            className="gap-2 text-white border-white/30"
            data-testid="button-toggle-leaderboard"
          >
            <Trophy className="w-4 h-4" />
            {showLeaderboard ? "Hide Leaderboard" : "Show Leaderboard"}
          </Button>
          
          {showLeaderboard && (
            <div className="mt-4 bg-black/50 rounded-lg p-4" data-testid="leaderboard">
              <h3 className="text-xl font-bold text-yellow-400 mb-3 flex items-center gap-2">
                <Trophy className="w-5 h-5" />
                Top Scores
              </h3>
              {leaderboardLoading ? (
                <div className="flex justify-center py-4">
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              ) : leaderboard.length === 0 ? (
                <p className="text-white/70 text-center py-4">No scores yet. Be the first!</p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry, index) => (
                    <div
                      key={entry.id}
                      className={`flex items-center justify-between p-2 rounded ${
                        index === 0 ? "bg-yellow-500/20" : index === 1 ? "bg-gray-400/20" : index === 2 ? "bg-orange-600/20" : "bg-white/5"
                      }`}
                      data-testid={`leaderboard-entry-${index}`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-white/50 font-mono w-6">#{index + 1}</span>
                        <span className="text-white font-medium">{entry.playerName}</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-white/70 text-sm">Lvl {entry.level}</span>
                        <span className="text-yellow-400 font-bold">{entry.score}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
