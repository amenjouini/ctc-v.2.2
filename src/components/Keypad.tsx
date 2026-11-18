import { useEffect, useRef, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { useT } from "@/i18n";

const ORDER = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];

/** How long a finger rests on a digit key before it counts as "rule out". */
const HOLD_MS = 450;
/** A finger that drifts further than this is scrolling, not holding. */
const SLOP_PX = 10;

/**
 * Ten digit keys plus Erase and Fire.
 *
 * The layout follows the width of the BOARD, not the window (a container
 * query in index.css): a narrow column gets 5+5 digits with a wide Erase /
 * Fire row beneath, a wide one gets the two action keys stacked in a sixth
 * column. The same component works in a phone portrait column, the right
 * half of a landscape phone and a desktop board without any breakpoints.
 *
 * Touch: a long press on a digit rules it out (or back in) instead of
 * placing it, so phone players can take notes without leaving the keypad.
 */
interface Props {
  isBlocked: (d: string) => boolean;
  ruledOut?: Record<string, boolean>;
  /** digits already in the composer: their keys sit pressed in */
  used?: string[];
  disabled?: boolean;
  canErase: boolean;
  canSubmit: boolean;
  submitLabel: string;
  onPlace: (d: string) => void;
  onErase: () => void;
  onSubmit: () => void;
  /** Long press on a digit. Leave out to turn the gesture off. */
  onRuleOut?: (d: string) => void;
}

export function Keypad({
  isBlocked, ruledOut, used = [], disabled, canErase, canSubmit, submitLabel,
  onPlace, onErase, onSubmit, onRuleOut,
}: Props) {
  const t = useT();
  const hold = useLongPress(onRuleOut);
  // the Fire key charges as the code fills: a quarter per digit
  const fill = Math.min(1, used.length / 4);

  return (
    <div className="keypad" role="group" aria-label={t("keypad")}>
      {ORDER.map((d) => {
        const inCode = !disabled && used.includes(d);
        return (
          <button
            key={d}
            type="button"
            className={`key ${ruledOut?.[d] ? "is-noted" : ""} ${inCode ? "is-used" : ""}`}
            disabled={disabled || isBlocked(d)}
            aria-label={ruledOut?.[d] ? t("key_ruled_out", { d }) : d}
            {...hold(d)}
            onClick={() => { if (!hold.consumeClick()) onPlace(d); }}
          >
            {d}
          </button>
        );
      })}
      <button type="button" className="btn-wood key-erase" disabled={disabled || !canErase} onClick={onErase}>
        <svg className="key-ico" viewBox="0 0 9 7" aria-hidden="true" shapeRendering="crispEdges" fill="currentColor">
          <path d="M3 0h6v7H3V6H2V5H1V4H0V3h1V2h1V1h1z" opacity=".35" />
          <path d="M4 2h1v1h1V2h1v1H6v1h1v1H6V4H5v1H4V4h1V3H4z" />
        </svg>
        <span>{t("erase")}</span>
      </button>
      <button type="button" className="btn key-fire" disabled={!canSubmit} onClick={onSubmit}>
        <span className="fire-fill" style={{ "--fill": fill } as CSSProperties} aria-hidden="true" />
        <span>{submitLabel}</span>
      </button>
    </div>
  );
}

/**
 * Touch and pen only: a mouse already has the notes pad and never needs a
 * hidden gesture. When the hold fires, the click that follows the lift is
 * swallowed so the digit is not also placed.
 */
function useLongPress(onHold?: (d: string) => void) {
  const press = useRef<{ timer: number; x: number; y: number; fired: boolean } | null>(null);
  const swallow = useRef(false);

  const cancel = () => {
    if (press.current) window.clearTimeout(press.current.timer);
    press.current = null;
  };
  useEffect(() => cancel, []);

  const bind = (d: string) => {
    if (!onHold) return {};
    return {
      onPointerDown: (e: PointerEvent) => {
        cancel();
        swallow.current = false;
        if (e.pointerType === "mouse") return;
        const timer = window.setTimeout(() => {
          if (!press.current) return;
          press.current.fired = true;
          swallow.current = true;
          navigator.vibrate?.(15);
          onHold(d);
        }, HOLD_MS);
        press.current = { timer, x: e.clientX, y: e.clientY, fired: false };
      },
      onPointerMove: (e: PointerEvent) => {
        const p = press.current;
        if (p && !p.fired && Math.hypot(e.clientX - p.x, e.clientY - p.y) > SLOP_PX) cancel();
      },
      onPointerUp: cancel,
      onPointerCancel: cancel,
      onPointerLeave: cancel,
      // the phone's own long-press menu would land on top of the key
      onContextMenu: (e: MouseEvent) => { if (press.current || swallow.current) e.preventDefault(); },
    };
  };

  /** True once, for the click that ends a long press. */
  bind.consumeClick = () => {
    const was = swallow.current;
    swallow.current = false;
    return was;
  };
  return bind;
}
