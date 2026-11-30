import { describe, expect, it, vi } from "vitest";
import { createAppInstall } from "../../src/pwa/install";

function offer(outcome: "accepted" | "dismissed" = "accepted") {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  const prompt = vi.fn().mockResolvedValue(undefined);
  Object.assign(event, { prompt, userChoice: Promise.resolve({ outcome }) });
  window.dispatchEvent(event);
  return { event, prompt };
}

describe("PWA installation", () => {
  it("captures the browser offer and consumes it only once", async () => {
    const install = createAppInstall();
    try {
      expect(install.available).toBe(false);
      const { event, prompt } = offer();
      expect(event.defaultPrevented).toBe(true);
      expect(install.available).toBe(true);
      await Promise.all([install.install(), install.install()]);
      expect(prompt).toHaveBeenCalledTimes(1);
      expect(install.installed).toBe(true);
      expect(install.available).toBe(false);
      expect(install.busy).toBe(false);
    } finally { install.dispose(); }
  });

  it("allows a fresh offer after dismissal and observes installation through browser UI", async () => {
    const install = createAppInstall();
    try {
      offer("dismissed");
      await install.install();
      expect(install.installed).toBe(false);
      expect(install.available).toBe(false);
      offer();
      expect(install.available).toBe(true);
      window.dispatchEvent(new Event("appinstalled"));
      expect(install.available).toBe(false);
      expect(install.installed).toBe(true);
    } finally { install.dispose(); }
  });

  it("recovers from a rejected prompt without an unhandled error", async () => {
    const install = createAppInstall();
    try {
      const { prompt } = offer();
      prompt.mockRejectedValue(new Error("Unavailable"));
      await install.install();
      expect(install.busy).toBe(false);
      expect(install.error).toContain("browser’s install menu");
      expect(install.installed).toBe(false);
    } finally { install.dispose(); }
  });
});
