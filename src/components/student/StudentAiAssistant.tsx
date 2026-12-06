import { FormEvent, useEffect, useRef, useState } from "react";
import { Bot, Send, Sparkles } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type Message = {
  id: number;
  role: "assistant" | "student";
  content: string;
};

const QUICK_PROMPTS = [
  { label: "📊 Attendance", prompt: "Meri attendance summary batao" },
  { label: "📅 Aaj ki classes", prompt: "Aaj ki classes batao" },
  { label: "📝 Assignments", prompt: "Mere pending assignments batao" },
  { label: "🎯 Next exam", prompt: "Mera next exam kab hai?" },
  { label: "💡 Study quiz", prompt: "Mujhe ek quick study quiz do" },
];

function makePreviewReply(question: string) {
  const q = question.toLowerCase();

  if (/attendance|class|timetable|fee|exam|result|assignment|admit|document|hostel/.test(q)) {
    return "Yeh aapke personal ERP data se jawab dene wala sawal hai. Abhi yeh chat preview mode mein hai, isliye live records connected nahi hain. ERP sync ke baad isi jagah aapki asli details dikhengi. 📚";
  }

  if (/quiz|study|deadlock|dbms|revision/.test(q)) {
    return "📚 Demo study response — chhota sa DBMS quiz: 1) Primary key ka main purpose kya hai? 2) Normalization se kya improve hota hai? 3) SQL mein rows filter karne ke liye kaunsa clause use hota hai? Apne answers bhejo!";
  }

  if (/hello|hi\b|hey|namaste|kaise ho|how are you/.test(q)) {
    return "Main badhiya hoon, thanks! 😊 Tum apna sawal type karke chat ka preview try kar sakte ho. Abhi replies demo hain; live AI aur ERP connection baad mein add hoga.";
  }

  return "Message mil gaya! 😊 Abhi yeh chat ka interactive preview hai—live AI aur college/ERP information abhi connect nahi hai. Connection ke baad main tumhare sawalon ka real jawab de paunga.";
}

