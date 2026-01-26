import { useState, useCallback, useEffect, useRef } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Wifi, Phone, BookOpen, Map, Music, Trophy, Utensils, Crown, Star, Home, Flag, Camera, RotateCcw, CheckCircle, XCircle, Zap, Signal, Sparkles, Leaf, Shuffle, MapPin, Timer, Save, Medal, Users } from "lucide-react";
import { quizThemes, successMessages, failMessages, getRank, type QuizQuestion, type QuizTheme } from "@/data/quizData";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { QuizScore } from "@shared/schema";

const QUESTION_TIME_LIMIT = 15;

type GameState = "menu" | "playing" | "gameover" | "victory" | "leaderboard";

interface GameStats {
  airtime: number;
  data: number;
  currentQuestion: number;
  questions: QuizQuestion[];
}

interface PersonalBest {
  airtime: number;
  rank: string;
}

type PersonalBests = Record<string, PersonalBest>;

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const selectQuestionsByDifficulty = (questions: QuizQuestion[]): QuizQuestion[] => {
  const easy = shuffleArray(questions.filter(q => q.level === "Easy")).slice(0, 6);
  const medium = shuffleArray(questions.filter(q => q.level === "Medium")).slice(0, 6);
  const hard = shuffleArray(questions.filter(q => q.level === "Hard")).slice(0, 6);
  return [...easy, ...medium, ...hard];
};

const ThemeIcon = ({ icon }: { icon: string }) => {
  switch (icon) {
    case "BookOpen": return <BookOpen className="w-8 h-8" />;
    case "Map": return <Map className="w-8 h-8" />;
    case "Music": return <Music className="w-8 h-8" />;
    case "Trophy": return <Trophy className="w-8 h-8" />;
    case "Utensils": return <Utensils className="w-8 h-8" />;
    case "Leaf": return <Leaf className="w-8 h-8" />;
    case "Shuffle": return <Shuffle className="w-8 h-8" />;
    case "MapPin": return <MapPin className="w-8 h-8" />;
    default: return <BookOpen className="w-8 h-8" />;
  }
};

const RankIcon = ({ emoji }: { emoji: string }) => {
  switch (emoji) {
    case "crown": return <Crown className="w-12 h-12 text-yellow-400" />;
    case "star": return <Star className="w-12 h-12 text-yellow-500" />;
    case "home": return <Home className="w-12 h-12 text-green-600" />;
    case "flag": return <Flag className="w-12 h-12 text-blue-500" />;
    case "camera": return <Camera className="w-12 h-12 text-gray-500" />;
    default: return <Star className="w-12 h-12" />;
  }
};

