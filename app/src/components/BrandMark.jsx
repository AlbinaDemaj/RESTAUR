import { useId } from "react";

// Brand mark, also used as the favicon (public/favicon.svg).
const DARK = {"B": "#7A1F2B", "T": "#F6F0E6", "G": "#E0A43A"};
const LIGHT = {"B": "#F6F0E6", "T": "#7A1F2B", "G": "#B8862F"};

export default function BrandMark({ light, className = "h-9 w-9" }) {
  const c = light ? LIGHT : DARK;
  const id = `m${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 64 64" className={`shrink-0 ${className}`} aria-hidden="true">
<circle cx="32" cy="32" r="30" fill={c.B} />
<circle cx="32" cy="32" r="24.5" fill="none" stroke={c.G} strokeWidth="1.4" strokeDasharray="1.5 3.2" />
<path d="M32 10.5l1.4 2.8 3.1.5-2.2 2.2.5 3.1-2.8-1.5-2.8 1.5.5-3.1-2.2-2.2 3.1-.5z" fill={c.G} />
<text x="32" y="47" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontStyle="italic" fontWeight="700" fontSize="29" fill={c.T}>R</text>
    </svg>
  );
}
