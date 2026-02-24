import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Link } from "wouter";
import { Zap, Search, Sparkles, Share2, Bookmark, Cpu } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Navigation */}
      <nav className="fixed top-0 right-0 z-50 p-4">
        <div className="flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <Link href="/chat">
                <Button variant="ghost" size="sm">
                  Dashboard
                </Button>
              </Link>
              <div className="text-sm text-muted-foreground">{user?.name}</div>
            </>
          ) : (
            <a href={getLoginUrl()}>
              <Button size="sm">Sign In</Button>
            </a>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="max-w-2xl w-full space-y-12 text-center">
          {/* Logo */}
          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-accent" />
              </div>
            </div>
            <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
              Famex
            </h1>
            <p className="text-lg text-muted-foreground">
              Сравнивай ответы AI моделей в реальном времени
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <Link href="/chat">
                <Button size="lg" className="w-full sm:w-auto">
                  Начать чат
                </Button>
              </Link>
            ) : (
              <a href={getLoginUrl()} className="w-full sm:w-auto">
                <Button size="lg" className="w-full">
                  Войти
                </Button>
              </a>
            )}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="p-4 rounded-lg border border-border bg-card/50 hover:bg-card/80 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <feature.icon className="w-5 h-5 text-accent mt-1 flex-shrink-0" />
                  <div className="text-left">
                    <h3 className="font-semibold text-sm">{feature.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

const features = [
  {
    title: "Мультимодельный чат",
    description: "Общайся с несколькими AI одновременно",
    icon: Cpu,
  },
  {
    title: "Сравнение ответов",
    description: "Видь ответы рядом для быстрого анализа",
    icon: Zap,
  },
  {
    title: "Загрузка изображений",
    description: "Отправляй фото для анализа AI",
    icon: Search,
  },
  {
    title: "Сохранение ответов",
    description: "Сохраняй лучшие ответы в библиотеку",
    icon: Bookmark,
  },
  {
    title: "Поиск по истории",
    description: "Быстро найди нужный чат или ответ",
    icon: Search,
  },
  {
    title: "Шеринг ответов",
    description: "Делись интересными ответами с другими",
    icon: Share2,
  },
];
