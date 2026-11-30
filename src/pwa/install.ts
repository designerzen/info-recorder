interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function createAppInstall(target: Window = window) {
  let prompt: InstallPromptEvent | null = null;
  let busy = false;
  let error = "";
  const display = target.matchMedia?.("(display-mode: standalone)");
  let installed = display?.matches || Boolean((target.navigator as Navigator & { standalone?: boolean }).standalone);
  const listeners = new Set<() => void>();
  const notify = () => listeners.forEach(listener => listener());
  const onPrompt = (event: Event) => {
    event.preventDefault();
    prompt = event as InstallPromptEvent;
    error = "";
    notify();
  };
  const onInstalled = () => { installed = true; prompt = null; notify(); };
  const onDisplay = () => { installed = Boolean(display?.matches); notify(); };
  target.addEventListener("beforeinstallprompt", onPrompt);
  target.addEventListener("appinstalled", onInstalled);
  display?.addEventListener("change", onDisplay);
  return {
    get available() { return Boolean(prompt) && !installed; },
    get installed() { return installed; },
    get busy() { return busy; },
    get error() { return error; },
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    async install() {
      if (!prompt || installed || busy) return;
      const pending = prompt;
      // Each browser event can only be used once, including after dismissal.
      prompt = null;
      busy = true;
      error = "";
      notify();
      try {
        await pending.prompt();
        if ((await pending.userChoice).outcome === "accepted") installed = true;
      } catch {
        error = "Installation could not start. Try your browser’s install menu.";
      } finally { busy = false; notify(); }
    },
    dispose() {
      target.removeEventListener("beforeinstallprompt", onPrompt);
      target.removeEventListener("appinstalled", onInstalled);
      display?.removeEventListener("change", onDisplay);
      listeners.clear();
    }
  };
}

// Capture availability during bootstrap, before any settings or help panel opens.
export const appInstall = createAppInstall();
