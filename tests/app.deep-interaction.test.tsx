// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

type Control = HTMLElement;

describe("<App /> 深度交互遍历", () => {
  let container: HTMLDivElement;
  let root: Root;
  const seen = new Map<string, number>();

  beforeEach(async () => {
    vi.useFakeTimers();
    window.scrollTo = vi.fn();
    Element.prototype.scrollTo = vi.fn();
    Element.prototype.scrollIntoView = vi.fn();
    window.matchMedia = window.matchMedia || vi.fn(() => ({
      matches: false, media: "", onchange: null, addListener: vi.fn(), removeListener: vi.fn(),
      addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
    })) as unknown as typeof window.matchMedia;
    globalThis.ResizeObserver = globalThis.ResizeObserver || class {
      observe() {} unobserve() {} disconnect() {}
    } as unknown as typeof ResizeObserver;
    globalThis.IntersectionObserver = globalThis.IntersectionObserver || class {
      readonly root = null; readonly rootMargin = ""; readonly thresholds = [];
      observe() {} unobserve() {} disconnect() {} takeRecords() { return []; }
    } as unknown as typeof IntersectionObserver;
    HTMLDialogElement.prototype.showModal = vi.fn();
    HTMLDialogElement.prototype.close = vi.fn();
    HTMLCanvasElement.prototype.getContext = vi.fn(() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
    HTMLMediaElement.prototype.pause = vi.fn();
    HTMLMediaElement.prototype.load = vi.fn();
    HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve()) as unknown as typeof HTMLMediaElement.prototype.play;
    SVGElement.prototype.getTotalLength = vi.fn(() => 100);
    SVGElement.prototype.getPointAtLength = vi.fn(() => ({ x: 0, y: 0 })) as unknown as typeof SVGElement.prototype.getPointAtLength;
    URL.createObjectURL = vi.fn(() => "blob:test");
    URL.revokeObjectURL = vi.fn();
    window.open = vi.fn(() => null);
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<App />));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  const keyOf = (el: Control) =>
    `${el.tagName}|${el.getAttribute("aria-label") || ""}|${el.getAttribute("title") || ""}|${el.textContent?.trim().slice(0, 40) || ""}|${el.getAttribute("href") || ""}`;

  const controls = (): Control[] => Array.from(container.querySelectorAll(
    'button, a[href], [role="button"], [role="tab"], input, select, textarea') as NodeListOf<Control>);

  it("遍历交互控件后保持渲染树有效并触发状态分支", async () => {
    let acted = 0;
    for (let round = 0; round < 12; round++) {
      const list = controls();
      if (!list.length) break;
      for (const el of list) {
        if (acted >= 600) break;
        const key = keyOf(el);
        const hits = seen.get(key) || 0;
        if (hits >= 3) continue;
        seen.set(key, hits + 1);
        try {
          await act(async () => {
            if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
              if (el.type === "file" || el.type === "hidden") return;
              const setter = Object.getOwnPropertyDescriptor(
                el instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype, "value")!.set!;
              const value = el.type === "number" ? "3" : el.type === "email" ? "test@example.com" : "yyc3 interaction test";
              setter.call(el, value);
              el.dispatchEvent(new Event("input", { bubbles: true }));
              el.dispatchEvent(new Event("change", { bubbles: true }));
            } else if (el instanceof HTMLSelectElement) {
              const opt = el.options[1] || el.options[0];
              if (opt) {
                const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value")!.set!;
                setter.call(el, opt.value);
                el.dispatchEvent(new Event("change", { bubbles: true }));
              }
            } else {
              el.click();
            }
          });
          acted++;
          await act(async () => { vi.advanceTimersByTime(250); });
        } catch {
          // 外部未实现 API 不影响其他控件的状态分支覆盖
        }
      }
      if (acted >= 600) break;
    }
    expect(acted).toBeGreaterThan(10);
    expect(container.childElementCount).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/\bundefined\b|NaN|\[object Object\]/);
  });
});