export default function MzansiQuiz() {
  const [gameState, setGameState] = useState<GameState>("menu");
  const [selectedTheme, setSelectedTheme] = useState<QuizTheme | null>(null);
  const [stats, setStats] = useState<GameStats>({
    airtime: 0,
    data: 250,
    currentQuestion: 0,
    questions: []
  });
  const [feedback, setFeedback] = useState<{ message: string; isCorrect: boolean } | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUESTION_TIME_LIMIT);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [nickname, setNickname] = useState("");
  const [scoreSaved, setScoreSaved] = useState(false);
  const [leaderboardTheme, setLeaderboardTheme] = useState<string>("all");
  const [personalBests, setPersonalBests] = useState<PersonalBests>({});
  
  useEffect(() => {
    const saved = localStorage.getItem("mzansiQuizPersonalBests");
    if (saved) {
      try {
        setPersonalBests(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse personal bests", e);
      }
    }
  }, []);
  
  const updatePersonalBest = useCallback((themeId: string, airtime: number, rank: string) => {
    setPersonalBests(prev => {
      const current = prev[themeId];
      if (!current || airtime > current.airtime) {
        const updated = { ...prev, [themeId]: { airtime, rank } };
        localStorage.setItem("mzansiQuizPersonalBests", JSON.stringify(updated));
        return updated;
      }
      return prev;
    });
  }, []);
  
  const leaderboardQuery = useQuery<QuizScore[]>({
    queryKey: ['/api/quiz-scores', leaderboardTheme],
    queryFn: async () => {
      const endpoint = leaderboardTheme === "all" 
        ? '/api/quiz-scores' 
        : `/api/quiz-scores/${leaderboardTheme}`;
      const response = await fetch(endpoint);
      return response.json();
    },
    enabled: gameState === "leaderboard",
  });
  
  const saveScoreMutation = useMutation({
    mutationFn: async (data: { playerName: string; theme: string; correctAnswers: number; totalQuestions: number; airtime: number; rank: string }) => {
      const response = await apiRequest("POST", "/api/quiz-scores", data);
      return response.json();
    },
    onSuccess: () => {
      setScoreSaved(true);
      queryClient.invalidateQueries({ queryKey: ['/api/quiz-scores'] });
    },
  });

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startGame = useCallback((theme: QuizTheme) => {
    if (theme.questions.length === 0) return;
    
    const selectedQuestions = selectQuestionsByDifficulty(theme.questions).map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }));
    
    clearTimer();
    setSelectedTheme(theme);
    setStats({
      airtime: 0,
      data: 250,
      currentQuestion: 0,
      questions: selectedQuestions
    });
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
    setTimeLeft(QUESTION_TIME_LIMIT);
    setNickname("");
    setScoreSaved(false);
    setGameState("playing");
  }, [clearTimer]);

  const handleAnswer = useCallback((answer: string) => {
    if (feedback) return;
    
    clearTimer();
    const currentQ = stats.questions[stats.currentQuestion];
    const isCorrect = answer === currentQ.answer;
    
    setSelectedAnswer(answer);
    
    if (isCorrect) {
      const newAirtime = stats.airtime + 10;
      setStats(prev => ({ ...prev, airtime: newAirtime }));
      setFeedback({
        message: successMessages[Math.floor(Math.random() * successMessages.length)],
        isCorrect: true
      });
    } else {
      const newData = stats.data - 50;
      setStats(prev => ({ ...prev, data: newData }));
      setFeedback({
        message: failMessages[Math.floor(Math.random() * failMessages.length)],
        isCorrect: false
      });
      
      if (newData <= 0) {
        if (selectedTheme) {
          const playerRank = getRank(stats.airtime);
          updatePersonalBest(selectedTheme.id, stats.airtime, playerRank.rank);
        }
        setTimeout(() => setGameState("gameover"), 1500);
        return;
      }
    }
    
    setShowExplanation(true);
  }, [feedback, stats, clearTimer, selectedTheme, updatePersonalBest]);

  const handleTimeout = useCallback(() => {
    if (feedback) return;
    
    clearTimer();
    const newData = stats.data - 50;
    setStats(prev => ({ ...prev, data: newData }));
    setFeedback({
      message: "Time's up! Eish...",
      isCorrect: false
    });
    setSelectedAnswer(null);
    
    if (newData <= 0) {
      if (selectedTheme) {
        const playerRank = getRank(stats.airtime);
        updatePersonalBest(selectedTheme.id, stats.airtime, playerRank.rank);
      }
      setTimeout(() => setGameState("gameover"), 1500);
      return;
    }
    
    setShowExplanation(true);
  }, [feedback, stats, clearTimer, selectedTheme, updatePersonalBest]);

  const nextQuestion = useCallback(() => {
    const nextQ = stats.currentQuestion + 1;
    
    if (nextQ >= stats.questions.length) {
      clearTimer();
      if (selectedTheme) {
        const playerRank = getRank(stats.airtime);
        updatePersonalBest(selectedTheme.id, stats.airtime, playerRank.rank);
      }
      setGameState("victory");
      return;
    }
    
    setStats(prev => ({ ...prev, currentQuestion: nextQ }));
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
    setTimeLeft(QUESTION_TIME_LIMIT);
  }, [stats.currentQuestion, stats.questions.length, stats.airtime, clearTimer, selectedTheme, updatePersonalBest]);

  const resetGame = useCallback(() => {
    clearTimer();
    setGameState("menu");
    setSelectedTheme(null);
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
    setNickname("");
    setScoreSaved(false);
  }, [clearTimer]);

  const handleSaveScore = useCallback(() => {
    if (!nickname.trim() || !selectedTheme) return;
    
    const correctAnswers = Math.floor(stats.airtime / 10);
    const { rank: playerRank } = getRank(stats.airtime);
    
    saveScoreMutation.mutate({
      playerName: nickname.trim(),
      theme: selectedTheme.id,
      correctAnswers,
      totalQuestions: stats.questions.length,
      airtime: stats.airtime,
      rank: playerRank,
    });
  }, [nickname, selectedTheme, stats.airtime, stats.questions.length, saveScoreMutation]);

  useEffect(() => {
    if (gameState === "playing" && !feedback) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    
    return () => clearTimer();
  }, [gameState, feedback, stats.currentQuestion, clearTimer]);

  useEffect(() => {
    if (timeLeft === 0 && gameState === "playing" && !feedback) {
      handleTimeout();
    }
  }, [timeLeft, gameState, feedback, handleTimeout]);

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (gameState === "playing" && showExplanation && (e.key === "Enter" || e.key === " ")) {
        nextQuestion();
      }
    };
    
    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [gameState, showExplanation, nextQuestion]);

  const currentQuestion = stats.questions[stats.currentQuestion];
  const { rank, emoji } = getRank(stats.airtime);

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-900 via-black to-red-900">
      <div className="container mx-auto px-4 py-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <Link href="/">
            <Button variant="ghost" className="text-white" data-testid="button-back-home">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Home
            </Button>
          </Link>
          <h1 className="text-2xl md:text-3xl font-bold text-white font-fredoka">
            Mzansi Quiz
          </h1>
          <div className="w-20" />
        </div>

        {gameState === "menu" && (
          <div className="space-y-6" data-testid="quiz-menu">
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <div className="inline-flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-full border border-yellow-500/30 mb-4">
                <Sparkles className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-300 font-bold">18 Questions Challenge</span>
              </div>
              <h2 className="text-2xl text-white font-bold mb-2">Choose Your Topic</h2>
              <p className="text-white/70">6 Easy → 6 Medium → 6 Hard</p>
              <div className="flex justify-center gap-4 mt-4 text-sm">
                <div className="flex items-center gap-2 text-green-400">
                  <Phone className="w-4 h-4" />
                  <span>Earn R10/correct</span>
                </div>
                <div className="flex items-center gap-2 text-blue-400">
                  <Wifi className="w-4 h-4" />
                  <span>250MB Data</span>
                </div>
              </div>
            </motion.div>
            
            <div className="grid gap-4">
              {quizThemes.map((theme, index) => (
                <motion.div
                  key={theme.id}
                  initial={{ opacity: 0, x: -30 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card 
                    className={`cursor-pointer transition-all overflow-hidden ${
                      theme.questions.length > 0 
                        ? "hover-elevate bg-white/95 border-2 border-transparent hover:border-yellow-400" 
                        : "opacity-50 cursor-not-allowed bg-white/50"
                    }`}
                    onClick={() => theme.questions.length > 0 && startGame(theme)}
                    data-testid={`button-theme-${theme.id}`}
                  >
                    <CardContent className="p-4 flex items-center gap-4 relative">
                      {theme.questions.length > 0 && (
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
                      )}
                      <div className={`p-4 rounded-xl shadow-lg ${
                        theme.id === "history" ? "bg-gradient-to-br from-yellow-400 to-yellow-600 text-black" :
                        theme.id === "nature" ? "bg-gradient-to-br from-green-500 to-green-700 text-white" :
                        theme.id === "culture" ? "bg-gradient-to-br from-blue-500 to-blue-700 text-white" :
                        theme.id === "geography" ? "bg-gradient-to-br from-orange-500 to-red-600 text-white" :
                        theme.id === "mixed" ? "bg-gradient-to-br from-purple-500 to-pink-600 text-white" :
                        "bg-gradient-to-br from-orange-400 to-orange-600 text-white"
                      }`}>
                        <ThemeIcon icon={theme.icon} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-800">{theme.name}</h3>
                        <p className="text-sm text-gray-600">{theme.description}</p>
                        {theme.questions.length > 0 && (
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                              {theme.questions.length} questions available
                            </span>
                            {personalBests[theme.id] && (
                              <span 
                                className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full font-medium flex items-center gap-1"
                                data-testid={`personal-best-${theme.id}`}
                              >
                                <Trophy className="w-3 h-3" />
                                {personalBests[theme.id].rank} - R{personalBests[theme.id].airtime}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      {theme.questions.length === 0 ? (
                        <span className="text-xs bg-gray-200 px-3 py-1 rounded-full font-medium">Coming Soon</span>
                      ) : (
                        <div className="text-yellow-500">
                          <ArrowLeft className="w-6 h-6 rotate-180" />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-6"
            >
              <Button
                onClick={() => setGameState("leaderboard")}
                variant="outline"
                className="w-full border-yellow-500/50 text-yellow-300 bg-yellow-500/10"
                data-testid="button-view-leaderboard"
              >
                <Trophy className="w-5 h-5 mr-2" />
                View Leaderboard
              </Button>
            </motion.div>
          </div>
        )}

        {gameState === "playing" && currentQuestion && (
          <div className="space-y-4" data-testid="quiz-playing">
            <div className="bg-gradient-to-r from-green-800/80 via-black/80 to-blue-800/80 rounded-xl p-4 backdrop-blur-sm border border-white/10 shadow-lg">
              <div className="flex justify-between items-center">
                <motion.div 
                  className="flex flex-col items-center gap-1"
                  animate={{ scale: feedback?.isCorrect ? [1, 1.2, 1] : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-2 text-green-400">
                    <div className="p-2 bg-green-500/20 rounded-full">
                      <Phone className="w-5 h-5" />
                    </div>
                    <span className="font-mono font-bold text-xl" data-testid="text-airtime">R{stats.airtime}</span>
                  </div>
                  <span className="text-xs text-green-300/70">Airtime</span>
                </motion.div>
                
                <div className="flex flex-col items-center">
                  <div className="text-white font-bold text-lg" data-testid="text-progress">
                    {stats.currentQuestion + 1} / {stats.questions.length}
                  </div>
                  <div className="flex gap-1 mt-1">
                    {Array.from({ length: stats.questions.length }).map((_, i) => (
                      <div 
                        key={i} 
                        className={`w-2 h-2 rounded-full transition-all ${
                          i < stats.currentQuestion ? "bg-green-400" :
                          i === stats.currentQuestion ? "bg-yellow-400 scale-125" :
                          "bg-white/20"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                
                <motion.div 
                  className="flex flex-col items-center gap-1"
                  animate={{ scale: feedback && !feedback.isCorrect ? [1, 0.8, 1] : 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="flex items-center gap-2 text-blue-400">
                    <span className="font-mono font-bold text-xl" data-testid="text-data">{stats.data}MB</span>
                    <div className="p-2 bg-blue-500/20 rounded-full">
                      <Signal className="w-5 h-5" />
                    </div>
                  </div>
                  <span className="text-xs text-blue-300/70">Data Bundle</span>
                </motion.div>
              </div>
              
              <div className="mt-3 flex justify-center items-center gap-4">
                <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm font-bold ${
                  currentQuestion.level === "Easy" ? "bg-green-500/30 text-green-300 border border-green-500/50" :
                  currentQuestion.level === "Medium" ? "bg-yellow-500/30 text-yellow-300 border border-yellow-500/50" :
                  "bg-red-500/30 text-red-300 border border-red-500/50"
                }`} data-testid="text-difficulty">
                  <Zap className="w-3 h-3" />
                  {currentQuestion.level}
                </div>
                <span className="text-white/50 text-xs">
                  {stats.currentQuestion < 6 ? "Phase 1" : stats.currentQuestion < 12 ? "Phase 2" : "Final Phase"}
                </span>
                
                {!feedback && (
                  <motion.div 
                    className={`flex items-center gap-2 px-3 py-1 rounded-full font-bold ${
                      timeLeft <= 5 
                        ? "bg-red-500/30 text-red-300 border border-red-500/50" 
                        : timeLeft <= 10 
                        ? "bg-yellow-500/30 text-yellow-300 border border-yellow-500/50"
                        : "bg-white/10 text-white border border-white/20"
                    }`}
                    animate={timeLeft <= 5 ? { scale: [1, 1.1, 1] } : {}}
                    transition={{ duration: 0.5, repeat: timeLeft <= 5 ? Infinity : 0 }}
                    data-testid="text-timer"
                  >
                    <Timer className="w-4 h-4" />
                    <span className="font-mono text-lg">{timeLeft}s</span>
                  </motion.div>
                )}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={stats.currentQuestion}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="bg-gradient-to-br from-white to-gray-50 border-2 border-yellow-500/30 shadow-xl overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-500 via-yellow-500 to-red-500" />
                  <CardContent className="p-6">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-black font-bold text-lg shadow-md">
                        ?
                      </div>
                      <p className="text-lg font-medium leading-relaxed text-gray-800" data-testid="text-question">
                        {currentQuestion.question}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            <div className="grid gap-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrectAnswer = option === currentQuestion.answer;
                const showResult = showExplanation;
                
                let buttonStyle = "bg-white text-gray-800 border-2 border-gray-200 shadow-sm";
                let optionBg = "bg-gray-100";
                
                if (showResult) {
                  if (isCorrectAnswer) {
                    buttonStyle = "bg-gradient-to-r from-green-500 to-green-600 text-white border-2 border-green-400 shadow-lg shadow-green-500/30";
                    optionBg = "bg-green-600";
                  } else if (isSelected && !isCorrectAnswer) {
                    buttonStyle = "bg-gradient-to-r from-red-500 to-red-600 text-white border-2 border-red-400 shadow-lg shadow-red-500/30";
                    optionBg = "bg-red-600";
                  } else {
                    buttonStyle = "bg-gray-100 text-gray-400 border-2 border-gray-200 opacity-60";
                    optionBg = "bg-gray-300";
                  }
                }
                
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <Button
                      variant="outline"
                      className={`w-full p-4 h-auto text-left justify-start text-base rounded-xl transition-all ${buttonStyle} ${
                        !showResult ? "hover-elevate" : ""
                      }`}
                      onClick={() => handleAnswer(option)}
                      disabled={showExplanation}
                      data-testid={`button-option-${index}`}
                    >
                      <span className={`font-bold mr-3 px-2 py-1 rounded ${optionBg} ${showResult && (isCorrectAnswer || isSelected) ? 'text-white' : 'text-gray-600'}`}>
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="flex-1">{option}</span>
                      {showResult && isCorrectAnswer && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        >
                          <CheckCircle className="w-6 h-6 text-white" />
                        </motion.div>
                      )}
                      {showResult && isSelected && !isCorrectAnswer && (
                        <motion.div
                          initial={{ scale: 0 }}
                          animate={{ scale: 1 }}
                          transition={{ type: "spring", stiffness: 500, damping: 25 }}
                        >
                          <XCircle className="w-6 h-6 text-white" />
                        </motion.div>
                      )}
                    </Button>
                  </motion.div>
                );
              })}
            </div>

            <AnimatePresence>
              {feedback && (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`p-6 rounded-xl text-center backdrop-blur-sm border ${
                    feedback.isCorrect 
                      ? "bg-gradient-to-br from-green-500/95 to-green-700/95 border-green-400/50 shadow-lg shadow-green-500/30" 
                      : "bg-gradient-to-br from-red-500/95 to-red-700/95 border-red-400/50 shadow-lg shadow-red-500/30"
                  }`} 
                  data-testid="feedback-message"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 25 }}
                    className="mb-3"
                  >
                    {feedback.isCorrect ? (
                      <div className="inline-flex items-center gap-2">
                        <Sparkles className="w-8 h-8 text-yellow-300" />
                        <span className="text-3xl font-bold text-white">{feedback.message}</span>
                        <Sparkles className="w-8 h-8 text-yellow-300" />
                      </div>
                    ) : (
                      <span className="text-3xl font-bold text-white">{feedback.message}</span>
                    )}
                  </motion.div>
                  
                  {feedback.isCorrect && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-green-200 text-sm mb-2"
                    >
                      +R10 Airtime earned!
                    </motion.div>
                  )}
                  {!feedback.isCorrect && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-200 text-sm mb-2"
                    >
                      -50MB Data lost!
                    </motion.div>
                  )}
                  
                  {showExplanation && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="bg-black/20 rounded-lg p-3 mb-4"
                    >
                      <p className="text-white/95 text-sm" data-testid="text-explanation">
                        {currentQuestion.explanation}
                      </p>
                    </motion.div>
                  )}
                  <Button
                    onClick={nextQuestion}
                    className="bg-white text-gray-800 font-bold shadow-lg"
                    data-testid="button-next"
                  >
                    {stats.currentQuestion + 1 >= stats.questions.length ? "See Results" : "Next Question"}
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {gameState === "gameover" && (
          <div className="text-center space-y-6" data-testid="quiz-gameover">
            <div className="bg-red-900/80 rounded-lg p-8 backdrop-blur">
              <Wifi className="w-16 h-16 mx-auto text-red-400 mb-4 animate-pulse" />
              <h2 className="text-3xl font-bold text-white mb-2">Please Recharge!</h2>
              <p className="text-white/70 mb-6">You've run out of data, my bru!</p>
              
              <div className="bg-black/30 rounded-lg p-4 mb-6">
                <p className="text-green-400 text-xl font-mono">
                  Final Airtime: R{stats.airtime}
                </p>
                <p className="text-white/70 mt-2">
                  You answered {Math.floor(stats.airtime / 10)} questions correctly
                </p>
              </div>
              
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => selectedTheme && startGame(selectedTheme)}
                  className="bg-green-600 text-white"
                  data-testid="button-try-again"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Try Again
                </Button>
                <Button
                  variant="outline"
                  onClick={resetGame}
                  className="border-white/50 text-white"
                  data-testid="button-back-menu"
                >
                  Back to Topics
                </Button>
              </div>
            </div>
          </div>
        )}

        {gameState === "victory" && (
          <div className="text-center space-y-6" data-testid="quiz-victory">
            <div className="bg-gradient-to-b from-yellow-600/80 to-yellow-900/80 rounded-lg p-8 backdrop-blur">
              <RankIcon emoji={emoji} />
              <h2 className="text-3xl font-bold text-white mt-4 mb-2">Quiz Complete!</h2>
              <p className="text-yellow-200 text-xl font-bold mb-6">{rank}</p>
              
              <div className="bg-black/30 rounded-lg p-6 mb-6">
                <p className="text-green-400 text-3xl font-mono font-bold">
                  R{stats.airtime}
                </p>
                <p className="text-white/70 mt-1">Total Airtime Earned</p>
                <div className="mt-4 pt-4 border-t border-white/20">
                  <p className="text-blue-400 text-xl font-mono">
                    {stats.data}MB remaining
                  </p>
                  <p className="text-white/70 mt-1">Data Bundle</p>
                </div>
              </div>
              
              <div className="bg-black/20 rounded-lg p-4 mb-6">
                <p className="text-white/80 text-sm">
                  Correct: {Math.floor(stats.airtime / 10)} / {stats.questions.length}
                </p>
                <div className="w-full bg-black/30 rounded-full h-3 mt-2">
                  <div 
                    className="bg-green-500 h-3 rounded-full transition-all"
                    style={{ width: `${(stats.airtime / 10 / stats.questions.length) * 100}%` }}
                  />
                </div>
              </div>

              {!scoreSaved ? (
                <div className="bg-black/20 rounded-lg p-4 mb-6" data-testid="score-save-form">
                  <p className="text-white font-bold mb-3">Save Your Score!</p>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter your nickname"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      className="bg-white/10 border-white/30 text-white placeholder:text-white/50"
                      maxLength={20}
                      data-testid="input-nickname"
                    />
                    <Button
                      onClick={handleSaveScore}
                      disabled={!nickname.trim() || saveScoreMutation.isPending}
                      className="bg-yellow-500 text-black font-bold"
                      data-testid="button-save-score"
                    >
                      {saveScoreMutation.isPending ? (
                        <span className="animate-spin">...</span>
                      ) : (
                        <>
                          <Save className="w-4 h-4 mr-1" />
                          Save
                        </>
                      )}
                    </Button>
                  </div>
                  {saveScoreMutation.isError && (
                    <p className="text-red-400 text-sm mt-2">Failed to save score. Try again!</p>
                  )}
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-green-500/30 rounded-lg p-4 mb-6 border border-green-500/50"
                  data-testid="score-saved-message"
                >
                  <div className="flex items-center justify-center gap-2 text-green-300">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-bold">Score saved to leaderboard!</span>
                  </div>
                </motion.div>
              )}
              
              <div className="flex flex-col gap-3">
                <Button
                  onClick={() => selectedTheme && startGame(selectedTheme)}
                  className="bg-green-600 text-white"
                  data-testid="button-play-again"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
                <Button
                  variant="outline"
                  onClick={resetGame}
                  className="border-white/50 text-white"
                  data-testid="button-other-topics"
                >
                  Try Other Topics
                </Button>
                <Link href="/">
                  <Button
                    variant="ghost"
                    className="w-full text-white/70"
                    data-testid="button-home-from-victory"
                  >
                    Back to Games
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}

        {gameState === "leaderboard" && (
          <div className="space-y-6" data-testid="quiz-leaderboard">
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-4"
            >
              <div className="inline-flex items-center gap-2 bg-yellow-500/20 px-4 py-2 rounded-full border border-yellow-500/30 mb-4">
                <Trophy className="w-5 h-5 text-yellow-400" />
                <span className="text-yellow-300 font-bold">Top Players</span>
              </div>
              <h2 className="text-2xl text-white font-bold">Leaderboard</h2>
            </motion.div>

            <div className="flex flex-wrap gap-2 justify-center">
              <Button
                size="sm"
                variant={leaderboardTheme === "all" ? "default" : "outline"}
                onClick={() => setLeaderboardTheme("all")}
                className={leaderboardTheme === "all" ? "bg-yellow-500 text-black" : "border-white/30 text-white"}
                data-testid="button-leaderboard-all"
              >
                All Themes
              </Button>
              {quizThemes.filter(t => t.questions.length > 0).map(theme => (
                <Button
                  key={theme.id}
                  size="sm"
                  variant={leaderboardTheme === theme.id ? "default" : "outline"}
                  onClick={() => setLeaderboardTheme(theme.id)}
                  className={leaderboardTheme === theme.id ? "bg-yellow-500 text-black" : "border-white/30 text-white"}
                  data-testid={`button-leaderboard-${theme.id}`}
                >
                  {theme.name}
                </Button>
              ))}
            </div>

            <Card className="bg-gradient-to-b from-black/60 to-black/40 border-yellow-500/30">
              <CardContent className="p-4">
                {leaderboardQuery.isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin w-8 h-8 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-white/70 mt-3">Loading scores...</p>
                  </div>
                ) : leaderboardQuery.isError ? (
                  <div className="text-center py-8">
                    <p className="text-red-400">Failed to load leaderboard</p>
                  </div>
                ) : leaderboardQuery.data && leaderboardQuery.data.length > 0 ? (
                  <div className="space-y-2">
                    {leaderboardQuery.data.slice(0, 10).map((score, index) => (
                      <motion.div
                        key={score.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex items-center gap-3 p-3 rounded-lg ${
                          index === 0 ? "bg-yellow-500/20 border border-yellow-500/30" :
                          index === 1 ? "bg-gray-400/20 border border-gray-400/30" :
                          index === 2 ? "bg-orange-600/20 border border-orange-600/30" :
                          "bg-white/5"
                        }`}
                        data-testid={`leaderboard-entry-${index}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                          index === 0 ? "bg-yellow-500 text-black" :
                          index === 1 ? "bg-gray-400 text-black" :
                          index === 2 ? "bg-orange-600 text-white" :
                          "bg-white/20 text-white"
                        }`}>
                          {index === 0 ? <Medal className="w-4 h-4" /> : index + 1}
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-white" data-testid={`leaderboard-name-${index}`}>{score.playerName}</p>
                          <div className="flex items-center gap-2 text-xs text-white/60">
                            <span>{score.rank}</span>
                            {leaderboardTheme === "all" && (
                              <>
                                <span>•</span>
                                <span className="capitalize">{score.theme}</span>
                              </>
                            )}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-mono font-bold text-green-400" data-testid={`leaderboard-score-${index}`}>R{score.airtime}</p>
                          <p className="text-xs text-white/60">{score.correctAnswers}/{score.totalQuestions}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-white/30 mx-auto mb-3" />
                    <p className="text-white/70">No scores yet!</p>
                    <p className="text-white/50 text-sm">Be the first to play and set a record.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <Button
              onClick={resetGame}
              variant="outline"
              className="w-full border-white/50 text-white"
              data-testid="button-back-from-leaderboard"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Topics
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
