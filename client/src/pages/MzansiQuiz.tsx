import { useState, useCallback, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Wifi, Phone, BookOpen, Map, Music, Trophy, Utensils, Crown, Star, Home, Flag, Camera, RotateCcw, CheckCircle, XCircle } from "lucide-react";
import { quizThemes, successMessages, failMessages, getRank, type QuizQuestion, type QuizTheme } from "@/data/quizData";

type GameState = "menu" | "playing" | "gameover" | "victory";

interface GameStats {
  airtime: number;
  data: number;
  currentQuestion: number;
  questions: QuizQuestion[];
}

const shuffleArray = <T,>(array: T[]): T[] => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const ThemeIcon = ({ icon }: { icon: string }) => {
  switch (icon) {
    case "BookOpen": return <BookOpen className="w-8 h-8" />;
    case "Map": return <Map className="w-8 h-8" />;
    case "Music": return <Music className="w-8 h-8" />;
    case "Trophy": return <Trophy className="w-8 h-8" />;
    case "Utensils": return <Utensils className="w-8 h-8" />;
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

  const startGame = useCallback((theme: QuizTheme) => {
    if (theme.questions.length === 0) return;
    
    const shuffledQuestions = shuffleArray(theme.questions).map(q => ({
      ...q,
      options: shuffleArray(q.options)
    }));
    
    setSelectedTheme(theme);
    setStats({
      airtime: 0,
      data: 250,
      currentQuestion: 0,
      questions: shuffledQuestions
    });
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
    setGameState("playing");
  }, []);

  const handleAnswer = useCallback((answer: string) => {
    if (feedback) return;
    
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
        setTimeout(() => setGameState("gameover"), 1500);
        return;
      }
    }
    
    setShowExplanation(true);
  }, [feedback, stats]);

  const nextQuestion = useCallback(() => {
    const nextQ = stats.currentQuestion + 1;
    
    if (nextQ >= stats.questions.length) {
      setGameState("victory");
      return;
    }
    
    setStats(prev => ({ ...prev, currentQuestion: nextQ }));
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
  }, [stats.currentQuestion, stats.questions.length]);

  const resetGame = useCallback(() => {
    setGameState("menu");
    setSelectedTheme(null);
    setFeedback(null);
    setShowExplanation(false);
    setSelectedAnswer(null);
  }, []);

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
            <div className="text-center mb-8">
              <h2 className="text-xl text-yellow-400 font-bold mb-2">Choose Your Topic</h2>
              <p className="text-white/70">Test your knowledge of Mzansi!</p>
            </div>
            
            <div className="grid gap-4">
              {quizThemes.map((theme) => (
                <Card 
                  key={theme.id}
                  className={`cursor-pointer transition-all ${
                    theme.questions.length > 0 
                      ? "hover:scale-[1.02] hover:shadow-lg bg-white/95" 
                      : "opacity-50 cursor-not-allowed bg-white/50"
                  }`}
                  onClick={() => theme.questions.length > 0 && startGame(theme)}
                  data-testid={`button-theme-${theme.id}`}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${
                      theme.id === "history" ? "bg-yellow-500 text-black" :
                      theme.id === "geography" ? "bg-green-600 text-white" :
                      theme.id === "culture" ? "bg-blue-600 text-white" :
                      theme.id === "sports" ? "bg-red-600 text-white" :
                      "bg-orange-500 text-white"
                    }`}>
                      <ThemeIcon icon={theme.icon} />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-lg">{theme.name}</h3>
                      <p className="text-sm text-gray-600">{theme.description}</p>
                      {theme.questions.length > 0 && (
                        <span className="text-xs text-green-600 font-medium">
                          {theme.questions.length} questions
                        </span>
                      )}
                    </div>
                    {theme.questions.length === 0 && (
                      <span className="text-xs bg-gray-200 px-2 py-1 rounded">Coming Soon</span>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {gameState === "playing" && currentQuestion && (
          <div className="space-y-4" data-testid="quiz-playing">
            <div className="flex justify-between items-center bg-black/50 rounded-lg p-3 backdrop-blur">
              <div className="flex items-center gap-2 text-green-400">
                <Phone className="w-5 h-5" />
                <span className="font-mono font-bold" data-testid="text-airtime">R{stats.airtime}</span>
                <span className="text-xs text-white/50">Airtime</span>
              </div>
              <div className="text-white/70 text-sm" data-testid="text-progress">
                {stats.currentQuestion + 1} / {stats.questions.length}
              </div>
              <div className="flex items-center gap-2 text-blue-400">
                <Wifi className="w-5 h-5" />
                <span className="font-mono font-bold" data-testid="text-data">{stats.data}MB</span>
                <span className="text-xs text-white/50">Data</span>
              </div>
            </div>

            <div className={`text-xs px-2 py-1 rounded inline-block ${
              currentQuestion.level === "Easy" ? "bg-green-500 text-white" :
              currentQuestion.level === "Medium" ? "bg-yellow-500 text-black" :
              "bg-red-500 text-white"
            }`} data-testid="text-difficulty">
              {currentQuestion.level}
            </div>

            <Card className="bg-white">
              <CardContent className="p-6">
                <p className="text-lg font-medium leading-relaxed" data-testid="text-question">
                  {currentQuestion.question}
                </p>
              </CardContent>
            </Card>

            <div className="grid gap-3">
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedAnswer === option;
                const isCorrectAnswer = option === currentQuestion.answer;
                const showResult = showExplanation;
                
                let buttonStyle = "bg-white text-black border-2 border-gray-200";
                
                if (showResult) {
                  if (isCorrectAnswer) {
                    buttonStyle = "bg-green-500 text-white border-2 border-green-600";
                  } else if (isSelected && !isCorrectAnswer) {
                    buttonStyle = "bg-red-500 text-white border-2 border-red-600";
                  } else {
                    buttonStyle = "bg-gray-100 text-gray-500 border-2 border-gray-200";
                  }
                }
                
                return (
                  <Button
                    key={index}
                    variant="outline"
                    className={`w-full p-4 h-auto text-left justify-start text-base ${buttonStyle} ${
                      !showResult ? "hover-elevate" : ""
                    }`}
                    onClick={() => handleAnswer(option)}
                    disabled={showExplanation}
                    data-testid={`button-option-${index}`}
                  >
                    <span className="font-bold mr-3 opacity-50">{String.fromCharCode(65 + index)}.</span>
                    {option}
                    {showResult && isCorrectAnswer && (
                      <CheckCircle className="w-5 h-5 ml-auto text-white" />
                    )}
                    {showResult && isSelected && !isCorrectAnswer && (
                      <XCircle className="w-5 h-5 ml-auto text-white" />
                    )}
                  </Button>
                );
              })}
            </div>

            {feedback && (
              <div className={`p-4 rounded-lg text-center ${
                feedback.isCorrect ? "bg-green-500/90" : "bg-red-500/90"
              }`} data-testid="feedback-message">
                <p className="text-2xl font-bold text-white mb-2">{feedback.message}</p>
                {showExplanation && (
                  <p className="text-white/90 text-sm mb-4" data-testid="text-explanation">
                    {currentQuestion.explanation}
                  </p>
                )}
                <Button
                  onClick={nextQuestion}
                  className="bg-white text-black"
                  data-testid="button-next"
                >
                  {stats.currentQuestion + 1 >= stats.questions.length ? "See Results" : "Next Question"}
                </Button>
              </div>
            )}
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
      </div>
    </div>
  );
}
