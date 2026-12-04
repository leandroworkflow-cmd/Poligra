"use client";

export type Emotion = "happy" | "thinking" | "encouraging" | "surprised";

type Props = {
  speaking: boolean;
  listening: boolean;
  emotion: Emotion;
};

// Avatar original da tutora Lia, desenhado em SVG e animado com CSS:
// pisca, mexe a boca ao falar e muda a expressão conforme a emoção da resposta.
export default function Avatar({ speaking, listening, emotion }: Props) {
  const mouth = (() => {
    switch (emotion) {
      case "surprised":
        return <ellipse cx="100" cy="132" rx="7" ry="9" fill="#7a2a3a" />;
      case "thinking":
        return (
          <path d="M88 133 Q100 130 112 135" stroke="#7a2a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        );
      case "encouraging":
        return <path d="M82 127 Q100 150 118 127 Z" fill="#7a2a3a" stroke="#7a2a3a" strokeWidth="3" strokeLinejoin="round" />;
      default:
        return (
          <path d="M84 130 Q100 146 116 130" stroke="#7a2a3a" strokeWidth="4" fill="none" strokeLinecap="round" />
        );
    }
  })();

  const browLeftY = emotion === "surprised" ? 78 : emotion === "thinking" ? 82 : 86;
  const browRightY = emotion === "thinking" ? 78 : browLeftY;

  return (
    <div className={`avatar ${speaking ? "is-speaking" : ""} ${listening ? "is-listening" : ""}`}>
      <div className="avatar-glow" />
      <svg viewBox="0 0 200 220" role="img" aria-label="Lia, sua tutora de idiomas">
        {/* cabelo atrás */}
        <path d="M30 120 C20 40 70 12 100 12 C130 12 180 40 170 120 C168 160 150 190 140 196 L60 196 C50 190 32 160 30 120Z" fill="#2f2440" />
        {/* pescoço e ombros */}
        <rect x="84" y="170" width="32" height="30" rx="10" fill="#e8b496" />
        <path d="M30 220 C34 192 66 186 100 186 C134 186 166 192 170 220Z" fill="#0f766e" />
        {/* rosto */}
        <ellipse cx="100" cy="106" rx="56" ry="64" fill="#f3c6a8" />
        {/* franja */}
        <path d="M44 98 C46 50 80 34 104 36 C132 38 158 56 156 98 C140 80 118 66 96 64 C74 66 56 80 44 98Z" fill="#2f2440" />
        {/* bochechas */}
        <ellipse cx="66" cy="124" rx="10" ry="6" fill="#f2a08c" opacity="0.55" />
        <ellipse cx="134" cy="124" rx="10" ry="6" fill="#f2a08c" opacity="0.55" />
        {/* sobrancelhas */}
        <path d={`M62 ${browLeftY} Q76 ${browLeftY - 6} 90 ${browLeftY}`} stroke="#2f2440" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d={`M110 ${browRightY} Q124 ${browRightY - 6} 138 ${browRightY}`} stroke="#2f2440" strokeWidth="4" fill="none" strokeLinecap="round" />
        {/* olhos */}
        <g className="eyes">
          <ellipse cx="76" cy="104" rx="8" ry="10" fill="#fff" />
          <ellipse cx="124" cy="104" rx="8" ry="10" fill="#fff" />
          <circle cx="77" cy="105" r="5" fill="#2b1b17" />
          <circle cx="125" cy="105" r="5" fill="#2b1b17" />
          <circle cx="79" cy="102" r="1.8" fill="#fff" />
          <circle cx="127" cy="102" r="1.8" fill="#fff" />
        </g>
        {/* nariz */}
        <path d="M100 108 Q96 120 101 123" stroke="#d99a7c" strokeWidth="3" fill="none" strokeLinecap="round" />
        {/* boca */}
        <g className="mouth">{mouth}</g>
        {/* brincos */}
        <circle cx="44" cy="124" r="4" fill="#f59e0b" />
        <circle cx="156" cy="124" r="4" fill="#f59e0b" />
      </svg>
      {listening && <span className="avatar-badge">Ouvindo…</span>}
      {speaking && !listening && <span className="avatar-badge">Falando…</span>}
    </div>
  );
}
