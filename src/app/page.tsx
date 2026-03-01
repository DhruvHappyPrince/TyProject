import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Zap, 
  LayoutDashboard, 
  BarChart3, 
  Users, 
  ArrowRight, 
  CheckCircle2,
  FileJson
} from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="px-4 lg:px-6 h-16 flex items-center border-b sticky top-0 bg-background/95 backdrop-blur z-50">
        <Link className="flex items-center justify-center gap-2" href="#">
          <div className="bg-primary p-1 rounded-md">
             <Zap className="h-6 w-6 text-primary-foreground" />
          </div>
          <span className="font-bold text-xl tracking-tight">AgileWise</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6 items-center">
          <Link className="text-sm font-medium hover:text-primary transition-colors" href="/login">
            Login
          </Link>
          <Link href="/signup">
            <Button size="sm">Get Started</Button>
          </Link>
        </nav>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48 bg-muted/40">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center space-y-4 text-center">
              <div className="space-y-2">
                <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl lg:text-6xl/none max-w-[800px]">
                  Master Scrum with <span className="text-primary">AI-Powered</span> Precision
                </h1>
                <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl">
                  Automate SRS extraction, predict project timelines, and manage your team with the smartest Scrum tool ever built.
                </p>
              </div>
              <div className="space-x-4">
                <Link href="/signup">
                  <Button size="lg" className="px-8">
                    Start Your Project <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              <Card className="relative overflow-hidden group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <FileJson className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>AI SRS Extraction</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Upload your SRS document and let our AI instantly generate your product backlog and initial tasks.
                  </p>
                </CardContent>
              </Card>
              <Card className="relative overflow-hidden group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <BarChart3 className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Timeline Prediction</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Proactively identify potential delays with AI predictions based on team velocity and client requests.
                  </p>
                </CardContent>
              </Card>
              <Card className="relative overflow-hidden group hover:border-primary/50 transition-colors">
                <CardHeader>
                  <LayoutDashboard className="h-10 w-10 text-primary mb-2" />
                  <CardTitle>Real-time Kanban</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">
                    Collaborate seamlessly with your team using our intuitive, real-time interactive Kanban boards.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Trust Section */}
        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted/20">
          <div className="container px-4 md:px-6 mx-auto">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <h2 className="text-3xl font-bold tracking-tighter md:text-4xl">Why AgileWise?</h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 w-full pt-8">
                {[
                  "Enforces Scrum Principles",
                  "Built-in Chat System",
                  "Automated Empirical Metrics",
                  "Client Feedback Portal"
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-2 justify-center p-4 bg-background rounded-lg border shadow-sm">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                    <span className="font-medium">{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="w-full py-6 px-4 md:px-6 border-t">
        <div className="container flex flex-col md:flex-row items-center justify-between gap-4 mx-auto">
          <p className="text-xs text-muted-foreground">
            © 2024 AgileWise Inc. All rights reserved.
          </p>
          <nav className="flex gap-4 sm:gap-6">
            <Link className="text-xs hover:underline underline-offset-4 text-muted-foreground" href="#">
              Terms of Service
            </Link>
            <Link className="text-xs hover:underline underline-offset-4 text-muted-foreground" href="#">
              Privacy Policy
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
