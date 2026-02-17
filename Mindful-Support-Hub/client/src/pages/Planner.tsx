import { Layout } from "@/components/Layout";
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from "@/hooks/use-tasks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { Plus, Trash2, Calendar as CalendarIcon, CheckSquare, Square } from "lucide-react";
import { format } from "date-fns";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";

export default function Planner() {
  const { data: tasks, isLoading } = useTasks();
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const [newTask, setNewTask] = useState("");
  const [priority, setPriority] = useState("medium");
  const [date, setDate] = useState<Date | undefined>(undefined);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    await createTask.mutateAsync({
      title: newTask,
      priority,
      dueDate: date ? date.toISOString() : undefined,
    });
    setNewTask("");
    setPriority("medium");
    setDate(undefined);
  };

  const sortedTasks = tasks?.sort((a, b) => {
    if (a.completed === b.completed) return 0;
    return a.completed ? 1 : -1;
  });

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        <header>
          <h1 className="text-3xl font-bold">Weekly Planner</h1>
          <p className="text-muted-foreground">Organize your week with intention.</p>
        </header>

        {/* Add Task Form */}
        <form onSubmit={handleAdd} className="bg-card p-4 rounded-2xl border border-border/50 shadow-sm flex flex-col md:flex-row gap-4">
          <Input 
            value={newTask} 
            onChange={e => setNewTask(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1"
          />
          <Select value={priority} onValueChange={setPriority}>
            <SelectTrigger className="w-[140px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low Priority</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High Priority</SelectItem>
            </SelectContent>
          </Select>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className={`w-[140px] justify-start text-left font-normal ${!date && "text-muted-foreground"}`}>
                <CalendarIcon className="mr-2 h-4 w-4" />
                {date ? format(date, "PPP") : <span>Pick a date</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
               <DayPicker
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  initialFocus
                  className="p-3"
                />
            </PopoverContent>
          </Popover>
          <Button type="submit" disabled={!newTask.trim()}>
            <Plus className="w-5 h-5" />
          </Button>
        </form>

        {/* Task List */}
        <div className="space-y-3">
          {isLoading ? (
             <div className="space-y-4">
               {[1,2,3].map(i => <div key={i} className="h-16 bg-secondary/30 rounded-xl animate-pulse" />)}
             </div>
          ) : sortedTasks && sortedTasks.length > 0 ? (
            sortedTasks.map(task => (
              <div 
                key={task.id} 
                className={`group flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  task.completed 
                    ? "bg-secondary/20 border-border/20 opacity-60" 
                    : "bg-card border-border/50 hover:shadow-md"
                }`}
              >
                <button 
                  onClick={() => updateTask.mutate({ id: task.id, completed: !task.completed })}
                  className="text-primary hover:scale-110 transition-transform"
                >
                  {task.completed ? <CheckSquare className="w-6 h-6" /> : <Square className="w-6 h-6" />}
                </button>
                
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${task.completed && "line-through text-muted-foreground"}`}>
                    {task.title}
                  </p>
                  <div className="flex gap-3 text-xs text-muted-foreground mt-1">
                    <span className={`px-2 py-0.5 rounded-full ${
                      task.priority === 'high' ? 'bg-red-100 text-red-600' :
                      task.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      {task.priority}
                    </span>
                    {task.dueDate && (
                      <span className="flex items-center gap-1">
                        <CalendarIcon className="w-3 h-3" />
                        {format(new Date(task.dueDate), "MMM d")}
                      </span>
                    )}
                  </div>
                </div>

                <Button 
                  variant="ghost" 
                  size="icon"
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
                  onClick={() => deleteTask.mutate(task.id)}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No tasks yet. Enjoy your free time!</p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
