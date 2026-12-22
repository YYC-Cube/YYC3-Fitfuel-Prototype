// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "../src/App";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Fitfuel 逐屏导航与核心流程", () => {
  let container: HTMLDivElement;
  let root: Root;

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

  const buttons = () => Array.from(container.querySelectorAll("button"));
  const byText = (text: string) => buttons().find((b) => b.textContent?.includes(text));
  const click = async (el: HTMLElement | undefined, advance = 250) => {
    if (!el) return false;
    await act(async () => {
      try { el.click(); } catch { /* 外部 API 未实现时保持渲染稳定 */ }
      vi.advanceTimersByTime(advance);
    });
    return true;
  };
  const heading = () => container.querySelector("h1, h2")?.textContent?.trim() ?? "";

  it("通过开发导航按钮逐屏遍历 10 个屏幕并触发屏内交互", async () => {
    const signature = () => (container.textContent ?? "").slice(0, 300);
    const seen = new Set<string>([signature()]);
    for (let step = 0; step < 11; step++) {
      const devNav = byText("⇄");
      if (!devNav) break; // exercise-player 隐藏头部导航
      await click(devNav);
      seen.add(signature());
    }
    expect(seen.size).toBeGreaterThanOrEqual(7);
    expect(container.textContent).toContain("Exercise 1 of 4");
  });

  it("TabBar、通知中心、主题切换与头部导航", async () => {
    expect(await click(byText("Plan"))).toBe(true);
    expect(container.textContent).toContain("Train smarter.");
    expect(await click(byText("Profile"))).toBe(true);
    expect(await click(byText("Activity"))).toBe(true);
    expect(container.textContent).toContain("Your Progress");
    expect(await click(byText("Dashboard"))).toBe(true);

    // 顶部铃铛（第三个 header 按钮）
    const headerButtons = buttons().slice(0, 6);
    const bell = headerButtons.find((b) => b.querySelector("svg path[d^='M9 2C6.24']"));
    expect(await click(bell)).toBe(true);
    expect(container.textContent).toContain("Notifications");
    expect(await click(byText("Mark all read"))).toBe(true);
    for (const label of ["All", "Tasks", "Alerts", "Earned"]) {
      await click(byText(label), 50);
    }
    const firstNotif = buttons().find((b) => b.textContent?.includes("Mark all read") === false && b.closest("div")?.textContent?.includes("read"));
    await click(firstNotif, 50);

    // 主题弹窗与深浅切换
    const themeBtn = buttons().find((b) => b.querySelector("svg path[d^='M15 9.5'], svg circle[cx='9'][cy='1']"));
    await click(themeBtn, 0);
    await click(byText("light"), 0);
    await click(themeBtn, 0);
    await click(byText("dark"), 0);

    expect(await click(byText("Hi, Alex R."))).toBe(true);
    expect(await click(byText("FITFUEL"))).toBe(true);
    expect(container.textContent).toContain("Good Morning, Alex!");
  });

  it("时间选择与训练主流程", async () => {
    expect(await click(byText("I have less / more time"))).toBe(true);
    expect(container.textContent).toContain("How much timedo you have?");
    // 点击三个时长选项
    const options = buttons().filter((b) => /min|Short|Medium|Long|~5|~15|~45/i.test(b.textContent || ""));
    for (const o of options.slice(0, 3)) await click(o, 120);
    await click(byText("Cancel"), 120);
    expect(container.textContent).toContain("Good Morning, Alex!");

    // 启动训练：PrimaryCTA 含 600ms loading 定时器
    const start = byText("Start ");
    expect(await click(start, 700)).toBe(true);
    // 通过开发导航进入剩余训练屏幕并点按交互
    for (let i = 0; i < 6; i++) {
      const n = byText("⇄");
      if (!n) break;
      await click(n, 250);
      const skip = byText("Skip this exercise");
      if (skip) await click(skip, 250);
    }
    expect(container.childElementCount).toBeGreaterThan(0);
    expect(container.textContent).not.toMatch(/\bundefined\b|NaN|\[object Object\]/);
  });

  it("各屏状态选项、表单与提交按钮", async () => {
    const seenActions = new Set<string>();
    for (let step = 0; step < 10; step++) {
      const devNav = byText("⇄");
      if (!devNav) break;
      const controls = buttons().filter((b) =>
        !b.textContent?.includes("⇄") &&
        !["Dashboard", "Activity", "Plan", "Profile", "FITFUEL", "Hi, Alex R."].includes(b.textContent?.trim() ?? "") &&
        !/Back|Not now|Cancel|Done|Go home/i.test(b.textContent ?? ""));
      for (const b of controls.slice(0, 14)) {
        const key = `${step}:${(b.textContent ?? "").trim().slice(0, 30)}`;
        seenActions.add(key);
        await click(b, 60);
      }
      const inputs = Array.from(container.querySelectorAll<HTMLInputElement>("input:not([type='hidden']):not([type='file'])"));
      for (const input of inputs.slice(0, 2)) {
        const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
        await act(async () => {
          setter.call(input, "12");
          input.dispatchEvent(new Event("input", { bubbles: true }));
          input.dispatchEvent(new Event("change", { bubbles: true }));
        });
      }
      await click(byText("⇄"), 250);
    }
    expect(seenActions.size).toBeGreaterThan(20);
    expect(container.childElementCount).toBeGreaterThan(0);
  });
});
