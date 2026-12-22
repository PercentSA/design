"use client";

import { useEffect, useId, type ReactNode } from "react";
import { ContextMenu as RadixContextMenu, DropdownMenu as RadixDropdown } from "radix-ui";
import { cn } from "../lib/cn";
import { useLinkComponent, useStrings, usePortalContainer } from "../provider";
import { forgetContextFocus, rememberContextFocus } from "./dialog-parts";
import { DROPDOWN_CONTENT, FADE_BUT_TEXT, MENU_CONTENT, MENU_ITEM } from "./input-classes";

export type MenuItem =
  | "separator"
  | { heading: ReactNode }
  | {
      label: ReactNode;
      /** A second line under the label, for example why the item is disabled. */
      description?: ReactNode;
      onSelect?: () => void;
      /** A link item, rendered with the provider's link component (router links, open in a new tab). */
      href?: string;
      target?: string;
      icon?: ReactNode;
      shortcut?: string;
      danger?: boolean;
      disabled?: boolean;
    };

// Dropdown and context menus share their part names, so one renderer serves both.
type Parts = typeof RadixDropdown | typeof RadixContextMenu;

function Items({ parts: P, items }: { parts: Parts; items: MenuItem[] }) {
  const L = useLinkComponent();
  const s = useStrings();
  const id = useId();
  return items.map((item, i) => {
    if (item === "separator") return <P.Separator key={i} className="-mx-1.5 my-1.5 h-px bg-line" />;
    if ("heading" in item)
      return (
        <P.Label key={i} className="px-3 pt-2 pb-1 text-xs text-fg-3">
          {item.heading}
        </P.Label>
      );
    const faded = !!item.disabled && !!item.description;
    const content = (
      <>
        {item.icon}
        <span data-text="" className="flex-1">
          {faded ? <span className="opacity-50">{item.label}</span> : item.label}
          {/* Kept out of the item's name; aria-describedby reads it as the description. */}
          {item.description && (
            <span id={`${id}${i}`} aria-hidden="true" className="block text-xs text-fg-3">
              {item.description}
            </span>
          )}
        </span>
        {item.shortcut && (
          <kbd dir="ltr" className="font-mono text-xs text-fg-3">
            {item.shortcut}
          </kbd>
        )}
      </>
    );
    // A disabled link item renders as a plain disabled item: nothing to follow.
    const link = !!item.href && !item.disabled;
    return (
      <P.Item
        key={i}
        asChild={link}
        onSelect={item.onSelect}
        disabled={item.disabled}
        aria-describedby={item.description ? `${id}${i}` : undefined}
        className={cn(MENU_ITEM, "pe-3 [&_:where(svg:not([data-riyal]))]:size-4", item.danger && "text-danger data-highlighted:text-danger", faded && cn("data-disabled:opacity-100", FADE_BUT_TEXT))}
      >
        {link ? (
          <L href={item.href} target={item.target} rel={item.target === "_blank" ? "noopener noreferrer" : undefined}>
            {content}
            {item.target === "_blank" && <span className="sr-only"> {s.newTab}</span>}
          </L>
        ) : (
          content
        )}
      </P.Item>
    );
  });
}

export function DropdownMenu({
  trigger,
  items,
  align = "start",
  open,
  defaultOpen,
  onOpenChange,
}: {
  trigger: ReactNode;
  items: MenuItem[];
  align?: "start" | "center" | "end";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}) {
  const container = usePortalContainer();
  const menuId = useId();
  return (
    <RadixDropdown.Root open={open} defaultOpen={defaultOpen} onOpenChange={onOpenChange}>
      <RadixDropdown.Trigger asChild data-p-menu={menuId}>
        {trigger}
      </RadixDropdown.Trigger>
      <RadixDropdown.Portal container={container}>
        <RadixDropdown.Content align={align} sideOffset={6} collisionPadding={16} className={DROPDOWN_CONTENT} data-p-menu={menuId}>
          <Items parts={RadixDropdown} items={items} />
        </RadixDropdown.Content>
      </RadixDropdown.Portal>
    </RadixDropdown.Root>
  );
}

/** Right-click (long-press on touch) menu for an area. Offer the same actions elsewhere too. */
export function ContextMenu({ children, items }: { children: ReactNode; items: MenuItem[] }) {
  const container = usePortalContainer();
  const menuId = useId();
  useEffect(() => () => forgetContextFocus(menuId), [menuId]);
  return (
    <RadixContextMenu.Root onOpenChange={(o) => o && rememberContextFocus(menuId, document.activeElement)}>
      <RadixContextMenu.Trigger asChild data-p-menu={menuId}>
        {children}
      </RadixContextMenu.Trigger>
      <RadixContextMenu.Portal container={container}>
        <RadixContextMenu.Content collisionPadding={16} className={cn(MENU_CONTENT, "max-h-(--radix-context-menu-content-available-height)")} data-p-menu={menuId}>
          <Items parts={RadixContextMenu} items={items} />
        </RadixContextMenu.Content>
      </RadixContextMenu.Portal>
    </RadixContextMenu.Root>
  );
}
