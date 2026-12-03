/**
 * The hoverable tooltip of the completion figure and of Traceability's reference chips (task-090,
 * bug-052; WCAG 1.4.13, content on hover is hoverable): it stays open while the pointer goes from its
 * trigger onto it and while the pointer rests there, and closes {@link TOOLTIP_CLOSE_DELAY_MS} after
 * the pointer has left both, on Escape and on blur. It also opens on keyboard focus and is the
 * trigger's accessible description while open.
 *
 * Hover, focus, blur, Escape, the delays and the one-open-tooltip rule are React Aria's alone, in an
 * uncontrolled `TooltipTrigger`: a hand-wired `isOpen` or hover handler takes away the grace the
 * pointer needs between the two boxes. `Focusable` merges the trigger's handlers into the child,
 * which may be a router link. A hover counts once React Aria's interaction modality is the pointer's
 * (a pointer that moved on the page).
 *
 * API: `<HoverableTooltip content className placement>{trigger}</HoverableTooltip>`.
 */
import type { ComponentProps, ReactNode } from 'react';
import { Focusable, Tooltip, TooltipTrigger } from 'react-aria-components';

/** The delay before the tooltip opens on hover, as the other tooltips of the console (`GitStatus`). */
export const TOOLTIP_OPEN_DELAY_MS = 300;

/** The delay before it closes once the pointer has left the trigger and the tooltip. */
export const TOOLTIP_CLOSE_DELAY_MS = 500;

/** Props of {@link HoverableTooltip}. */
export interface HoverableTooltipProps {
  /** The trigger: one focusable element with an interactive role that takes a ref and DOM props. */
  children: ComponentProps<typeof Focusable>['children'];
  /** What the tooltip shows. */
  content: ReactNode;
  /** The tooltip's class. */
  className: string;
  /** The side of the trigger the tooltip opens on. */
  placement: 'top' | 'bottom';
}

/** The trigger with its tooltip. */
export function HoverableTooltip({ children, content, className, placement }: HoverableTooltipProps): ReactNode {
  return (
    <TooltipTrigger delay={TOOLTIP_OPEN_DELAY_MS} closeDelay={TOOLTIP_CLOSE_DELAY_MS}>
      <Focusable>{children}</Focusable>
      <Tooltip className={className} placement={placement}>
        {content}
      </Tooltip>
    </TooltipTrigger>
  );
}
