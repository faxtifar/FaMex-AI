import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Zap, Layers, BookMarked, TrendingUp, ArrowRight, Github } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-accent/5">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container flex items-center justify-between py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-accent-foreground font-bold">
              F
            </div>
            <span className="text-xl font-bold">Famex</span>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/chat" className="text-sm font-medium hover:text-accent smooth-transition">
                  Dashboard
                </Link>
                <span className="text-sm text-muted-foreground">Welcome, {user?.name}</span>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="sm">Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container py-20 md:py-32">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
                Compare AI Models in <span className="gradient-text">Real Time</span>
              </h1>
              <p className="text-lg text-muted-foreground md:text-xl">
                Test multiple AI models simultaneously, compare responses side-by-side, and build your personal library of the best answers.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              {isAuthenticated ? (
                <Link href="/chat">
                  <Button size="lg" className="w-full sm:w-auto gap-2">
                    Open Dashboard <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()} className="w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2">
                    Get Started <ArrowRight className="h-4 w-4" />
                  </Button>
                </a>
              )}
              <Button size="lg" variant="outline" className="w-full sm:w-auto gap-2">
                <Github className="h-4 w-4" />
                Learn More
              </Button>
            </div>

            <div className="pt-4 text-sm text-muted-foreground">
              ✨ No credit card required • Start comparing instantly
            </div>
          </div>

          {/* Hero Image Placeholder */}
          <div className="relative h-96 md:h-full min-h-96 rounded-2xl border border-border/50 bg-gradient-to-br from-accent/10 to-purple-500/10 overflow-hidden">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4">
                <Layers className="h-16 w-16 mx-auto text-accent/40" />
                <p className="text-muted-foreground">Multi-Model Chat Interface</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="container py-20 md:py-32 border-t border-border/40">
        <div className="space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Powerful Features</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to evaluate and compare AI models effectively
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/50 hover:border-accent/50 smooth-transition">
                <CardHeader>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-accent/10">
                      <feature.icon className="h-5 w-5 text-accent" />
                    </div>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-20 md:py-32">
        <div className="rounded-2xl border border-border/50 bg-gradient-to-r from-accent/10 to-purple-500/10 p-8 md:p-16 text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Compare?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Start testing multiple AI models today and discover which one works best for your needs.
          </p>
          {isAuthenticated ? (
            <Link href="/chat">
              <Button size="lg" className="gap-2">
                Go to Chat <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="lg" className="gap-2">
                Sign In to Start <ArrowRight className="h-4 w-4" />
              </Button>
            </a>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 bg-muted/30 py-12">
        <div className="container">
          <div className="grid gap-8 md:grid-cols-4 mb-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-accent text-accent-foreground text-sm font-bold">
                  F
                </div>
                <span className="font-bold">Famex</span>
              </div>
              <p className="text-sm text-muted-foreground">Compare AI models in real time</p>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground smooth-transition">Features</a></li>
                <li><a href="#" className="hover:text-foreground smooth-transition">Pricing</a></li>
                <li><a href="#" className="hover:text-foreground smooth-transition">Docs</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground smooth-transition">About</a></li>
                <li><a href="#" className="hover:text-foreground smooth-transition">Blog</a></li>
                <li><a href="#" className="hover:text-foreground smooth-transition">Contact</a></li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-semibold text-sm">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-foreground smooth-transition">Privacy</a></li>
                <li><a href="#" className="hover:text-foreground smooth-transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border/40 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
            <p>&copy; 2026 Famex. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-foreground smooth-transition">Twitter</a>
              <a href="#" className="hover:text-foreground smooth-transition">GitHub</a>
              <a href="#" className="hover:text-foreground smooth-transition">Discord</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    title: "Multi-Model Chat",
    description: "Query multiple AI models simultaneously and get instant responses from all of them.",
    icon: Layers,
  },
  {
    title: "Side-by-Side Comparison",
    description: "Compare responses in real-time with detailed metadata like generation time and tokens.",
    icon: TrendingUp,
  },
  {
    title: "Image Support",
    description: "Upload images and send them to AI models for multimodal analysis and feedback.",
    icon: Zap,
  },
  {
    title: "Personal Library",
    description: "Save your favorite responses, tag them, add notes, and build your knowledge base.",
    icon: BookMarked,
  },
];
