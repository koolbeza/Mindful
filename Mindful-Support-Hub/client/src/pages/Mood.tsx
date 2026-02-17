import { Layout } from "@/components/Layout";
import { useMoods, useCreateMood } from "@/hooks/use-moods";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { format, parseISO } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Smile, Meh, Frown, Angry, Heart } from "lucide-react";

const MOODS = [
  { score: 1, label: "Awful", icon: Angry, color: "text-red-500", bg: "bg-red-100" },
  { score: 2, label: "Bad", icon: Frown, color: "text-orange-500", bg: "bg-orange-100" },
  { score: 3, label: "Okay", icon: Meh, color: "text-yellow-500", bg: "bg-yellow-100" },
  { score: 4, label: "Good", icon: Smile, color: "text-green-500", bg: "bg-green-100" },
  { score: 5, label: "Great", icon: Heart, color: "text-pink-500", bg: "bg-pink-100" },
];

export default function Mood() {
  const { data: entries, isLoading } = useMoods();
  const createMood = useCreateMood();
  
  const [selectedScore, setSelectedScore] = useState<number | null>(null);
  const [note, setNote] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!selectedScore) return;
    setIsSubmitting(true);
    try {
      const moodConfig = MOODS.find(m => m.score === selectedScore);
      await createMood.mutateAsync({
        score: selectedScore,
        mood: moodConfig?.label || "Unknown",
        note: note
      });
      setSelectedScore(null);
      setNote("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold mb-2">Mood Tracker</h1>
          <p className="text-muted-foreground">How are you feeling right now?</p>
        </header>

        {/* Input Section */}
        <section className="bg-card p-6 md:p-8 rounded-3xl shadow-sm border border-border/50">
          <div className="flex justify-between items-center gap-2 mb-8">
            {MOODS.map((mood) => {
              const Icon = mood.icon;
              const isSelected = selectedScore === mood.score;
              return (
                <button
                  key={mood.score}
                  onClick={() => setSelectedScore(mood.score)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl transition-all duration-300 ${
                    isSelected ? `${mood.bg} scale-110 shadow-lg` : "hover:bg-secondary"
                  }`}
                >
                  <Icon 
                    className={`w-8 h-8 md:w-10 md:h-10 ${isSelected ? mood.color : "text-muted-foreground"}`} 
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <span className={`text-xs font-medium ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>
                    {mood.label}
                  </span>
                </button>
              );
            })}
          </div>

          <AnimatePresence>
            {selectedScore && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4 overflow-hidden"
              >
                <Textarea
                  placeholder="What's on your mind? (Optional)"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="rounded-xl border-border/50 focus:border-primary resize-none min-h-[100px]"
                />
                <Button 
                  onClick={handleSubmit} 
                  disabled={isSubmitting}
                  className="w-full rounded-xl h-12 text-lg font-medium"
                >
                  {isSubmitting ? "Saving..." : "Log Mood"}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* History Section */}
        <section className="space-y-4">
          <h2 className="text-xl font-bold px-1">Recent Entries</h2>
          {isLoading ? (
            <div className="text-center p-8 text-muted-foreground">Loading history...</div>
          ) : entries && entries.length > 0 ? (
            <div className="grid gap-4">
              {entries.map((entry) => {
                const moodConfig = MOODS.find(m => m.score === entry.score);
                const Icon = moodConfig?.icon || Smile;
                return (
                  <motion.div 
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card p-4 rounded-2xl border border-border/50 flex gap-4 items-start"
                  >
                    <div className={`p-3 rounded-xl ${moodConfig?.bg || "bg-secondary"}`}>
                      <Icon className={`w-6 h-6 ${moodConfig?.color || "text-primary"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start">
                        <h3 className="font-semibold text-foreground">{entry.mood}</h3>
                        <span className="text-xs text-muted-foreground">
                          {format(parseISO(entry.createdAt.toString()), "MMM d, h:mm a")}
                        </span>
                      </div>
                      {entry.note && (
                        <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                          {entry.note}
                        </p>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="text-center p-12 bg-secondary/30 rounded-3xl border border-dashed border-border">
              <p className="text-muted-foreground">No entries yet. How are you feeling?</p>
            </div>
          )}
        </section>
      </div>
    </Layout>
  );
}
