"use client";

/**
 * Tournament Planner wordmark SVGs (light and dark variants).
 */

export function TPWordmarkLight({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 120"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
    >
      <g transform="translate(10, 8) scale(0.52)">
        <g
          stroke="#3B5E4D"
          strokeWidth="8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M36 44 H116" />
          <path d="M36 44 V156 H148 V96" />
          <path d="M36 74 H68 V106" />
          <path d="M36 126 H78 V156" />
          <path d="M104 156 V126 H148" />
          <path d="M68 106 H96" />
        </g>
        <g fill="#D97757">
          <polygon points="84,104 114,74 120,80 90,110" />
          <polygon points="96,116 126,86 132,92 102,122" />
          <polygon points="108,128 138,98 144,104 114,134" />
        </g>
        <g transform="translate(136, 64)">
          <circle cx="0" cy="0" r="30" fill="#D97757" />
          <polygon points="0,-11 10,-3 6,9 -6,9 -10,-3" fill="#F7F6F2" />
          <line
            x1="0"
            y1="-11"
            x2="0"
            y2="-28"
            stroke="#F7F6F2"
            strokeWidth="3.5"
          />
          <line
            x1="10"
            y1="-3"
            x2="26"
            y2="-8"
            stroke="#F7F6F2"
            strokeWidth="3.5"
          />
          <line
            x1="6"
            y1="9"
            x2="17"
            y2="23"
            stroke="#F7F6F2"
            strokeWidth="3.5"
          />
          <line
            x1="-6"
            y1="9"
            x2="-17"
            y2="23"
            stroke="#F7F6F2"
            strokeWidth="3.5"
          />
          <line
            x1="-10"
            y1="-3"
            x2="-26"
            y2="-8"
            stroke="#F7F6F2"
            strokeWidth="3.5"
          />
        </g>
      </g>
      <text
        x="128"
        y="72"
        fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontSize="36"
        fontWeight="700"
        letterSpacing="-0.03em"
        fill="#1C2420"
      >
        Tournament <tspan fill="#3B5E4D">Planner</tspan>
      </text>
    </svg>
  );
}

export function TPWordmarkDark({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 560 120"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
    >
      <g transform="translate(10, 8) scale(0.52)">
        <g
          stroke="#8FB8A3"
          strokeWidth="8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="M36 44 H116" />
          <path d="M36 44 V156 H148 V96" />
          <path d="M36 74 H68 V106" />
          <path d="M36 126 H78 V156" />
          <path d="M104 156 V126 H148" />
          <path d="M68 106 H96" />
        </g>
        <g fill="#E58B6D">
          <polygon points="84,104 114,74 120,80 90,110" />
          <polygon points="96,116 126,86 132,92 102,122" />
          <polygon points="108,128 138,98 144,104 114,134" />
        </g>
        <g transform="translate(136, 64)">
          <circle cx="0" cy="0" r="30" fill="#E58B6D" />
          <polygon points="0,-11 10,-3 6,9 -6,9 -10,-3" fill="#1C2420" />
          <line
            x1="0"
            y1="-11"
            x2="0"
            y2="-28"
            stroke="#1C2420"
            strokeWidth="3.5"
          />
          <line
            x1="10"
            y1="-3"
            x2="26"
            y2="-8"
            stroke="#1C2420"
            strokeWidth="3.5"
          />
          <line
            x1="6"
            y1="9"
            x2="17"
            y2="23"
            stroke="#1C2420"
            strokeWidth="3.5"
          />
          <line
            x1="-6"
            y1="9"
            x2="-17"
            y2="23"
            stroke="#1C2420"
            strokeWidth="3.5"
          />
          <line
            x1="-10"
            y1="-3"
            x2="-26"
            y2="-8"
            stroke="#1C2420"
            strokeWidth="3.5"
          />
        </g>
      </g>
      <text
        x="128"
        y="72"
        fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        fontSize="36"
        fontWeight="700"
        letterSpacing="-0.03em"
        fill="#F7F6F2"
      >
        Tournament <tspan fill="#8FB8A3">Planner</tspan>
      </text>
    </svg>
  );
}
