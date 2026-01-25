import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSubmitScore } from "@/hooks/use-scores";
import { Timer, Hash, RotateCcw, PartyPopper } from "lucide-react";
import { Leaderboard } from "./Leaderboard";

interface GameOverModalProps {
  isOpen: boolean;
  moves: number;
  timeSeconds: number;
  onRestart: () => void;
}

export function GameOverModal({ isOpen, moves, timeSeconds, onRestart }: GameOverModalProps) {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const submitScore = useSubmitScore();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    submitScore.mutate(
      { playerName: name, moves, timeSeconds },
      {
        onSuccess: () => {
          setSubmitted(true);
        },
      }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={() => { /* Prevent closing by clicking outside */ }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto bg-white/95 backdrop-blur-xl border-4 border-accent shadow-2xl">
        <DialogHeader className="text-center space-y-4">
          <div className="mx-auto w-16 h-16 bg-accent rounded-full flex items-center justify-center animate-bounce">
            <PartyPopper className="w-8 h-8 text-accent-foreground" />
          </div>
          <DialogTitle className="text-3xl font-display text-primary">Lekker! You Won!</DialogTitle>
          <DialogDescription className="text-lg text-muted-foreground">
            You matched all the pairs. Here's how you did:
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="bg-secondary/10 p-4 rounded-xl flex flex-col items-center justify-center border-2 border-secondary/20">
            <Hash className="w-6 h-6 text-secondary mb-2" />
            <span className="text-sm text-muted-foreground font-bold uppercase tracking-wide">Moves</span>
            <span className="text-3xl font-mono font-bold text-foreground">{moves}</span>
          </div>
          <div className="bg-primary/10 p-4 rounded-xl flex flex-col items-center justify-center border-2 border-primary/20">
            <Timer className="w-6 h-6 text-primary mb-2" />
            <span className="text-sm text-muted-foreground font-bold uppercase tracking-wide">Time</span>
            <span className="text-3xl font-mono font-bold text-foreground">
              {Math.floor(timeSeconds / 60)}:{(timeSeconds % 60).toString().padStart(2, '0')}
            </span>
          </div>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground font-bold">Enter your name for the leaderboard</Label>
              <Input
                id="name"
                placeholder="e.g. Sipho"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={20}
                className="bg-white border-2 border-input focus:border-primary focus:ring-primary/20 text-lg py-6"
                autoFocus
              />
            </div>
            <Button 
              type="submit" 
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-lg h-12 rounded-xl shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all"
              disabled={submitScore.isPending || !name.trim()}
            >
              {submitScore.isPending ? "Submitting..." : "Submit Score"}
            </Button>
          </form>
        ) : (
          <div className="text-center py-4 text-green-600 font-bold bg-green-50 rounded-xl border border-green-200">
            Score submitted successfully!
          </div>
        )}
        
        {/* Leaderboard */}
        <div className="pt-4 border-t">
          <Leaderboard />
        </div>

        <DialogFooter className="sm:justify-center pt-2">
          <Button 
            variant="ghost" 
            onClick={onRestart}
            className="text-muted-foreground hover:text-foreground gap-2 font-display"
          >
            <RotateCcw className="w-4 h-4" />
            Play Again
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
