"use client";

/**
 * Event and club badge SVG components.
 */

export function BambiniCupBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 360 120"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
    >
      <rect
        x="2"
        y="2"
        width="356"
        height="116"
        rx="16"
        fill="#F7F6F2"
        stroke="#3B5E4D"
        strokeWidth="2"
      />
      <circle cx="60" cy="60" r="34" fill="#D97757" />
      <polygon points="60,44 74,54 69,71 51,71 46,54" fill="#F7F6F2" />
      <line x1="60" y1="44" x2="60" y2="26" stroke="#F7F6F2" strokeWidth="3" />
      <line x1="74" y1="54" x2="92" y2="48" stroke="#F7F6F2" strokeWidth="3" />
      <line x1="69" y1="71" x2="80" y2="87" stroke="#F7F6F2" strokeWidth="3" />
      <line x1="51" y1="71" x2="40" y2="87" stroke="#F7F6F2" strokeWidth="3" />
      <line x1="46" y1="54" x2="28" y2="48" stroke="#F7F6F2" strokeWidth="3" />
      <text
        x="112"
        y="54"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontSize="24"
        fontWeight="800"
        letterSpacing="-0.02em"
        fill="#1C2420"
      >
        BAMBINI-CUP <tspan fill="#D97757">2026</tspan>
      </text>
      <text
        x="112"
        y="80"
        fontFamily="'JetBrains Mono', monospace"
        fontSize="12"
        fontWeight="600"
        letterSpacing="0.08em"
        fill="#3B5E4D"
      >
        VILÉMOV
      </text>
    </svg>
  );
}

export function SVClubBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 240 280"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
    >
      <path
        d="M24 20 H216 V145 C216 205 120 260 120 260 C120 260 24 205 24 145 Z"
        fill="#3B5E4D"
        stroke="#1C2420"
        strokeWidth="6"
      />
      <path
        d="M36 32 H204 V142 C204 194 120 244 120 244 C120 244 36 194 36 142 Z"
        stroke="#E2B86B"
        strokeWidth="2.5"
      />
      <path
        d="M62 128 L120 82 L178 128"
        stroke="#F7F6F2"
        strokeWidth="10"
        strokeLinecap="square"
      />
      <path
        d="M78 156 L120 122 L162 156"
        stroke="#E2B86B"
        strokeWidth="7"
        strokeLinecap="square"
      />
      <circle cx="120" cy="192" r="22" fill="#F7F6F2" />
      <polygon
        points="120,182 129,189 125,200 115,200 111,189"
        fill="#3B5E4D"
      />
      <text
        x="120"
        y="64"
        textAnchor="middle"
        fontFamily="'Plus Jakarta Sans', sans-serif"
        fontSize="18"
        fontWeight="800"
        letterSpacing="0.14em"
        fill="#F7F6F2"
      >
        SV FORTSCHRITT
      </text>
      <text
        x="120"
        y="232"
        textAnchor="middle"
        fontFamily="'JetBrains Mono', monospace"
        fontSize="11"
        fontWeight="700"
        letterSpacing="0.16em"
        fill="#E2B86B"
      >
        GROSSHARTHAU
      </text>
    </svg>
  );
}
