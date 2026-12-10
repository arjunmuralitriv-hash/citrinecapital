"use client";
// Small, interruptible feedback animations (Web Animations API): a new call cancels the one still running on that element,
// so people can change their mind mid-move. None of them run under reduced motion.
const calm = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

function run(el: Element | null | undefined, frames: Keyframe[], ms: number, easing = ease) {
  if (!el || calm()) return;
  el.getAnimations().forEach((a) => a.id === "feedback" && a.cancel());
  const a = el.animate(frames, { duration: ms, easing });
  a.id = "feedback";
}

/** Something is wrong: the whole card shakes once, big at first and settling (exaggeration, follow through). */
export const shake = (el?: Element | null) =>
  run(el, [{ transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(7px)" }, { transform: "translateX(-4px)" }, { transform: "translateX(2px)" }, { transform: "none" }], 380, "ease-out");

/** It worked: a soft ring breathes out from the element once. */
export const pulse = (el?: Element | null) =>
  run(el, [{ boxShadow: "0 0 0 0 rgb(29 29 31 / 0.22)" }, { boxShadow: "0 0 0 14px rgb(29 29 31 / 0)" }], 650);

/** The Buy / Lease thumb: stretches along its path and settles, like a drop of glass sliding (squash and stretch). */
export const stretch = (el?: Element | null) =>
  run(el, [{ scale: "1 1" }, { scale: "1.16 0.9", offset: 0.35 }, { scale: "0.97 1.03", offset: 0.72 }, { scale: "1 1" }], 480);

/** The heart: a tiny wind-up, a squash past full size, then it settles (anticipation, squash and stretch, follow through). */
export const squish = (el?: Element | null, on = true) =>
  run(el, on
    ? [{ transform: "scale(1)" }, { transform: "scale(0.82, 0.88)", offset: 0.18 }, { transform: "scale(1.16, 1.1)", offset: 0.5 }, { transform: "scale(0.97)", offset: 0.78 }, { transform: "scale(1)" }]
    : [{ transform: "scale(1)" }, { transform: "scale(0.88)", offset: 0.4 }, { transform: "scale(1)" }], on ? 380 : 220, ease);
