/**
 * DatallyLogo — SVG inline fiel à identidade visual da Datally Analytics
 * Gradiente ciano/verde (#2ec4b6) → azul (#2b7be0)
 */

interface DatallyLogoProps {
  /** Variante do logo */
  variant?: "icon" | "full" | "wordmark";
  /** Altura em px (mantém proporção) */
  height?: number;
  className?: string;
}

// Gradiente Datally: verde-ciano → azul
const GRAD_ID_ICON = "datally-grad-icon";
const GRAD_ID_TEXT = "datally-grad-text";

/** Ícone "d" circular com pixels — versão compacta para sidebar */
export function DatallyIcon({ size = 32, className = "" }: { size?: number; className?: string }) {
  const id = `dg-${Math.random().toString(36).slice(2, 7)}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Datally Analytics"
    >
      <defs>
        <linearGradient id={id} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2ec4b6" />
          <stop offset="100%" stopColor="#2b7be0" />
        </linearGradient>
      </defs>

      {/* Arco exterior "d" */}
      <path
        d="M32 6C17.64 6 6 17.64 6 32s11.64 26 26 26c6.2 0 11.9-2.17 16.32-5.76L44 48a18 18 0 1 1 0-32l4.32-4.24A25.88 25.88 0 0 0 32 6z"
        fill={`url(#${id})`}
      />
      {/* Parte interior do "d" (lacuna branca) */}
      <circle cx="38" cy="32" r="10" fill="white" />
      {/* Barra vertical do "d" */}
      <rect x="44" y="10" width="7" height="44" rx="3.5" fill={`url(#${id})`} />
      {/* Pixels decorativos (canto inferior esquerdo) */}
      <rect x="6" y="42" width="5" height="5" rx="1" fill={`url(#${id})`} opacity="0.7" />
      <rect x="13" y="42" width="5" height="5" rx="1" fill={`url(#${id})`} opacity="0.4" />
      <rect x="6" y="49" width="5" height="5" rx="1" fill={`url(#${id})`} opacity="0.4" />
    </svg>
  );
}

/** Logo completo: ícone + "datally analytics" */
export function DatallyLogoFull({ height = 32, className = "" }: { height?: number; className?: string }) {
  const iconSize = height;
  const textH = height * 0.9;
  const totalW = iconSize + 8 + 220 * (textH / 36);

  const gradId = `dgt-${Math.random().toString(36).slice(2, 7)}`;
  const iconId = `dgi-${Math.random().toString(36).slice(2, 7)}`;

  return (
    <svg
      width={totalW}
      height={height}
      viewBox={`0 0 ${totalW} ${height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Datally Analytics"
    >
      <defs>
        <linearGradient id={iconId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2ec4b6" />
          <stop offset="100%" stopColor="#2b7be0" />
        </linearGradient>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2ec4b6" />
          <stop offset="50%" stopColor="#2b93d0" />
          <stop offset="100%" stopColor="#2b7be0" />
        </linearGradient>
      </defs>

      {/* Ícone escalado */}
      <g transform={`scale(${iconSize / 64})`}>
        <path
          d="M32 6C17.64 6 6 17.64 6 32s11.64 26 26 26c6.2 0 11.9-2.17 16.32-5.76L44 48a18 18 0 1 1 0-32l4.32-4.24A25.88 25.88 0 0 0 32 6z"
          fill={`url(#${iconId})`}
        />
        <circle cx="38" cy="32" r="10" fill="white" />
        <rect x="44" y="10" width="7" height="44" rx="3.5" fill={`url(#${iconId})`} />
        <rect x="6" y="42" width="5" height="5" rx="1" fill={`url(#${iconId})`} opacity="0.7" />
        <rect x="13" y="42" width="5" height="5" rx="1" fill={`url(#${iconId})`} opacity="0.4" />
        <rect x="6" y="49" width="5" height="5" rx="1" fill={`url(#${iconId})`} opacity="0.4" />
      </g>

      {/* Texto "datally analytics" */}
      <text
        x={iconSize + 8}
        y={height * 0.74}
        fontFamily="'Plus Jakarta Sans', 'Inter', sans-serif"
        fontWeight="600"
        fontSize={textH}
        fill={`url(#${gradId})`}
        letterSpacing="-0.3"
      >
        datally analytics
      </text>
    </svg>
  );
}

export default DatallyIcon;
