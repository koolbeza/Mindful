import { Layout } from "@/components/Layout";
import { useJournal, useCreateJournalEntry } from "@/hooks/use-journal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useState } from "react";
import { Plus, BookOpen } from "lucide-react";
import { format } from "date-fns";

export default function Journal() {
  const { data: entries, isLoading } = useJournal();
  const createEntry = useCreateJournalEntry();
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState({
    situation: "",
    automaticThought: "",
    emotion: "",
    evidenceFor: "",
    evidenceAgainst: "",
    balancedThought: ""
  });

  const handleSubmit = async () => {
    await createEntry.mutateAsync(formData);
    setOpen(false);
    setFormData({
      situation: "",
      automaticThought: "",
      emotion: "",
      evidenceFor: "",
      evidenceAgainst: "",
      balancedThought: ""
    });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">CBT Thought Journal</h1>
            <p className="text-muted-foreground">Challenge negative thoughts and find balance.</p>
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="rounded-xl shadow-lg shadow-primary/25">
                <Plus className="w-5 h-5 mr-2" /> New Entry
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>New Thought Record</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="font-medium">1. Situation</label>
                  <p className="text-xs text-muted-foreground">What happened? Who, what, when, where?</p>
                  <Input 
                    value={formData.situation} 
                    onChange={e => setFormData({...formData, situation: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-medium">2. Automatic Thought</label>
                  <p className="text-xs text-muted-foreground">What went through your mind?</p>
                  <Textarea 
                    value={formData.automaticThought} 
                    onChange={e => setFormData({...formData, automaticThought: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-medium">3. Emotion</label>
                  <p className="text-xs text-muted-foreground">How did you feel? (e.g. Anxious 80%)</p>
                  <Input 
                    value={formData.emotion} 
                    onChange={e => setFormData({...formData, emotion: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-medium">4. Evidence For</label>
                    <p className="text-xs text-muted-foreground">Facts supporting the thought.</p>
                    <Textarea 
                      className="h-24"
                      value={formData.evidenceFor} 
                      onChange={e => setFormData({...formData, evidenceFor: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="font-medium">5. Evidence Against</label>
                    <p className="text-xs text-muted-foreground">Facts contradicting the thought.</p>
                    <Textarea 
                      className="h-24"
                      value={formData.evidenceAgainst} 
                      onChange={e => setFormData({...formData, evidenceAgainst: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="font-medium">6. Balanced Thought</label>
                  <p className="text-xs text-muted-foreground">A more realistic way to view the situation.</p>
                  <Textarea 
                    value={formData.balancedThought} 
                    onChange={e => setFormData({...formData, balancedThought: e.target.value})}
                    className="border-primary/50 bg-primary/5"
                  />
                </div>
                <Button className="w-full" onClick={handleSubmit} disabled={!formData.situation}>
                  Save Entry
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
           <div className="grid gap-6">
             {[1,2].map(i => <div key={i} className="h-48 bg-secondary/30 rounded-3xl animate-pulse" />)}
           </div>
        ) : entries && entries.length > 0 ? (
          <div className="grid gap-6">
            {entries.map(entry => (
              <Card key={entry.id} className="overflow-hidden border-border/50 hover:shadow-lg transition-shadow">
                <CardHeader className="bg-secondary/30 pb-4">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg font-bold">{entry.situation}</CardTitle>
                    <span className="text-xs text-muted-foreground font-mono">
                      {format(new Date(entry.createdAt), "PPP")}
                    </span>
                  </div>
                  <div className="flex gap-2 text-sm text-muted-foreground mt-2">
                    <span className="font-semibold text-destructive">Thought:</span> {entry.automaticThought}
                  </div>
                </CardHeader>
                <CardContent className="pt-6 grid gap-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div className="p-3 bg-red-50 dark:bg-red-900/10 rounded-xl">
                      <p className="font-semibold text-red-600 mb-1">Evidence For</p>
                      <p className="text-muted-foreground">{entry.evidenceFor}</p>
                    </div>
                    <div className="p-3 bg-green-50 dark:bg-green-900/10 rounded-xl">
                      <p className="font-semibold text-green-600 mb-1">Evidence Against</p>
                      <p className="text-muted-foreground">{entry.evidenceAgainst}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-primary/10 rounded-xl border border-primary/20">
                    <p className="font-bold text-primary mb-1">Balanced Perspective</p>
                    <p>{entry.balancedThought}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-secondary/20 rounded-3xl border border-dashed border-border">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-xl font-medium text-muted-foreground mb-2">Your journal is empty</h3>
            <p className="text-muted-foreground max-w-sm mx-auto">
              Challenging your automatic thoughts is a powerful way to reduce anxiety. Try creating your first entry.
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
}
