/**
 * Inline script, in the HTML itself: if one of the page's script files fails
 * to load (a dropped connection, a visit in the moment a new version goes
 * live), React never starts and the page stays a still picture. This reloads
 * it, once: only before the page has started, only when the server answers
 * again, and never twice within five minutes (or where the browser gives no
 * storage to remember that in). Inline because it has to work when the script
 * files don't.
 */
const SCRIPT = `(function () {
  var KEY = "boot-recovery", busy = false;
  addEventListener("error", function (e) {
    var el = e.target;
    if (busy || !el || el.tagName !== "SCRIPT" || el.noModule) return;
    if (el.src.indexOf(location.origin + "/_next/static/") !== 0) return;
    if (document.documentElement.dataset.motion) return;
    try {
      if (Date.now() - Number(sessionStorage.getItem(KEY)) < 300000) return;
      sessionStorage.setItem(KEY, String(Date.now()));
    } catch (_) { return; }
    busy = true;
    var fresh = { cache: "reload" };
    setTimeout(function () {
      fetch(el.src, fresh).catch(function () {}).then(function () {
        return fetch(location.href, fresh);
      }).then(function (r) { if (r.ok) location.reload(); }).catch(function () {});
    }, 1000);
  }, true);
})();`;

export function BootRecovery() {
  return <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />;
}
