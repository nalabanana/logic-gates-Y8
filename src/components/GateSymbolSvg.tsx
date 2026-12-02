import { GateType } from '../types/logic';

interface GateSymbolSvgProps {
  type: GateType;
  active?: boolean;
  className?: string;
  showLabel?: boolean;
}

export default function GateSymbolSvg({
  type,
  active = false,
  className = 'w-16 h-11',
  showLabel = false,
}: GateSymbolSvgProps) {
  const stroke = active ? '#059669' : '#0f172a';
  const fill = active ? '#ecfdf5' : '#ffffff';

  return (
    <svg
      viewBox="0 0 96 60"
      className={className}
      fill="none"
      aria-label={`${type} gate symbol`}
    >
      {/* Input stubs */}
      {type === 'NOT' ? (
        <line
          x1="4"
          y1="30"
          x2="24"
          y2="30"
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      ) : (
        <>
          <line
            x1="4"
            y1="19"
            x2={type === 'OR' || type === 'NOR' || type === 'XOR' ? '26' : '22'}
            y2="19"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <line
            x1="4"
            y1="41"
            x2={type === 'OR' || type === 'NOR' || type === 'XOR' ? '26' : '22'}
            y2="41"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}

      {/* Output stub */}
      <line
        x1={type === 'NOT' || type === 'NAND' || type === 'NOR' ? '79' : '74'}
        y1="30"
        x2="92"
        y2="30"
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Gate body (Standard ANSI / UK KS3 curved shapes) */}
      {(type === 'AND' || type === 'NAND') && (
        <path
          d="M22 10 H48 C62.3594 10 73 18.9543 73 30 C73 41.0457 62.3594 50 48 50 H22 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {(type === 'OR' || type === 'NOR') && (
        <path
          d="M21 10 C28.5 21 28.5 39 21 50 H44 C59 50 69 41.5 74 30 C69 18.5 59 10 44 10 H21 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {type === 'XOR' && (
        <>
          <path
            d="M15 10 C22.5 21 22.5 39 15 50"
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            d="M23 10 C30.5 21 30.5 39 23 50 H45 C60 50 69.5 41.5 74 30 C69.5 18.5 60 10 45 10 H23 Z"
            fill={fill}
            stroke={stroke}
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </>
      )}

      {type === 'NOT' && (
        <path
          d="M24 10 L69 30 L24 50 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}

      {/* Inversion bubble for NOT, NAND, NOR */}
      {(type === 'NOT' || type === 'NAND' || type === 'NOR') && (
        <circle
          cx={type === 'NOT' ? '74' : '77'}
          cy="30"
          r="4.5"
          fill="#ffffff"
          stroke={stroke}
          strokeWidth="2.5"
        />
      )}

      {showLabel && (
        <text
          x={type === 'NOT' ? '40' : '46'}
          y="34"
          textAnchor="middle"
          fill={stroke}
          fontSize="11"
          fontWeight="700"
          fontFamily="JetBrains Mono, monospace"
        >
          {type}
        </text>
      )}
    </svg>
  );
}
