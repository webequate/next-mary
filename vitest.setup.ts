import "@testing-library/jest-dom/vitest";
import { createElement, useEffect, forwardRef, useImperativeHandle } from "react";
import { vi } from "vitest";

// next/font/google is a Next.js build-time API — stub it for all tests so any
// component that transitively imports lib/fonts.ts doesn't blow up in jsdom.
vi.mock("next/font/google", () => ({
  Belgrano: () => ({ className: "font-belgrano" }),
}));

// Render next/link as a plain <a> so tests don't need a router context.
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: {
    href: string;
    children: unknown;
    [k: string]: unknown;
  }) =>
    createElement(
      "a",
      { href, ...props },
      children as Parameters<typeof createElement>[2]
    ),
}));

// Default pathname — override per-test with vi.mocked(usePathname).mockReturnValue(...)
vi.mock("next/navigation", () => ({
  usePathname: vi.fn().mockReturnValue("/"),
  useRouter: vi.fn(() => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() })),
}));

// Stub the Turnstile widget: auto-succeeds on mount and re-succeeds on reset()
// (mirrors Cloudflare's "always pass" test site key, which re-verifies
// instantly) so form tests don't need a real challenge.
vi.mock("@marsidev/react-turnstile", () => ({
  Turnstile: forwardRef(
    (
      { onSuccess }: { onSuccess?: (token: string) => void },
      ref: React.Ref<{ reset: () => void }>
    ) => {
      useImperativeHandle(ref, () => ({
        reset: () => Promise.resolve().then(() => onSuccess?.("test-token")),
      }));
      useEffect(() => {
        onSuccess?.("test-token");
      }, [onSuccess]);
      return createElement("div", { "data-testid": "turnstile-widget" });
    }
  ),
}));
