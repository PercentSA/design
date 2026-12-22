// Shared by overlays.tsx and actions.tsx (actions.tsx cannot import overlays.tsx: overlays.tsx imports Button).
export const BACKDROP = "p-overlay fixed inset-0 z-(--p-z-overlay) bg-bg/70 backdrop-blur-sm";
export const PANEL = "border border-line bg-raised text-fg shadow-overlay";
export const CLOSE = "absolute end-4 top-4 grid size-9 place-items-center rounded-control text-fg-3 transition-colors hover:bg-(--p-raised-hover,var(--p-surface)) hover:text-fg in-data-[density=till]:size-(--p-control-h-sm) pointer-coarse:in-data-[density=touch]:size-(--p-control-h-sm) [&_:where(svg:not([data-riyal]))]:size-4";
export const TOOLTIP = "p-float z-(--p-z-overlay) rounded-lg bg-fg px-2.5 py-1.5 text-xs font-medium text-bg";
// A dialog that fills the screen below 768 px (md).
export const FULL_ON_PHONE = "max-md:inset-0 max-md:h-dvh";
// The dialog centered from 768 px (md). The caller adds its own max width (`md:max-w-*`).
export const CENTERED_FROM_MD = "md:start-1/2 md:top-1/2 md:max-h-[calc(100dvh-2rem)] md:w-[calc(100%-2rem)] md:-translate-y-1/2 md:rounded-panel ltr:md:-translate-x-1/2 rtl:md:translate-x-1/2";
// The panel of an alert dialog: centered, narrow. Shared by AlertDialog and OnceValueDialog.
export const ALERT_PANEL = "p-pop fixed start-1/2 top-1/2 z-(--p-z-overlay) grid w-[calc(100%-2rem)] max-w-md -translate-y-1/2 gap-6 rounded-panel p-6 md:p-8 ltr:-translate-x-1/2 rtl:translate-x-1/2";
