import { useAuth } from "@/hooks/use-auth";
import { Layout } from "@/components/Layout";
import { MoodChart } from "@/components/MoodChart";
import { useTasks } from "@/hooks/use-tasks";
import { useHabits } from "@/hooks/use-habits";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { CheckCircle2, ArrowRight, Smile, BookOpen, Clock } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { user } = useAuth();
  const { data: tasks } = useTasks();
  const { data: habits } = useHabits();

  const activeTasks = tasks?.filter(t => !t.completed) || [];
  const habitsCount = habits?.length || 0;
  const habitsDoneToday = habits?.filter(h => {
    const today = new Date().toISOString().split('T')[0];
    return h.logs?.some(l => l.completedAt.toString().startsWith(today));
  }).length || 0;

  return (
    <Layout>
      <div className="space-y-8">
        <header>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-2"
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}, {user?.firstName || "Friend"}
            </h1>
            <p className="text-lg text-muted-foreground">
              Ready to take a moment for yourself today?
            </p>
          </motion.div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Mood Summary Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="col-span-1 lg:col-span-2 bg-card rounded-3xl p-6 shadow-sm border border-border/50"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Smile className="w-5 h-5 text-primary" />
                Mood Trends
              </h2>
              <Link href="/mood">
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                  View History
                </Button>
              </Link>
            </div>
            <MoodChart />
          </motion.div>

          {/* Quick Actions Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-3xl p-6 border border-primary/10 flex flex-col justify-between"
          >
            <div>
              <h2 className="text-xl font-bold mb-4">Quick Check-in</h2>
              <p className="text-muted-foreground mb-6">Take a moment to breathe and reflect.</p>
            </div>
            <div className="space-y-3">
              <Link href="/mood">
                <Button className="w-full justify-between" size="lg">
                  Log Mood <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/breathe">
                <Button variant="secondary" className="w-full justify-between bg-white/50 hover:bg-white/80" size="lg">
                  Breathe <Clock className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Tasks Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-3xl p-6 shadow-sm border border-border/50"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                Tasks
              </h2>
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                {activeTasks.length} left
              </span>
            </div>
            <div className="space-y-3">
              {activeTasks.slice(0, 3).map(task => (
                <div key={task.id} className="p-3 rounded-xl bg-secondary/30 flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${
                    task.priority === 'high' ? 'bg-red-400' : 
                    task.priority === 'medium' ? 'bg-yellow-400' : 'bg-green-400'
                  }`} />
                  <span className="text-sm font-medium truncate">{task.title}</span>
                </div>
              ))}
              {activeTasks.length === 0 && (
                <p className="text-muted-foreground text-sm italic">All caught up!</p>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-border/50">
              <Link href="/planner">
                <Button variant="link" className="px-0 w-full">View Planner</Button>
              </Link>
            </div>
          </motion.div>

          {/* Habits Snapshot */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-card rounded-3xl p-6 shadow-sm border border-border/50"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-500" />
                Daily Habits
              </h2>
              <span className="text-xs font-medium px-2 py-1 rounded-full bg-secondary text-secondary-foreground">
                {habitsDoneToday}/{habitsCount}
              </span>
            </div>
            <div className="w-full bg-secondary/50 rounded-full h-3 mb-4 overflow-hidden">
              <div 
                className="bg-blue-500 h-full rounded-full transition-all duration-500"
                style={{ width: `${habitsCount ? (habitsDoneToday / habitsCount) * 100 : 0}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground">
              {habitsCount === 0 ? "No habits set yet." : 
               habitsDoneToday === habitsCount ? "All done for today! 🎉" : 
               "Keep going, you're doing great."}
            </p>
            <div className="mt-4 pt-4 border-t border-border/50">
              <Link href="/habits">
                <Button variant="link" className="px-0 w-full">View Habits</Button>
              </Link>
            </div>
          </motion.div>
          
          {/* Journal Promo */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-card rounded-3xl p-6 shadow-sm border border-border/50"
          >
             <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-purple-500" />
                Reflect
              </h2>
            </div>
            <p className="text-sm text-muted-foreground mb-4">
              Feeling overwhelmed? Try the CBT journal to reframe your thoughts.
            </p>
            <Link href="/journal">
              <Button variant="outline" className="w-full">
                New Entry
              </Button>
            </Link>
          </motion.div>

        </div>
      </div>
    </Layout>
  );
}
