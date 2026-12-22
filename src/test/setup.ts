import "@testing-library/jest-dom/vitest";

// jsdom does not implement PointerEvent, which @base-ui/react uses for switch/button interactions.
if (typeof window !== "undefined" && typeof window.PointerEvent === "undefined") {
  window.PointerEvent = window.MouseEvent as unknown as typeof PointerEvent;
}
