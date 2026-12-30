import { MaidenTheme } from '../types/ontology';

interface OrnamentalCrestProps {
  motif: MaidenTheme['motif'] | 'book' | 'compass' | 'scroll' | 'concept' | 'place';
  color: string;
  size?: number;
}

export function OrnamentalCrest({ motif, color, size = 56 }: OrnamentalCrestProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <circle cx="32" cy="32" r="28" stroke={color} strokeWidth="1.2" strokeOpacity="0.35" />
      <circle
        cx="32"
        cy="32"
        r="22"
        stroke={color}
        strokeWidth="0.9"
        strokeDasharray="2 3"
        strokeOpacity="0.45"
      />
      {motif === 'crown' && (
        <path
          d="M19 39L22 25L32 32L42 25L45 39H19ZM21 43H43"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {motif === 'mirror' && (
        <>
          <ellipse cx="32" cy="27" rx="9" ry="11" stroke={color} strokeWidth="1.7" />
          <path d="M32 38V47M27 47H37" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M27 23L31 19" stroke={color} strokeWidth="1.4" strokeLinecap="round" />
        </>
      )}
      {motif === 'coin' && (
        <>
          <circle cx="32" cy="32" r="11" stroke={color} strokeWidth="1.7" />
          <rect x="28" y="28" width="8" height="8" rx="1" stroke={color} strokeWidth="1.5" />
          <path d="M32 16V21M32 43V48" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        </>
      )}
      {motif === 'flame' && (
        <path
          d="M32 17C35 23 41 26 41 34C41 39.5 36.8 44 32 44C27.2 44 23 39.5 23 34C23 29 26 26 27.5 23C28 26 30 27 30 27C30 23 31 20 32 17Z"
          stroke={color}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      )}
      {motif === 'tea' && (
        <>
          <path
            d="M21 30H41V37C41 42 36.5 45 31 45C25.5 45 21 42 21 37V30Z"
            stroke={color}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M41 32H44.5C46 32 47 33 47 34.5C47 36 46 37 44.5 37H41"
            stroke={color}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M26 24C26 22 27.5 21 27.5 19M32 24C32 22 33.5 21 33.5 19"
            stroke={color}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </>
      )}
      {motif === 'lotus' && (
        <path
          d="M32 18C36 24 38 30 32 41C26 30 28 24 32 18ZM22 28C26 30 29 34 31 41C24 40 21 34 22 28ZM42 28C43 34 40 40 33 41C35 34 38 30 42 28ZM20 44H44"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
      {motif === 'wing' && (
        <path
          d="M19 38C25 36 33 27 45 20C43 28 38 36 30 41C26 43 22 43 19 38ZM28 33L38 28M25 37L34 34"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {motif === 'book' && (
        <path
          d="M20 21C24 19 28 19 32 22C36 19 40 19 44 21V43C40 41 36 41 32 44C28 41 24 41 20 43V21ZM32 22V44"
          stroke={color}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {motif === 'scroll' && (
        <path
          d="M22 20H40C42 20 44 22 44 24V40C44 42 42 44 40 44H24C22 44 20 42 20 40V22C20 20.9 20.9 20 22 20ZM25 27H37M25 32H37M25 37H33"
          stroke={color}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
      {motif === 'concept' && (
        <>
          <polygon
            points="32,17 45,28 40,44 24,44 19,28"
            stroke={color}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="32" r="4.5" stroke={color} strokeWidth="1.4" />
        </>
      )}
      {motif === 'place' && (
        <>
          <path
            d="M32 17C26.5 17 22 21.4 22 26.8C22 34.4 32 45 32 45C32 45 42 34.4 42 26.8C42 21.4 37.5 17 32 17Z"
            stroke={color}
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="27" r="3.5" stroke={color} strokeWidth="1.5" />
        </>
      )}
      {motif === 'compass' && (
        <>
          <circle cx="32" cy="32" r="12" stroke={color} strokeWidth="1.6" />
          <polygon
            points="32,21 36,32 32,43 28,32"
            stroke={color}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}
