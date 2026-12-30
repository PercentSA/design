"use client";

import { useState, type ComponentProps, type RefObject } from "react";
import { Portal } from "radix-ui";
import { DismissableLayer, FocusScope, Popper } from "radix-ui/internal";
import { cn } from "../lib/cn";
import { usePortalContainer } from "../provider";

/**
 * The list under a text field that keeps the cursor (Autocomplete, Combobox). Mount it only while the list is open.
 * It is a Radix popover without the focus scope. `Popover.Content` always has one, and it stops the focus trap of the
 * sheet or dialog around the field until a timer after the list closes, so Tab could leave the dialog.
 */
export function FieldList({ anchor, onClose, className, ...props }: ComponentProps<typeof Popper.Content> & { anchor: RefObject<HTMLElement | null>; onClose: () => void }) {
  const container = usePortalContainer();
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  // As in a popover: a dialog around the field counts the list as its own, so the list can scroll there.
  FocusScope.useFocusScopeBranch(node);
  return (
    <Popper.Root>
      <Popper.Anchor virtualRef={anchor as RefObject<HTMLElement>} />
      <Portal.Root asChild container={container}>
        <DismissableLayer.Root
          asChild
          deferPointerDownOutside
          onDismiss={onClose}
          // A press or focus in the field itself does not close its list.
          onInteractOutside={(e) => anchor.current?.contains(e.target as Node) && e.preventDefault()}
        >
          <Popper.Content
            ref={setNode}
            data-state="open"
            // A list that scrolls is not a Tab stop of its own.
            tabIndex={-1}
            align="start"
            sideOffset={6}
            // A list that is wider than its field does not touch the edge of the screen.
            collisionPadding={8}
            // Focus stays in the input, so a click on a row or on the list padding does not close the list.
            onMouseDown={(e) => e.preventDefault()}
            {...props}
            // As wide as the field, and at least 18rem where the screen has room: the list of a narrow field stays readable.
            className={cn("z-(--p-z-overlay) w-[max(var(--radix-popper-anchor-width),min(18rem,var(--radix-popper-available-width)))] overflow-auto rounded-field border border-line bg-raised p-1.5 shadow-overlay", className)}
          />
        </DismissableLayer.Root>
      </Portal.Root>
    </Popper.Root>
  );
}
