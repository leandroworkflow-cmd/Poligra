"use client";

import type { Viseme } from "@/lib/visemes";

export type Emotion = "happy" | "thinking" | "encouraging" | "surprised";

type Props = {
  speaking: boolean;
  listening: boolean;
  emotion: Emotion;
  viseme?: Viseme;
};

const EYE = "M-23 1 C -13 -13 13 -13 23 1 C 13 11 -13 11 -23 1 Z";

function Mouth({ viseme, emotion }: { viseme: Viseme; emotion: Emotion }) {
  let v = viseme;
  if (v === "rest" && emotion === "surprised") v = "round";
  const cy = emotion === "thinking" ? 227 : emotion === "happy" || emotion === "encouraging" ? 222 : 224;
  const upper = (w: number) =>
    `M${150 - w} ${cy} C ${150 - w + 12} ${cy - 4} 142 ${cy - 9} 150 ${cy - 6} C 158 ${cy - 9} ${150 + w - 12} ${cy - 4} ${150 + w} ${cy} C ${150 + w - 14} ${cy - 3} ${150 - w + 14} ${cy - 3} ${150 - w} ${cy}Z`;

  switch (v) {
    case "open":
      return (
        <g>
          <path d={`M124 ${cy} C 130 ${cy + 26} 170 ${cy + 26} 176 ${cy} C 160 ${cy - 4} 140 ${cy - 4} 124 ${cy}Z`} fill="#4d1520" />
          <path d={`M130 ${cy - 1} C 142 ${cy - 4} 158 ${cy - 4} 170 ${cy - 1} L 168 ${cy + 5} C 156 ${cy + 3} 144 ${cy + 3} 132 ${cy + 5}Z`} fill="#fdfaf5" />
          <ellipse cx="150" cy={cy + 16} rx="14" ry="6" fill="#d9667a" />
          <path d={`M122 ${cy + 1} C 134 ${cy + 30} 166 ${cy + 30} 178 ${cy + 1} C 166 ${cy + 21} 134 ${cy + 21} 122 ${cy + 1}Z`} fill="url(#lia-lipL)" />
          <path d={upper(30)} fill="url(#lia-lipU)" />
        </g>
      );
    case "wide":
      return (
        <g>
          <path d={`M121 ${cy} C 134 ${cy + 13} 166 ${cy + 13} 179 ${cy} C 164 ${cy - 3} 136 ${cy - 3} 121 ${cy}Z`} fill="#4d1520" />
          <path d={`M128 ${cy - 1} C 142 ${cy - 3} 158 ${cy - 3} 172 ${cy - 1} L 170 ${cy + 4} C 158 ${cy + 3} 142 ${cy + 3} 130 ${cy + 4}Z`} fill="#fdfaf5" />
          <path d={`M121 ${cy + 1} C 134 ${cy + 21} 166 ${cy + 21} 179 ${cy + 1} C 166 ${cy + 11} 134 ${cy + 11} 121 ${cy + 1}Z`} fill="url(#lia-lipL)" />
          <path d={upper(29)} fill="url(#lia-lipU)" />
        </g>
      );
    case "round":
      return (
        <g>
          <ellipse cx="150" cy={cy + 4} rx="14" ry="13" fill="url(#lia-lipL)" />
          <ellipse cx="150" cy={cy + 4} rx="7.5" ry="8" fill="#4d1520" />
          <ellipse cx="150" cy={cy + 8} rx="4.5" ry="3" fill="#d9667a" />
          <path d={`M138 ${cy - 1} C 144 ${cy - 6} 156 ${cy - 6} 162 ${cy - 1} C 156 ${cy - 3} 144 ${cy - 3} 138 ${cy - 1}Z`} fill="url(#lia-lipU)" opacity="0.8" />
        </g>
      );
    case "closed":
    case "rest":
    default:
      return (
        <g transform={emotion === "thinking" ? "translate(5 0)" : undefined}>
          <path d={`M120 ${cy} C 132 ${cy + 19} 168 ${cy + 19} 180 ${cy} C 168 ${cy + 4} 132 ${cy + 4} 120 ${cy}Z`} fill="url(#lia-lipL)" />
          <path d={`M120 ${cy} C 132 ${cy - 5} 142 ${cy - 11} 150 ${cy - 8} C 158 ${cy - 11} 168 ${cy - 5} 180 ${cy} C 168 ${cy + 3} 132 ${cy + 3} 120 ${cy}Z`} fill="url(#lia-lipU)" />
          <path d={`M120 ${cy} C 136 ${cy + 3} 164 ${cy + 3} 180 ${cy}`} stroke="#8c3446" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </g>
      );
  }
}

