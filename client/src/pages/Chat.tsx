import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Loader2, Plus, Send, Image as ImageIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { Streamdown } from "streamdown";

export default function Chat() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [selectedModels, setSelectedModels] = useState<string[]>(["gpt-4", "claude-3"]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState<Array<{ url: string; mimeType: string }>>([]);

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

  const { data: availableModels } = trpc.models.getAvailable.useQuery();

  // Mutations
  const createSessionMutation = trpc.chat.createSession.useMutation({
    onSuccess: (data) => {
      setSessionId(data.sessionId);
      toast.success("Chat session created");
    },
    onError: () => {
      toast.error("Failed to create chat session");
    },
  });

  const sendMessageMutation = trpc.chat.sendMessage.useMutation({
    onSuccess: () => {
      setMessage("");
      setUploadedImages([]);
    },
    onError: () => {
      toast.error("Failed to send message");
    },
  });

  const queryModelsMutation = trpc.chat.queryModels.useMutation({
    onSuccess: () => {
      toast.success("Got responses from all models");
      setIsLoading(false);
    },
    onError: () => {
      toast.error("Failed to query models");
      setIsLoading(false);
    },
  });

  // Initialize
  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
      return;
    }

    if (!sessionId && sessions && sessions.length > 0) {
      setSessionId(sessions[0].id);
    }
  }, [isAuthenticated, sessions, sessionId, navigate]);

  const handleCreateNewChat = () => {
    createSessionMutation.mutate({
      title: `Chat ${new Date().toLocaleString()}`,
      selectedModels,
    });
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !sessionId) return;

    try {
      setIsLoading(true);
      
      // Send user message
      const messageResponse = await sendMessageMutation.mutateAsync({
        sessionId,
        content: message,
        images: uploadedImages.length > 0 ? uploadedImages : undefined,
      });

      // Query all models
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

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar */}
      <div className="w-64 border-r border-border bg-muted/30 flex flex-col">
        <div className="p-4 border-b border-border">
          <Button onClick={handleCreateNewChat} className="w-full gap-2" disabled={createSessionMutation.isPending}>
            <Plus className="h-4 w-4" />
            New Chat
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {sessions?.map((session) => (
            <button
              key={session.id}
              onClick={() => setSessionId(session.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm smooth-transition ${
                sessionId === session.id
                  ? "bg-accent text-accent-foreground"
                  : "hover:bg-muted text-foreground"
              }`}
            >
              <div className="truncate font-medium">{session.title}</div>
              <div className="text-xs opacity-70 truncate">{session.selectedModels.join(", ")}</div>
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-border text-xs text-muted-foreground">
          <div className="font-semibold mb-2">User</div>
          <div>{user?.name}</div>
          <div>{user?.email}</div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {!sessionId ? (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold">No chat selected</h2>
              <p className="text-muted-foreground">Create a new chat to get started</p>
              <Button onClick={handleCreateNewChat} disabled={createSessionMutation.isPending}>
                Create New Chat
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages?.map((msg) => (
                <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-2xl rounded-lg p-4 ${
                      msg.role === "user"
                        ? "bg-accent text-accent-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    <div className="whitespace-pre-wrap">{msg.content}</div>
                    {msg.images && msg.images.length > 0 && (
                      <div className="mt-3 flex gap-2 flex-wrap">
                        {msg.images.map((img, idx) => (
                          <img
                            key={idx}
                            src={img.url}
                            alt="uploaded"
                            className="h-24 w-24 rounded object-cover"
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
                  <div className="text-sm font-semibold text-muted-foreground">Model Responses</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {responses.map((response) => (
                      <Card key={response.id} className="p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="font-semibold text-sm">{response.modelName}</div>
                          <div className="text-xs text-muted-foreground">
                            {response.generationTime}ms
                          </div>
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none mb-3">
                          <Streamdown>{response.content}</Streamdown>
                        </div>
                        {response.totalTokens && (
                          <div className="text-xs text-muted-foreground">
                            Tokens: {response.totalTokens}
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
            <div className="border-t border-border bg-muted/30 p-4">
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
                        className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground rounded-full p-1"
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
                  placeholder="Type your message..."
                  className="resize-none"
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
                Ctrl+Enter to send • Selected models: {selectedModels.join(", ")}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
