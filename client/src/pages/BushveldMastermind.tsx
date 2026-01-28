import BushveldMastermindGame from "@/components/BushveldMastermindGame";
import { useLocation } from "wouter";

export default function BushveldMastermind() {
  const [, setLocation] = useLocation();

  return (
    <BushveldMastermindGame
      onBack={() => setLocation("/")}
      onComplete={() => {}}
      isCompleted={false}
    />
  );
}
