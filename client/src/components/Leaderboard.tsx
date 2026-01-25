import { useScores } from "@/hooks/use-scores";
import { Trophy, Medal, Timer } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export function Leaderboard() {
  const { data: scores, isLoading } = useScores();

  // Sort scores by moves (asc) then time (asc)
  const sortedScores = scores?.sort((a, b) => {
    if (a.moves === b.moves) {
      return a.timeSeconds - b.timeSeconds;
    }
    return a.moves - b.moves;
  }) || [];

  const topScores = sortedScores.slice(0, 5);

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-secondary/20 shadow-xl p-6 w-full max-w-md">
      <div className="flex items-center gap-3 mb-6 border-b border-secondary/10 pb-4">
        <div className="p-2 bg-accent/20 rounded-lg text-accent-foreground">
          <Trophy className="w-6 h-6" />
        </div>
        <h2 className="text-2xl font-display font-bold text-foreground">Top Players</h2>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <Skeleton className="w-8 h-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
          ))
        ) : topScores.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground italic">
            No scores yet. Be the first!
          </div>
        ) : (
          topScores.map((score, index) => (
            <div 
              key={index}
              className={cn(
                "flex items-center justify-between p-3 rounded-xl transition-colors hover:bg-secondary/5",
                index === 0 && "bg-gradient-to-r from-yellow-100/50 to-transparent border border-yellow-200/50"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono text-sm",
                  index === 0 ? "bg-yellow-400 text-yellow-900" :
                  index === 1 ? "bg-slate-300 text-slate-700" :
                  index === 2 ? "bg-orange-300 text-orange-800" :
                  "bg-secondary/10 text-secondary-foreground"
                )}>
                  {index + 1}
                </div>
                <div>
                  <div className="font-bold text-foreground">{score.playerName}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-2">
                    <span className="flex items-center gap-1"><Medal className="w-3 h-3" /> {score.moves} moves</span>
                  </div>
                </div>
              </div>
              <div className="font-mono text-sm font-bold text-secondary flex items-center gap-1 bg-secondary/10 px-2 py-1 rounded-md">
                <Timer className="w-3 h-3" />
                {formatTime(score.timeSeconds)}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
