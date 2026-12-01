import { h, defineElement, patch } from "../ui/dom";
import { appInstall } from "../pwa/install";

export const InstallApp = defineElement<Record<string, never>>("wt-install-app", (_props, host) => {
  function render() {
    if (!["http:", "https:"].includes(location.protocol) || appInstall.installed) {
      patch(host, null);
      return;
    }
    patch(host, <div className="offline-model">
      <p className="settings-hint">Install Word-Trail to open it from your home screen or desktop. After the first download, the app and downloaded models work offline.</p>
      {appInstall.available || appInstall.busy
        ? <button type="button" disabled={appInstall.busy} onClick={() => void appInstall.install()}>{appInstall.busy ? "Installing…" : "Install Word-Trail"}</button>
        : <p className="settings-hint">Use your browser’s Install app menu. On iPhone or iPad, open in Safari, tap Share, then Add to Home Screen.</p>}
      {appInstall.error ? <p role="status">{appInstall.error}</p> : null}
    </div>);
  }
  const unsubscribe = appInstall.subscribe(render);
  render();
  return { update: render, dispose: unsubscribe };
});