function Eye({ x }: { x: number }) {
  const flip = x < 150 ? -1 : 1; // o "risquinho" externo do cílio fica sempre do lado de fora
  return (
    <g transform={`translate(${x} 160) scale(${flip} 1)`}>
      <g className="eye">
        <path d={EYE} fill="#fffaf5" />
        <g clipPath="url(#lia-eyeclip)">
          <circle cx="0" cy="-0.5" r="10" fill="url(#lia-iris)" />
          <circle cx="0" cy="-0.5" r="4.6" fill="#1a0f0b" />
          <circle cx="3.4" cy="-4" r="2.4" fill="#fff" opacity="0.95" />
          <circle cx="-3" cy="3" r="1.1" fill="#fff" opacity="0.6" />
          <path d="M-26 -3 L26 -3 L26 -14 L-26 -14Z" fill="#000" opacity="0.1" />
        </g>
        <path d="M-24 1 C -12 -15 12 -15 24 1" stroke="#1b1210" strokeWidth="3.4" fill="none" strokeLinecap="round" />
        <path d="M22 -1 L29 -5" stroke="#1b1210" strokeWidth="2.4" strokeLinecap="round" />
      </g>
    </g>
  );
}

// Avatar original da tutora Lia: ilustração semi-realista em SVG com sombreamento suave.
// A boca troca de formato (visemas) conforme as sílabas da fala; olhos piscam e a cabeça se move.
export default function Avatar({ speaking, listening, emotion, viseme = "rest" }: Props) {
  const browL = emotion === "surprised" ? 128 : emotion === "thinking" ? 134 : 136;
  const browR = emotion === "surprised" ? 128 : emotion === "thinking" ? 128 : 136;

  return (
    <div className={`avatar ${speaking ? "is-speaking" : ""} ${listening ? "is-listening" : ""}`}>
      <div className="avatar-frame">
        <i className="bokeh b1" />
        <i className="bokeh b2" />
        <i className="bokeh b3" />
        <svg viewBox="0 0 300 340" role="img" aria-label="Lia, sua tutora de idiomas">
          <defs>
            <linearGradient id="lia-hair" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#35200f" />
              <stop offset="0.55" stopColor="#5a3820" />
              <stop offset="1" stopColor="#8a5a31" />
            </linearGradient>
            <radialGradient id="lia-skin" cx="0.45" cy="0.38" r="0.75">
              <stop offset="0" stopColor="#f0b98f" />
              <stop offset="0.7" stopColor="#dfa07a" />
              <stop offset="1" stopColor="#c98963" />
            </radialGradient>
            <linearGradient id="lia-neck" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c58560" />
              <stop offset="1" stopColor="#dca37d" />
            </linearGradient>
            <radialGradient id="lia-iris" cx="0.5" cy="0.4" r="0.7">
              <stop offset="0" stopColor="#8a5a34" />
              <stop offset="0.6" stopColor="#5b3a22" />
              <stop offset="1" stopColor="#2e1b10" />
            </radialGradient>
            <linearGradient id="lia-lipU" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#c35f73" />
              <stop offset="1" stopColor="#b44d63" />
            </linearGradient>
            <linearGradient id="lia-lipL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#dd7f90" />
              <stop offset="1" stopColor="#e99aa5" />
            </linearGradient>
            <radialGradient id="lia-blush">
              <stop offset="0" stopColor="#f08a7e" stopOpacity="0.5" />
              <stop offset="1" stopColor="#f08a7e" stopOpacity="0" />
            </radialGradient>
            <pattern id="lia-ribs" width="5" height="6" patternUnits="userSpaceOnUse">
              <rect width="5" height="6" fill="#15181b" />
              <rect x="2" width="1.2" height="6" fill="#2b3035" />
            </pattern>
            <clipPath id="lia-eyeclip">
              <path d={EYE} />
            </clipPath>
          </defs>

          <g className="head">
            {/* cabelo atrás */}
            <path
              d="M150 34 C 78 34 48 96 54 172 C 58 222 50 262 62 296 L 238 296 C 250 262 242 222 246 172 C 252 96 222 34 150 34Z"
              fill="url(#lia-hair)"
            />

            {/* blusa preta canelada */}
            <path d="M24 340 C 32 298 86 278 128 274 L 172 274 C 214 278 268 298 276 340 Z" fill="url(#lia-ribs)" />
            <path d="M112 276 C 126 308 174 308 188 276 L 172 274 L 128 274 Z" fill="url(#lia-neck)" />
            <path d="M112 276 C 126 308 174 308 188 276" stroke="#0c0e10" strokeWidth="3" fill="none" />

            {/* pescoço */}
            <rect x="126" y="236" width="48" height="52" rx="16" fill="url(#lia-neck)" />
            <ellipse cx="150" cy="262" rx="32" ry="13" fill="rgba(80,40,20,0.3)" />

            {/* rosto */}
            <path
              d="M150 68 C 98 68 80 118 82 170 C 84 226 112 264 150 264 C 188 264 216 226 218 170 C 220 118 202 68 150 68Z"
              fill="url(#lia-skin)"
            />
            <ellipse cx="150" cy="104" rx="40" ry="18" fill="#fff" opacity="0.1" />

            {/* bochechas */}
            <ellipse cx="108" cy="198" rx="22" ry="14" fill="url(#lia-blush)" />
            <ellipse cx="192" cy="198" rx="22" ry="14" fill="url(#lia-blush)" />

            {/* sobrancelhas */}
            <path
              d={`M91 ${browL + 6} C 100 ${browL - 5} 116 ${browL - 9} 130 ${browL + 1}`}
              stroke="#2b190e"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              className="brow"
            />
            <path
              d={`M209 ${browR + 6} C 200 ${browR - 5} 184 ${browR - 9} 170 ${browR + 1}`}
              stroke="#2b190e"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
              className="brow"
            />

            {/* olhos */}
            <Eye x={116} />
            <Eye x={184} />

            {/* nariz */}
            <path d="M143 172 C 141 190 138 196 136 200 C 143 207 157 207 164 200 C 162 196 159 190 157 172" stroke="rgba(140,80,55,0.38)" strokeWidth="2" fill="none" strokeLinecap="round" />
            <ellipse cx="144" cy="203" rx="3.2" ry="2" fill="rgba(110,55,35,0.35)" />
            <ellipse cx="156" cy="203" rx="3.2" ry="2" fill="rgba(110,55,35,0.35)" />
            <path d="M150 172 L 150 196" stroke="#fff" strokeWidth="3" opacity="0.12" strokeLinecap="round" />

            {/* boca */}
            <Mouth viseme={viseme} emotion={emotion} />

            {/* franja e topo do cabelo */}
            <path
              d="M82 172 C 72 100 104 54 150 54 C 196 54 228 100 218 172 C 214 130 196 100 168 88 C 150 80 128 84 110 100 C 94 116 86 140 82 172Z"
              fill="url(#lia-hair)"
            />
            <path d="M152 56 C 118 68 92 102 84 172 C 100 124 126 98 160 90 Z" fill="url(#lia-hair)" />
            <path d="M150 58 C 124 70 100 100 92 150" stroke="#c98a4b" strokeWidth="3" opacity="0.5" fill="none" strokeLinecap="round" />
            <path d="M162 62 C 190 70 208 96 212 140" stroke="#c98a4b" strokeWidth="2.5" opacity="0.4" fill="none" strokeLinecap="round" />

            {/* mechas na frente dos ombros */}
            <path
              d="M72 150 C 54 206 60 270 76 330 C 98 312 102 252 96 198 C 93 172 86 158 82 148Z"
              fill="url(#lia-hair)"
            />
            <path
              d="M228 150 C 246 206 240 270 224 330 C 202 312 198 252 204 198 C 207 172 214 158 218 148Z"
              fill="url(#lia-hair)"
            />
            <path d="M70 176 C 62 226 66 280 78 320" stroke="#c98a4b" strokeWidth="3" opacity="0.55" fill="none" strokeLinecap="round" />
            <path d="M84 190 C 82 232 88 270 92 296" stroke="#d9a15f" strokeWidth="2" opacity="0.45" fill="none" strokeLinecap="round" />
            <path d="M230 176 C 238 226 234 280 222 320" stroke="#c98a4b" strokeWidth="3" opacity="0.55" fill="none" strokeLinecap="round" />
            <path d="M216 190 C 218 232 212 270 208 296" stroke="#d9a15f" strokeWidth="2" opacity="0.45" fill="none" strokeLinecap="round" />
          </g>
        </svg>
      </div>
      {listening && <span className="avatar-badge">Ouvindo…</span>}
      {speaking && !listening && <span className="avatar-badge">Falando…</span>}
    </div>
  );
}
