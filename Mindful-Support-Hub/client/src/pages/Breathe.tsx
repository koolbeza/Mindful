import { Layout } from "@/components/Layout";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function Breathe() {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState<"inhale" | "hold" | "exhale">("inhale");
  const [text, setText] = useState("Ready?");

  useEffect(() => {
    if (!isActive) {
      setText("Ready?");
      return;
    }

    let timeout: NodeJS.Timeout;

    const cycle = () => {
      setPhase("inhale");
      setText("Inhale...");
      timeout = setTimeout(() => {
        setPhase("hold");
        setText("Hold...");
        timeout = setTimeout(() => {
          setPhase("exhale");
          setText("Exhale...");
          timeout = setTimeout(() => {
            cycle(); // Loop
          }, 4000); // Exhale 4s
        }, 4000); // Hold 4s
      }, 4000); // Inhale 4s
    };

    cycle();

    return () => clearTimeout(timeout);
  }, [isActive]);

  return (
    <Layout>
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-12">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Box Breathing</h1>
          <p className="text-muted-foreground">4 seconds in, 4 seconds hold, 4 seconds out.</p>
        </div>

        <div className="relative flex items-center justify-center">
          {/* Outer Ring */}
          <motion.div
            animate={{
              scale: isActive ? (phase === "inhale" ? 1.5 : phase === "hold" ? 1.5 : 1) : 1,
              opacity: isActive ? 0.5 : 0.2,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            className="absolute w-48 h-48 rounded-full bg-primary blur-3xl"
          />
          
          {/* Main Circle */}
          <motion.div
            animate={{
              scale: isActive ? (phase === "inhale" ? 1.5 : phase === "hold" ? 1.5 : 1) : 1,
            }}
            transition={{ duration: 4, ease: "easeInOut" }}
            className="w-48 h-48 rounded-full bg-gradient-to-br from-primary to-purple-400 flex items-center justify-center shadow-2xl relative z-10"
          >
            <span className="text-2xl font-bold text-white tracking-widest uppercase">
              {text}
            </span>
          </motion.div>
        </div>

        <Button 
          size="lg" 
          onClick={() => setIsActive(!isActive)}
          className={`min-w-[150px] rounded-full text-lg h-14 ${isActive ? "bg-secondary text-foreground hover:bg-secondary/80" : ""}`}
        >
          {isActive ? "Stop" : "Start"}
        </Button>
      </div>
    </Layout>
  );
}
