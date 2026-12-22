import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// The token radii, shadow, label weight and button text sizes (rounded-card, shadow-overlay, font-label, text-button-sm) are not names Tailwind knows; tell tailwind-merge.
const twMerge = extendTailwindMerge({ extend: { theme: { radius: ["field", "card", "panel", "pill", "control", "badge", "dot"], text: ["button-sm", "button-md", "button-lg"], shadow: ["overlay"], "font-weight": ["label"] } } });

/** Join class names; later Tailwind utilities win over earlier ones (`cn("px-2", "px-4")` → `px-4`). */
export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));
