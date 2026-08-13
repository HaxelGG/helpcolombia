"use client";
import { useState, useRef } from "react";

export default function VoiceReport({ onText }: { onText: (text: string) => void }) {
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState("");
  const recognitionRef = useRef<any>(null);

  const startRecording = () => {
    setError("");
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Tu navegador no soporta reconocimiento de voz.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = "es-CO";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript;
      onText(text);
      setRecording(false);
    };
    recognition.onerror = () => {
      setError("No se pudo reconocer la voz. Intenta de nuevo.");
      setRecording(false);
    };
    recognition.onend = () => setRecording(false);
    recognitionRef.current = recognition;
    recognition.start();
    setRecording(true);
  };

  const stopRecording = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    setRecording(false);
  };

  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={recording ? stopRecording : startRecording}
        className={`flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-sm font-bold cursor-pointer transition-all ${
          recording ? "bg-red-600 text-white animate-pulse" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
        }`}
      >
        {recording ? (
          <>🔴 Grabando... Toca para detener</>
        ) : (
          <>🎤 Dictar mensaje de emergencia</>
        )}
      </button>
      {error && <p className="text-[10px] text-red-500">{error}</p>}
      <p className="text-[10px] text-gray-400">Habla claramente. Tu voz se convierte en texto automáticamente.</p>
    </div>
  );
}