export function StudentAiAssistant({ displayName }: { displayName?: string | null }) {
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content: `Hi${displayName ? ` ${displayName.split(" ")[0]}` : ""}! 👋 Yeh Campus AI chat ka preview hai. Messages aur quick prompts try kar sakte ho; live AI aur ERP data baad mein connect hoga.`,
    },
  ]);
  const [typingId, setTypingId] = useState<number | null>(null);
  const [typedLength, setTypedLength] = useState(0);
  const nextId = useRef(1);
  const replyTimer = useRef<ReturnType<typeof window.setTimeout> | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typingId === null) return;
    const target = messages.find((message) => message.id === typingId);
    if (!target) return;

    let length = 0;
    const timer = window.setInterval(() => {
      length = Math.min(length + 3, target.content.length);
      setTypedLength(length);
      if (length >= target.content.length) {
        window.clearInterval(timer);
        setTypingId(null);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [typingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, thinking, typedLength]);

  useEffect(() => () => {
    if (replyTimer.current) window.clearTimeout(replyTimer.current);
  }, []);

  const sendMessage = (value: string) => {
    const content = value.trim();
    if (!content || thinking) return;

    const userId = nextId.current++;
    setMessages((current) => [...current, { id: userId, role: "student", content }]);
    setDraft("");
    setThinking(true);

    replyTimer.current = window.setTimeout(() => {
      const assistantId = nextId.current++;
      setMessages((current) => [
        ...current,
        { id: assistantId, role: "assistant", content: makePreviewReply(content) },
      ]);
      setTypedLength(0);
      setTypingId(assistantId);
      setThinking(false);
    }, 450);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendMessage(draft);
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open Campus AI chat"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full border border-white/20 bg-card/85 px-3 py-2.5 text-sm font-semibold text-foreground shadow-[0_8px_28px_hsl(var(--primary)/0.22)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_12px_34px_hsl(var(--primary)/0.3)] active:scale-[0.97] sm:bottom-7 sm:right-7 sm:px-4"
        >
          <span className="relative grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-primary/90 via-primary to-accent/70 text-primary-foreground shadow-[inset_0_1px_1px_hsl(0_0%_100%/0.55),0_5px_16px_hsl(var(--primary)/0.35)]">
            <span className="absolute inset-1 rounded-full border border-white/25" />
            <Bot className="relative h-5 w-5" />
            <Sparkles className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 text-accent" />
          </span>
          <span className="pr-1">Ask Campus AI</span>
        </button>
      </SheetTrigger>

      <SheetContent
        side="bottom"
        className="overflow-hidden border border-white/20 bg-background/90 p-0 shadow-[0_24px_80px_hsl(222_47%_5%/0.4)] backdrop-blur-2xl"
        style={{
          left: "auto",
          right: "max(0.5rem, env(safe-area-inset-right))",
          bottom: "max(0.5rem, env(safe-area-inset-bottom))",
          top: "auto",
          width: "min(calc(100vw - 1rem), 29rem)",
          height: "min(84dvh, 44rem)",
          borderRadius: "1.75rem",
        }}
      >
        <SheetTitle className="sr-only">Campus AI chat preview</SheetTitle>
        <SheetDescription className="sr-only">
          Text-only preview chat. Live AI and ERP information will be connected later.
        </SheetDescription>

        <div className="flex h-full min-h-0 flex-col">
          <header className="flex items-center gap-3 border-b border-border/70 px-5 py-4 pr-14">
            <div className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-primary/90 via-primary to-accent/70 text-primary-foreground shadow-[inset_0_1px_1px_hsl(0_0%_100%/0.5),0_7px_18px_hsl(var(--primary)/0.24)]">
              <Bot className="h-5 w-5" />
              <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-accent" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-display font-bold">Campus AI</div>
              <div className="text-xs text-muted-foreground">Your friendly college senior</div>
            </div>
            <span className="shrink-0 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1 text-[10px] font-semibold text-primary">
              Preview mode
            </span>
          </header>

          <div className="border-b border-border/60 px-4 py-3">
            <p className="mb-2 px-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
              Try a quick prompt
            </p>
            <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {QUICK_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={thinking}
                  onClick={() => sendMessage(item.prompt)}
                  className="shrink-0 rounded-full border border-border/70 bg-card/65 px-3 py-2 text-xs font-medium text-foreground/90 backdrop-blur-xl transition-colors hover:border-primary/40 hover:bg-primary/10 disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
            {messages.map((message) => {
              const isStudent = message.role === "student";
              const content = message.id === typingId
                ? message.content.slice(0, typedLength)
                : message.content;

              return (
                <div key={message.id} className={`flex ${isStudent ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isStudent
                        ? "rounded-br-md bg-gradient-to-br from-primary to-primary/80 text-primary-foreground shadow-md"
                        : "rounded-bl-md border border-border/60 bg-card/75 text-card-foreground shadow-sm backdrop-blur-xl"
                    }`}
                  >
                    {content}
                    {message.id === typingId && (
                      <span className="ml-1 inline-block h-4 w-1 animate-pulse rounded-full bg-primary align-middle" />
                    )}
                  </div>
                </div>
              );
            })}
            {thinking && (
              <div className="flex justify-start" aria-label="Campus AI is typing">
                <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-md border border-border/60 bg-card/75 px-4 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/50" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={handleSubmit} className="border-t border-border/60 bg-background/40 p-4 sm:p-5">
            <div className="flex items-center gap-2 rounded-full border border-border/70 bg-card/65 p-1.5 pl-4 shadow-inner backdrop-blur-2xl transition-all focus-within:border-primary/40 focus-within:ring-2 focus-within:ring-primary/15">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={500}
                aria-label="Type a message for Campus AI"
                placeholder="Ask me anything…"
                className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              <button
                type="submit"
                disabled={!draft.trim() || thinking}
                aria-label="Send message"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-md transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-center text-[10px] text-muted-foreground">
              Demo replies only · ERP live data sync baad mein hoga
            </p>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}