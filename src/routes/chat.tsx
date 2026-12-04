import { supabase } from "@/integrations/supabase/client";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import nabeeh from "@/assets/nabeeh.png";
import ReactMarkdown from "react-markdown";
import { useMyProfile } from "@/hooks/use-my-profile";

export const Route = createFileRoute("/chat")({
  component: Chat,
  head: () => ({
    meta: [
      { title: "نَبيه | محادثة" },
      { name: "description", content: "تحدث مع نَبيه، مساعدك المالي الذكي بلهجة سعودية ودودة." },
    ],
  }),
});

interface Msg {
  role: "bot" | "user";
  text: string;
}

const seed: Msg[] = [
  { role: "bot", text: "حيّاك الله! أنا نَبيه، مساعدك المالي." },
  { role: "bot", text: "جاهز نتخذ قرار مالي ذكي اليوم؟ 💡" },
];

function Chat() {
  const navigate = useNavigate();
  const { profile } = useMyProfile();
  const [messages, setMessages] = useState<Msg[]>(seed);
  const firstName = profile?.firstName ?? "";
  useEffect(() => {
    setMessages((m) => {
      const greet = firstName ? `حيّاك الله يا ${firstName}! أنا نَبيه، مساعدك المالي.` : seed[0]!.text;
      return m[0]?.text === greet ? m : [{ role: "bot", text: greet }, ...m.slice(1)];
    });
  }, [firstName]);
  const [input, setInput] = useState("");
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 9e9, behavior: "smooth" });
  }, [messages]);

  const [busy, setBusy] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || busy) return;
    const next: Msg[] = [...messages, { role: "user", text }];
    setMessages([...next, { role: "bot", text: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: await (async () => {
          const { data } = await supabase.auth.getSession();
          const h: Record<string, string> = { "content-type": "application/json" };
          if (data.session) h["authorization"] = `Bearer ${data.session.access_token}`;
          return h;
        })(),
        body: JSON.stringify({
          messages: next.slice(seed.length).map((m) => ({ role: m.role === "bot" ? "assistant" : "user", content: m.text })),
        }),
      });
      if (!res.ok || !res.body) throw new Error("bad");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMessages([...next, { role: "bot", text: acc }]);
      }
      if (!acc) setMessages([...next, { role: "bot", text: "ما وصلني رد، جرّب مرة ثانية." }]);
    } catch {
      setMessages([...next, { role: "bot", text: "⚠️ ما قدرت أتصل الحين، تأكد من الإنترنت وجرّب مرة ثانية." }]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <main
      className="animate-slide-up flex min-h-screen flex-col"
      style={{
        background:
          "linear-gradient(180deg, #EFE8E0 0%, #F3E4EC 50%, #DDE9F3 100%)",
      }}
    >
      {/* Handle */}
      <div className="pt-2 pb-1">
        <div className="mx-auto h-1.5 w-12 rounded-full bg-primary/20" />
      </div>

      {/* Header */}
      <header className="flex items-center justify-between px-5 py-3">
        <button
          onClick={() => navigate({ to: "/home" })}
          className="flex h-10 w-10 items-center justify-center rounded-full glass text-primary"
          aria-label="إغلاق"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </button>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-sm font-bold text-primary">نَبيه</p>
            <p className="text-[10px] text-emerald-600">متصل الآن</p>
          </div>
          <span className="relative block h-11 w-11 overflow-hidden rounded-full ring-2 ring-white shadow">
            <img src={nabeeh} alt="نَبيه" className="h-full w-full object-cover" />
          </span>
        </div>
      </header>

      {/* Messages */}
      <div
        ref={scrollerRef}
        className="flex-1 space-y-3 overflow-y-auto px-5 py-4"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-start" : "justify-end"}`}
          >
            <div
              className={`max-w-[78%] rounded-3xl px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "rounded-bl-md bg-primary text-primary-foreground"
                  : "rounded-br-md bg-white/80 text-primary shadow-sm"
              }`}
            >
              {m.role === "bot" ? (
                m.text ? (
                  <div className="space-y-2 [&_ol]:list-decimal [&_ol]:pr-5 [&_ul]:list-disc [&_ul]:pr-5 [&_a]:underline" dir="auto">
                    <ReactMarkdown>{m.text}</ReactMarkdown>
                  </div>
                ) : (
                  <span className="inline-flex gap-1" aria-label="نَبيه يكتب">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/50" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/50 [animation-delay:120ms]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/50 [animation-delay:240ms]" />
                  </span>
                )
              ) : (
                m.text
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <footer className="sticky bottom-0 border-t border-white/40 bg-white/60 px-4 py-3 backdrop-blur-xl">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex items-center gap-2"
        >
          <button
            type="submit"
            disabled={busy}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-white transition active:scale-95"
            aria-label="إرسال"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M20 12L4 4l3 8-3 8 16-8z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          </button>
          <input
            ref={inputRef}
            autoFocus
            dir="auto"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب رسالتك لنَبيه…"
            className="flex-1 rounded-full bg-white/80 px-4 py-3 text-right text-sm text-primary placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </form>
      </footer>
    </main>
  );
}
