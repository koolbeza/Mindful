import { Layout } from "@/components/Layout";
import { useHabits, useCreateHabit, useLogHabit, useDeleteHabit } from "@/hooks/use-habits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Plus, Check, Trash2 } from "lucide-react";
import { motion } from "framer-motion";

export default function Habits() {
  const { data: habits, isLoading } = useHabits();
  const createHabit = useCreateHabit();
  const logHabit = useLogHabit();
  const deleteHabit = useDeleteHabit();
  
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newHabit, setNewHabit] = useState({ title: "", frequency: "daily", timeOfDay: "morning" });

  const handleCreate = async () => {
    if (!newHabit.title) return;
    await createHabit.mutateAsync(newHabit);
    setIsDialogOpen(false);
    setNewHabit({ title: "", frequency: "daily", timeOfDay: "morning" });
  };

  const isCompletedToday = (logs: any[]) => {
    const today = new Date().toISOString().split('T')[0];
    return logs?.some(log => log.completedAt.toString().startsWith(today));
  };

  const toggleHabit = async (id: number, isDone: boolean) => {
    if (isDone) return; // Currently only supporting checking off
    await logHabit.mutateAsync({ id });
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Habits</h1>
            <p className="text-muted-foreground">Build consistency, one day at a time.</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-xl shadow-lg shadow-primary/25">
                <Plus className="w-5 h-5 mr-2" /> New Habit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create a new habit</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Habit Title</label>
                  <Input 
                    placeholder="e.g. Drink water, Read 10 mins" 
                    value={newHabit.title}
                    onChange={(e) => setNewHabit({ ...newHabit, title: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Frequency</label>
                    <Select 
                      value={newHabit.frequency} 
                      onValueChange={(val) => setNewHabit({...newHabit, frequency: val})}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Time of Day</label>
                    <Select 
                      value={newHabit.timeOfDay} 
                      onValueChange={(val) => setNewHabit({...newHabit, timeOfDay: val})}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="morning">Morning</SelectItem>
                        <SelectItem value="afternoon">Afternoon</SelectItem>
                        <SelectItem value="evening">Evening</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button className="w-full" onClick={handleCreate} disabled={!newHabit.title}>
                  Create Habit
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {[1,2,3].map(i => <div key={i} className="h-32 bg-secondary/30 rounded-3xl animate-pulse" />)}
           </div>
        ) : habits && habits.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {habits.map((habit) => {
              const isDone = isCompletedToday(habit.logs);
              return (
                <motion.div
                  key={habit.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={`relative p-6 rounded-3xl border transition-all duration-300 ${
                    isDone 
                      ? "bg-green-500/10 border-green-500/20" 
                      : "bg-card border-border/50 hover:shadow-lg hover:border-primary/30"
                  }`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                      {habit.timeOfDay}
                    </span>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 text-muted-foreground hover:text-destructive -mr-2 -mt-2"
                      onClick={() => deleteHabit.mutate(habit.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <h3 className={`text-xl font-bold mb-6 ${isDone ? "text-green-700 dark:text-green-300 line-through decoration-2" : "text-foreground"}`}>
                    {habit.title}
                  </h3>

                  <button
                    onClick={() => toggleHabit(habit.id, isDone)}
                    disabled={isDone}
                    className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition-all duration-200 ${
                      isDone
                        ? "bg-green-500 text-white cursor-default shadow-sm"
                        : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20 hover:scale-[1.02]"
                    }`}
                  >
                    {isDone ? (
                      <>
                        <Check className="w-5 h-5" /> Done
                      </>
                    ) : "Mark Complete"}
                  </button>
                </motion.div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-dashed border-border">
            <h3 className="text-xl font-medium text-muted-foreground mb-2">No habits yet</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Start small. Add a habit you want to build into your daily routine.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
