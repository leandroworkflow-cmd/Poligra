"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Avatar, { Emotion } from "@/components/Avatar";
import { LANGUAGES, LEVELS, SCENARIOS, TUTOR_NAME } from "@/lib/config";
import { charToViseme, Viseme } from "@/lib/visemes";

type Msg = { role: "user" | "assistant"; content: string };
type TutorTurn = {
  reply: string;
  translation: string;
  correction: string | null;
  emotion: Emotion;
};

export default function Home() {
  const [stage, setStage] = useState<"setup" | "chat">("setup");
  const [langCode, setLangCode] = useState(LANGUAGES[0].code);
  const [levelId, setLevelId] = useState(LEVELS[0].id);
  const [scenarioId, setScenarioId] = useState(SCENARIOS[0].id);

  const [messages, setMessages] = useState<Msg[]>([]);
  const [turn, setTurn] = useState<TutorTurn | null>(null);
  const [showTranslation, setShowTranslation] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [voiceOn, setVoiceOn] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(false);

  const [viseme, setViseme] = useState<Viseme>("rest");

  const recRef = useRef<any>(null);
  const logRef = useRef<HTMLDivElement>(null);
  const speechTextRef = useRef("");
  const speechPtrRef = useRef(0);

  const language = LANGUAGES.find((l) => l.code === langCode)!;
  const level = LEVELS.find((l) => l.id === levelId)!;
  const scenario = SCENARIOS.find((s) => s.id === scenarioId)!;

  useEffect(() => {
    const w = window as any;
    setMicSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
    return () => {
      window.speechSynthesis?.cancel();
      recRef.current?.abort?.();
    };
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  // Sincroniza a boca da avatar com a fala: avança pelas letras do texto em ritmo de fala
  // e se corrige sempre que o navegador avisa em que palavra está (evento "boundary").
  useEffect(() => {
    if (!speaking) {
      setViseme("rest");
      return;
    }
    const text = speechTextRef.current;
    const id = setInterval(() => {
      let i = speechPtrRef.current;
      let v: Viseme | null = null;
      while (i < text.length && v === null) {
        v = charToViseme(text[i]);
        i++;
      }
      speechPtrRef.current = i;
      setViseme(v ?? "rest");
    }, Math.round(82 / level.speechRate));
    return () => clearInterval(id);
  }, [speaking, level.speechRate]);

  const speak = useCallback(
    (text: string) => {
      const synth = window.speechSynthesis;
      if (!synth || !voiceOn) return;
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = language.code;
      u.rate = level.speechRate;
      u.pitch = 1.1;
      const lang2 = language.code.slice(0, 2).toLowerCase();
      const voices = synth.getVoices();
      const voice =
        voices.find((v) => v.lang.replace("_", "-").toLowerCase() === language.code.toLowerCase()) ||
        voices.find((v) => v.lang.toLowerCase().startsWith(lang2));
      if (voice) u.voice = voice;
      speechTextRef.current = text;
      speechPtrRef.current = 0;
      u.onboundary = (e) => {
        speechPtrRef.current = e.charIndex;
      };
      u.onstart = () => setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.speak(u);
    },
    [language, level, voiceOn]
  );

  const askTutor = useCallback(
    async (history: Msg[]) => {
      setLoading(true);
      setError("");
      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            language: langCode,
            level: levelId,
            scenario: scenarioId,
            messages: history,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || "Erro inesperado.");
        setTurn(data as TutorTurn);
        setShowTranslation(false);
        setMessages([...history, { role: "assistant", content: data.reply }]);
        speak(data.reply);
      } catch (e: any) {
        setError(e?.message || "Algo deu errado. Tente de novo.");
      } finally {
        setLoading(false);
      }
    },
    [langCode, levelId, scenarioId, speak]
  );

  const start = () => {
    // Desbloqueia a síntese de voz com um gesto do usuário (exigência de alguns navegadores).
    window.speechSynthesis?.getVoices();
    setMessages([]);
    setTurn(null);
    setStage("chat");
    askTutor([]);
  };

  const send = useCallback(
    (text: string) => {
      const clean = text.trim();
      if (!clean || loading) return;
      window.speechSynthesis?.cancel();
      setSpeaking(false);
      setInput("");
      const history: Msg[] = [...messages, { role: "user", content: clean }];
      setMessages(history);
      askTutor(history);
    },
    [messages, loading, askTutor]
  );

  const toggleMic = () => {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const w = window as any;
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;
    window.speechSynthesis?.cancel();
    setSpeaking(false);

    const rec = new SR();
    rec.lang = language.code;
    rec.interimResults = true;
    rec.continuous = false;
    let finalText = "";
    rec.onresult = (ev: any) => {
      let text = "";
      for (let i = 0; i < ev.results.length; i++) text += ev.results[i][0].transcript;
      finalText = text;
      setInput(text);
    };
    rec.onerror = (ev: any) => {
      if (ev.error === "not-allowed") setError("Permita o uso do microfone no navegador para falar com a Lia.");
      else if (ev.error !== "no-speech" && ev.error !== "aborted") setError("Não consegui ouvir. Tente de novo.");
    };
    rec.onend = () => {
      setListening(false);
      if (finalText.trim()) send(finalText);
    };
    recRef.current = rec;
    setError("");
    setListening(true);
    rec.start();
  };

  const toggleVoice = () => {
    if (voiceOn) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    }
    setVoiceOn(!voiceOn);
  };

  const leave = () => {
    window.speechSynthesis?.cancel();
    recRef.current?.abort?.();
    setSpeaking(false);
    setListening(false);
    setStage("setup");
  };

  /* ---------------- setup ---------------- */
  if (stage === "setup") {
    return (
      <main className="shell">
        <section className="hero">
          <Avatar speaking={false} listening={false} emotion="happy" />
          <h1>Fale com a {TUTOR_NAME}.</h1>
          <p>
            Uma tutora de IA que conversa por voz ou texto, se adapta ao seu nível e corrige seus erros na hora.
          </p>
        </section>

        <section className="panel">
          <h2>1 · Idioma que você quer praticar</h2>
          <div className="chips">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                className={`chip ${l.code === langCode ? "active" : ""}`}
                onClick={() => setLangCode(l.code)}
              >
                {l.flag} {l.label}
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>2 · Seu nível</h2>
          <div className="chips">
            {LEVELS.map((l) => (
              <button
                key={l.id}
                className={`chip card ${l.id === levelId ? "active" : ""}`}
                onClick={() => setLevelId(l.id)}
              >
                {l.label}
                <small>{l.hint}</small>
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>3 · Cenário</h2>
          <div className="chips">
            {SCENARIOS.map((s) => (
              <button
                key={s.id}
                className={`chip ${s.id === scenarioId ? "active" : ""}`}
                onClick={() => setScenarioId(s.id)}
              >
                {s.emoji} {s.label}
              </button>
            ))}
          </div>
        </section>

        <button className="primary" onClick={start}>
          Começar conversa
        </button>
      </main>
    );
  }

  /* ---------------- chat ---------------- */
  const emotion: Emotion = loading ? "thinking" : turn?.emotion ?? "happy";
  const userAndTutorLog = messages.slice(0, -1); // a última fala da tutora aparece no balão grande

  return (
    <main className="shell">
      <div className="topbar">
        <div className="tags">
          <span className="tag">
            {language.flag} {language.label}
          </span>
          <span className="tag">{level.label}</span>
          <span className="tag">
            {scenario.emoji} {scenario.label}
          </span>
        </div>
        <div className="tags">
          <button className={`ghost ${voiceOn ? "" : "off"}`} onClick={toggleVoice} title="Ligar/desligar a voz da tutora">
            🔊 Voz
          </button>
          <button className="ghost" onClick={leave}>
            Sair
          </button>
        </div>
      </div>

      <div className="stage">
        <Avatar speaking={speaking} listening={listening} emotion={emotion} viseme={viseme} />

        <div className="speech" aria-live="polite">
          {loading && !turn ? (
            <span className="dots">
              <i />
              <i />
              <i />
            </span>
          ) : turn ? (
            <>
              <div className="reply">{turn.reply}</div>
              <div className="row">
                <button className="ghost" onClick={() => speak(turn.reply)}>
                  🔁 Ouvir de novo
                </button>
                <button className="ghost" onClick={() => setShowTranslation((v) => !v)}>
                  🇧🇷 {showTranslation ? "Ocultar tradução" : "Ver tradução"}
                </button>
              </div>
              {showTranslation && turn.translation && <div className="translation">{turn.translation}</div>}
              {loading && (
                <div style={{ marginTop: 10 }}>
                  <span className="dots">
                    <i />
                    <i />
                    <i />
                  </span>
                </div>
              )}
            </>
          ) : (
            <span style={{ color: "var(--muted)" }}>Conectando com a {TUTOR_NAME}…</span>
          )}
        </div>

        {turn?.correction && !loading && (
          <div className="correction">
            <b>Dica da {TUTOR_NAME}</b>
            {turn.correction}
          </div>
        )}

        {userAndTutorLog.length > 0 && (
          <div className="log" ref={logRef}>
            {userAndTutorLog.map((m, i) => (
              <div key={i} className={`bubble ${m.role}`}>
                {m.content}
              </div>
            ))}
          </div>
        )}

        {error && <div className="error">{error}</div>}

        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          {micSupported && (
            <button
              type="button"
              className={`round mic ${listening ? "on" : ""}`}
              onClick={toggleMic}
              disabled={loading}
              aria-label={listening ? "Parar de gravar" : "Falar com a tutora"}
              title={listening ? "Parar" : "Falar"}
            >
              {listening ? "■" : "🎤"}
            </button>
          )}
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Responda em ${language.label.toLowerCase()}…`}
            disabled={loading}
            lang={language.code}
            autoComplete="off"
          />
          <button type="submit" className="round" disabled={loading || !input.trim()} aria-label="Enviar">
            ➤
          </button>
        </form>

        <p className="hint">
          {micSupported
            ? "Toque no microfone, fale e a resposta é enviada sozinha. Não sabe dizer algo? Escreva em português."
            : "Seu navegador não tem reconhecimento de voz. Use o Chrome ou Edge para falar com a Lia; por texto funciona em qualquer um."}
        </p>
      </div>
    </main>
  );
}
