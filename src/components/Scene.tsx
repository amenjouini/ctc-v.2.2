import { useEffect, useMemo, useRef } from "react";
import type { Theme } from "@/hooks/useTheme";
import { usePixelScale } from "@/scene/kit";
import { Beach, Dusk, Halloween, Snow } from "@/themes/classic/scenes";
import { Autumn, Christmas, Panda, Sakura, Scary } from "@/themes/main/scenes";

/* ============================================================
   The scene behind the game: the place for the current theme, drawn
   from the scene kit (src/scene/kit.tsx). The main pack lives in
   src/themes/main, the classic pack in src/themes/classic.
   ============================================================ */

const PLACES: Record<Theme, (p: { P: number }) => JSX.Element> = {
  scary: Scary, christmas: Christmas, sakura: Sakura, autumn: Autumn, panda: Panda,
  dusk: Dusk, beach: Beach, snow: Snow, halloween: Halloween,
};

export function Scene({ theme }: { theme: Theme }) {
  const P = usePixelScale();
  const ref = useRef<HTMLDivElement>(null);

  // On a desktop the layers lean a little towards the mouse: the far
  // hills barely, the ground most, which is what makes them read as
  // distances. Nothing moves on touch screens or with reduced motion.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const onMove = (e: PointerEvent) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        el.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  const Place = PLACES[theme];
  return (
    <div ref={ref} className="scene" aria-hidden="true">
      <Place P={P} />
    </div>
  );
}

/** What drifts down in each place, as a 9x9 pixel sprite. */
const FALLING: Partial<Record<Theme, JSX.Element>> = {
  autumn: (
    <>
      <rect x="2" y="1" width="5" height="1" fill="#c9531f" />
      <rect x="1" y="2" width="7" height="3" fill="#d4622a" />
      <rect x="2" y="5" width="5" height="1" fill="#b34521" />
      <rect x="4" y="2" width="1" height="6" fill="#7a3414" />
    </>
  ),
  // a cherry petal
  sakura: (
    <>
      <rect x="3" y="1" width="3" height="1" fill="#ffd6e4" />
      <rect x="2" y="2" width="5" height="3" fill="#ffb0cc" />
      <rect x="3" y="5" width="3" height="1" fill="#f08ab0" />
      <rect x="4" y="2" width="1" height="1" fill="#ffffff" />
    </>
  ),
  // a bamboo leaf
  panda: (
    <>
      <rect x="1" y="3" width="2" height="1" fill="#5aa04a" />
      <rect x="2" y="2" width="5" height="2" fill="#7ac85a" />
      <rect x="6" y="1" width="2" height="1" fill="#7ac85a" />
      <rect x="2" y="4" width="4" height="1" fill="#3e7a36" />
    </>
  ),
};

/** Falling snow / leaves / petals. Two nested elements per particle: the outer drives
 *  the fall path, the inner spins — one element cannot own two transforms. */
export function Weather({ theme }: { theme: Theme }) {
  const bits = useMemo(() => {
    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    if (theme === "snow" || theme === "christmas") {
      return Array.from({ length: 46 }, (_, i) => ({
        id: i, left: rand(-2, 100), dur: rand(7, 16), delay: -rand(0, 16),
        size: Math.round(rand(2, 5)), spin: rand(2, 4.5), op: rand(0.55, 1),
      }));
    }
    if (theme === "autumn" || theme === "sakura" || theme === "panda") {
      return Array.from({ length: theme === "sakura" ? 26 : theme === "panda" ? 12 : 20 }, (_, i) => ({
        id: i, left: rand(-2, 100), dur: rand(9, 19), delay: -rand(0, 19),
        size: Math.round(theme === "sakura" ? rand(8, 13) : rand(11, 20)), spin: rand(1.8, 4.2), op: 1,
      }));
    }
    return [];
  }, [theme]);

  if (!bits.length) return null;

  return (
    <div className="weather" aria-hidden="true">
      {bits.map((b) =>
        theme === "snow" || theme === "christmas" ? (
          <span key={b.id} className="flake"
            style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
            <i style={{ width: b.size, height: b.size, animationDuration: `${b.spin}s`, opacity: b.op }} />
          </span>
        ) : (
          <span key={b.id} className="leaf"
            style={{ left: `${b.left}vw`, animationDuration: `${b.dur}s`, animationDelay: `${b.delay}s` }}>
            <i style={{ animationDuration: `${b.spin}s` }}>
              <svg width={b.size} height={b.size} viewBox="0 0 9 9">{FALLING[theme] ?? FALLING.autumn}</svg>
            </i>
          </span>
        ),
      )}
    </div>
  );
}
