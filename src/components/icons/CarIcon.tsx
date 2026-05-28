import type { SVGProps } from 'react';

interface CarIconProps extends SVGProps<SVGSVGElement> {
  color: string;
}

export const CarIcon = ({ color, ...props }: CarIconProps) => (
  <svg
    viewBox="0 0 220 84"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path
      d="M28 48h17l17-19h68l32 6 17 13h13v17h-10a18 18 0 0 1-35 0H76a18 18 0 0 1-35 0H28V48Z"
      fill={color}
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <path
      d="M73 29 96 9h43l23 20H73Z"
      fill="rgba(255,255,255,0.2)"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <circle
      cx="58"
      cy="65"
      r="11"
      fill="#101315"
      stroke="#f4f1de"
      strokeWidth="5"
    />
    <circle
      cx="164"
      cy="65"
      r="11"
      fill="#101315"
      stroke="#f4f1de"
      strokeWidth="5"
    />
  </svg>
);
