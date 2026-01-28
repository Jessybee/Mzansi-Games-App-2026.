import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import OfflineWrapper from "@/components/OfflineWrapper";
import NotFound from "@/pages/not-found";
import Lobby from "@/pages/Lobby";
import MemoryMatch from "@/pages/MemoryMatch";
import FlappyHadeda from "@/pages/FlappyHadeda";
import EishKom from "@/pages/EishKom";
import Potjiekos from "@/pages/Potjiekos";
import MzansiQuiz from "@/pages/MzansiQuiz";
import LogicPuzzles from "@/pages/LogicPuzzles";
import RankRage from "@/pages/RankRage";
import BushveldMastermind from "@/pages/BushveldMastermind";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Lobby} />
      <Route path="/memory-match" component={MemoryMatch} />
      <Route path="/flappy-hadeda" component={FlappyHadeda} />
      <Route path="/eish-kom" component={EishKom} />
      <Route path="/potjiekos" component={Potjiekos} />
      <Route path="/mzansi-quiz" component={MzansiQuiz} />
      <Route path="/logic-puzzles" component={LogicPuzzles} />
      <Route path="/rank-rage" component={RankRage} />
      <Route path="/bushveld-mastermind" component={BushveldMastermind} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <OfflineWrapper>
          <Toaster />
          <Router />
        </OfflineWrapper>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
