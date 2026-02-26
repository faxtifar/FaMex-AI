import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  Loader2,
  Plus,
  Send,
  Image as ImageIcon,
  Trash2,
  Search,
  Settings,
  BookMarked,
  Clock,
  Share2,
  Copy,
  RefreshCw,
  Home,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";

export default function Chat() {
  const { user, isAuthenticated, logout } = useAuth();
  const [, navigate] = useLocation();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>(["model1", "model2"]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; mimeType: string }>>([]);
  const [searchQuery, setSearchQuery] = useState("");

  // Queries
  const { data: sessions } = trpc.chat.getSessions.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: messages } = trpc.chat.getMessages.useQuery(
    { sessionId: sessionId || "" },
    { enabled: !!sessionId }
  );

  const { data: responses } = trpc.chat.getResponses.useQuery(
    { messageId: messages?.[messages.length - 1]?.id || "" },
    { enabled: !!messages && messages.length > 0 }
  );

  // Mutations
  const createSessionMutation = trpc.chat.createSession.useMutation({
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      toast.success("Новый чат создан");
    },
    onError: () => {
      toast.error("Ошибка при создании чата");
    },
  });

  const sendMessageMutation = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setMessage("");
      setUploadedImages([]);
    },
    onError: () => {
      toast.error("Ошибка при отправке сообщения");
    },
  });

  const queryModelsMutation = trpc.chat.queryModels.useMutation({
    onSuccess: () => {
      setIsLoading(false);
    },
    onError: () => {
      toast.error("Ошибка при запросе к моделям");
      setIsLoading(false);
    },
  });

  // Initialize - removed auto-load of first session
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
      return;
    }
  }, [isAuthenticated, navigate]);

  const handleCreateNewChat = () => {
    createSessionMutation.mutate({
      title: `Чат ${new Date().toLocaleString("ru-RU")}`,
      selectedModels,
    });
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !sessionId) return;

    try {
      setIsLoading(true);

      const messageResponse = await sendMessageMutation.mutateAsync({
        sessionId,
        content: message,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
      });

      await queryModelsMutation.mutateAsync({
        sessionId,
        messageId: messageResponse.messageId,
        userMessage: message,
        modelIds: selectedModels,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
      });
    } catch (error) {
      console.error("Error:", error);
      setIsLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files;
    if (!files) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        setUploadedImages((prev) => [
          ...prev,
          {
            url: base64,
            mimeType: file.type,
          },
        ]);
      };

      reader.readAsDataURL(file);
    }
  };

  const filteredSessions = sessions?.filter((s) =>
    s.title?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar Navigation */}
      <div className="w-16 border-r border-border bg-card flex flex-col items-center py-4 gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate("/")}
          className="nav-icon"
        >
          <Home className="h-5 w-5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={handleCreateNewChat}
          disabled={createSessionMutation.isPending}
          className="nav-icon"
        >
          <Plus className="h-5 w-5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          className="nav-icon"
          onClick={() => {
            const query = prompt("Введите поиск:");
            if (query) setSearchQuery(query);
          }}
        >
          <Search className="h-5 w-5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          className="nav-icon"
          onClick={() => navigate("/library")}
        >
          <BookMarked className="h-5 w-5" />
        </Button>

        <Button 
          variant="ghost" 
          size="icon" 
          className="nav-icon"
          onClick={() => navigate("/history")}
        >
          <Clock className="h-5 w-5" />
        </Button>

        <div className="flex-1" />

        <Button 
          variant="ghost" 
          size="icon" 
          className="nav-icon"
          onClick={() => navigate("/settings")}
        >
          <Settings className="h-5 w-5" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => logout()}
          className="nav-icon text-destructive hover:text-destructive"
        >
          <LogOut className="h-5 w-5" />
        </Button>
      </div>

      {/* Chat Sidebar */}
      <div className="w-64 border-r border-border bg-card/50 flex flex-col">
        <div className="p-4 border-b border-border">
          <Input
            placeholder="Поиск чатов..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-muted border-border"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredSessions?.map((session) => (
            <button
              key={session.id}
              onClick={() => setSessionId(session.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all duration-200 truncate hover:shadow-md active:scale-95 ${
                sessionId === session.id
                  ? "bg-accent/20 text-accent shadow-md shadow-accent/30"
                  : "hover:bg-muted text-foreground hover:shadow-sm"
              }`}
              title={session.title || ""}
            >
              {session.title || "Чат"}
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {!sessionId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">Начни новый чат</h2>
              <p className="text-muted-foreground">
                Нажми кнопку + чтобы создать новый чат
              </p>
              <Button onClick={handleCreateNewChat} disabled={createSessionMutation.isPending}>
                Создать чат
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages?.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-2xl rounded-lg p-4 ${
                      msg.role === "user"
                        ? "bg-accent/20 text-foreground"
                        : "bg-card text-foreground"
                    }`}
                  >
                    <div className="whitespace-pre-wrap text-sm">{msg.content}</div>
                    {msg.images && msg.images.length > 0 && (
                      <div className="mt-3 flex gap-2 flex-wrap">
                        {msg.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img.url}
                            alt="uploaded"
                            className="h-20 w-20 rounded object-cover"
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {/* Model Responses */}
              {responses && responses.length > 0 && (
                <div className="mt-6 space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    {responses.map((response) => (
                      <Card
                        key={response.id}
                        className="p-4 bg-card/50 border-border hover:border-accent/50 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="text-xs text-muted-foreground">
                            {response.generationTime}ms
                          </div>
                          <div className="flex gap-2">
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(response.content);
                              toast.success("Скопировано");
                            }}
                            className="p-1 hover:bg-muted rounded transition-all duration-200 hover:shadow-md active:scale-95"
                            title="Копировать"
                          >
                            <Copy className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => {
                              const url = window.location.href;
                              navigator.clipboard.writeText(url);
                              toast.success("Ссылка скопирована");
                            }}
                            className="p-1 hover:bg-muted rounded transition-all duration-200 hover:shadow-md active:scale-95"
                            title="Поделиться"
                          >
                            <Share2 className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => {
                              queryModelsMutation.mutate({
                                sessionId,
                                messageId: messages?.[messages.length - 1]?.id || "",
                                userMessage: message,
                                modelIds: selectedModels,
                                images: uploadedImages.length > 0 ? uploadedImages : undefined,
                              });
                            }}
                            className="p-1 hover:bg-muted rounded transition-all duration-200 hover:shadow-md active:scale-95"
                            title="Регенерировать"
                          >
                            <RefreshCw className="h-3 w-3" />
                          </button>
                          </div>
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none mb-3 text-xs">
                          <Streamdown>{response.content}</Streamdown>
                        </div>
                        {response.totalTokens && (
                          <div className="text-xs text-muted-foreground">
                            Токены: {response.totalTokens}
                          </div>
                        )}
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {isLoading && (
                <div className="flex justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-accent" />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="border-t border-border bg-card/50 p-4">
              {uploadedImages.length > 0 && (
                <div className="mb-4 flex gap-2 flex-wrap">
                  {uploadedImages.map((img, idx) => (
                    <div key={idx} className="relative">
                      <img
                        src={img.url}
                        alt="preview"
                        className="h-16 w-16 rounded object-cover"
                      />
                      <button
                        onClick={() =>
                          setUploadedImages((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1 transition-all duration-200 hover:shadow-md active:scale-95"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <label className="cursor-pointer">
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button variant="outline" size="icon" asChild>
                    <span>
                      <ImageIcon className="h-4 w-4" />
                    </span>
                  </Button>
                </label>

                <Textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Что ты хочешь спросить?"
                  className="resize-none bg-muted border-border"
                  rows={3}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.ctrlKey) {
                      handleSendMessage();
                    }
                  }}
                />

                <Button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || isLoading}
                  size="icon"
                  className="h-auto"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              <div className="mt-2 text-xs text-muted-foreground">
                Ctrl+Enter для отправки
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
