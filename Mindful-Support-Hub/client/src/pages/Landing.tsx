import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles, ShieldCheck, Heart } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <nav className="p-6 flex justify-between items-center max-w-7xl mx-auto w-full">
        <div className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          MindFlow
        </div>
        <a href="/api/login">
          <Button variant="outline" className="rounded-full px-6">Log In</Button>
        </a>
      </nav>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary text-secondary-foreground text-sm font-medium mb-4">
            <Sparkles className="w-4 h-4" />
            <span>Your personal mental wellness companion</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.1]">
            Find clarity <br />
            <span className="text-primary">in the chaos.</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            Track your mood, build healthy habits, and reframe negative thoughts with our 
            CBT-based journal. All in one calming, private space.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <a href="/api/login">
              <Button size="lg" className="rounded-full text-lg h-14 px-8 shadow-xl shadow-primary/20 hover:scale-105 transition-transform">
                Get Started for Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-20 text-left">
            <div className="p-6 rounded-3xl bg-card border border-border/50 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-blue-100 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Private & Secure</h3>
              <p className="text-muted-foreground">Your thoughts are yours alone. We prioritize privacy in everything we build.</p>
            </div>
            <div className="p-6 rounded-3xl bg-card border border-border/50 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-purple-100 flex items-center justify-center mb-4">
                <Heart className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Evidence Based</h3>
              <p className="text-muted-foreground">Built on CBT principles to effectively help you manage anxiety and stress.</p>
            </div>
            <div className="p-6 rounded-3xl bg-card border border-border/50 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-pink-100 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6 text-pink-600" />
              </div>
              <h3 className="text-xl font-bold mb-2">Beautifully Simple</h3>
              <p className="text-muted-foreground">A calming interface designed to be a peaceful moment in your day.</p>
            </div>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border/50">
        <p>&copy; {new Date().getFullYear()} MindFlow. Take care of yourself.</p>
      </footer>
    </div>
  );
}
