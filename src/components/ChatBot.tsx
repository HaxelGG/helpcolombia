"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import BanderaColombia from "@/components/BanderaColombia";

const C = { yellow: "#F4C430", blue: "#003893", red: "#CE1126" };

type Message = { role: "user" | "assistant"; content: string };

const SUGERENCIAS = [
  "¿Dónde hay albergues en Pereira?",
  "Necesito donar sangre en Manizales",
  "¿Centros de acopio en Cali?",
  "Estoy atrapado ¿qué hago?",
  "Necesito ayuda psicológica",
  "¿Cómo ayudar como voluntario?",
];

const GREETING = "Hola, soy el asistente humanitario de Colombia Responde. Estoy aquí para ayudarte con información sobre albergues, centros de acopio, números de emergencia, primeros auxilios o lo que necesites. No estás solo en esto. ¿Cómo puedo ayudarte?";

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{ role: "assistant", content: GREETING }]);
      setTimeout(() => inputRef.current?.focus(), 200);
    }
  }, [open, messages.length]);

  const send = async (text?: string) => {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    const userMsg: Message = { role: "user", content: msg };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json();
      setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
    } catch {
      setMessages((prev) => [...prev, {
        role: "assistant",
        content: "No puedo responder ahora mismo. Para emergencias inmediatas marca **123**. La Cruz Roja está en el **132** y los Bomberos en el **119**. No estás solo.",
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating button */}
      <div className="fixed bottom-4 right-3 sm:right-4 z-50 flex items-center gap-2">
        <span className="hidden md:block text-xs font-semibold bg-white/95 backdrop-blur-sm px-2.5 py-1 rounded-full shadow border border-gray-100 text-gray-600 select-none">
          ¿Necesitas ayuda?
        </span>
        <motion.button
          onClick={() => setOpen(!open)}
          className="relative flex items-center justify-center w-14 h-14 rounded-2xl shadow-xl text-white shrink-0"
          style={{ background: `linear-gradient(135deg, ${C.red}, #dc2626)` }}
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.06 }}
          animate={open ? { borderRadius: "50%" } : {
            boxShadow: [`0 4px 20px ${C.red}40`, `0 4px 35px ${C.red}70`, `0 4px 20px ${C.red}40`]
          }}
          transition={open ? {} : { duration: 2.5, repeat: Infinity }}
        >
          {open ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          )}
        </motion.button>
      </div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed z-40 flex flex-col bg-white shadow-2xl overflow-hidden
              inset-0 sm:inset-auto sm:bottom-20 sm:right-4 sm:w-[390px] sm:h-[560px] sm:rounded-2xl"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Header */}
            <div className="shrink-0">
              <div className="h-1" style={{ background: `linear-gradient(90deg, ${C.yellow}, ${C.blue}, ${C.red})` }} />
              <div className="flex items-center justify-between px-4 py-3" style={{ backgroundColor: "#FFF9F0" }}>
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold"
                    style={{ background: `linear-gradient(135deg, ${C.red}, #b91c1c)` }}>
                    <BanderaColombia className="w-5 h-4 rounded-sm" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-gray-900 leading-tight">Asistente Humanitario</div>
                    <div className="text-[10px] text-gray-500 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                      En línea · Colombia Responde
                    </div>
                  </div>
                </div>
                <button onClick={() => setOpen(false)} className="p-1.5 rounded-lg hover:bg-white/80 transition-colors" aria-label="Cerrar">
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-3 py-3 space-y-3" style={{ backgroundColor: "#F8F7F4" }}>
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.25 }}
                    className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-2xl rounded-br-md text-white shadow-sm"
                        : "rounded-2xl rounded-bl-md text-gray-800 border border-gray-200/80 shadow-sm"
                    }`}
                    style={msg.role === "user" ? { background: `linear-gradient(135deg, ${C.blue}, #1e40af)` } : { backgroundColor: "#fff" }}
                  >
                    {msg.role === "assistant" && i === 0 && (
                      <div className="flex items-center gap-1 mb-1">
                        <BanderaColombia className="w-3.5 h-2.5 rounded-sm opacity-70" />
                        <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wider">Colombia Responde</span>
                      </div>
                    )}
                    {msg.content}
                  </motion.div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white border border-gray-200/80 rounded-2xl rounded-bl-md px-3.5 py-2.5 shadow-sm">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-gray-400">Escribiendo</span>
                      {[0, 1, 2].map((i) => (
                        <motion.span key={i} className="w-1.5 h-1.5 rounded-full inline-block" style={{ backgroundColor: C.yellow }}
                          animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.2 }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Suggestions (only show when no messages beyond greeting) */}
            {messages.length <= 1 && (
              <div className="shrink-0 px-3 pt-2 pb-1 bg-white border-t border-gray-100">
                <p className="text-[10px] font-medium text-gray-400 mb-1.5 uppercase tracking-wider">Preguntas frecuentes</p>
                <div className="flex flex-wrap gap-1.5">
                  {SUGERENCIAS.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)}
                      className="text-[10px] px-2.5 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 font-medium transition-colors cursor-pointer"
                      style={{ border: `1px solid #eee` }}
                    >{s}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form
              onSubmit={(e) => { e.preventDefault(); send(); }}
              className="shrink-0 p-3 border-t border-gray-100 bg-white flex gap-2 items-end"
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Escribe tu mensaje..."
                className="flex-1 px-3.5 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-2xl outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-200 transition-all"
                disabled={loading}
              />
              <motion.button
                type="submit"
                disabled={!input.trim() || loading}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white disabled:opacity-30 transition-opacity shrink-0"
                style={{ background: input.trim() ? `linear-gradient(135deg, ${C.red}, #dc2626)` : "#d1d5db" }}
                whileTap={{ scale: 0.9 }}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </motion.button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
