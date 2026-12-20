(() => {
  const root = document.documentElement;

  function applyTheme(theme) {
    const icon = document.getElementById("themeIcon");
    const label = document.getElementById("themeLabel");
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (icon) icon.textContent = "☀️";
      if (label) label.textContent = "ライト";
    } else {
      root.removeAttribute("data-theme");
      if (icon) icon.textContent = "🌙";
      if (label) label.textContent = "ダーク";
    }
  }

  function getSavedTheme() {
    return (
      localStorage.getItem("theme") ||
      (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
    );
  }

  function bindThemeToggle() {
    const toggle = document.getElementById("themeToggle");
    applyTheme(getSavedTheme());
    if (!toggle || toggle.dataset.bound === "1") return;
    toggle.dataset.bound = "1";
    toggle.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      localStorage.setItem("theme", next);
    });
  }

  function highlightCurrentNav() {
    const current = (location.pathname.split("/").pop() || "index.html").toLowerCase();
    document.querySelectorAll("#site-header nav a").forEach((a) => {
      const href = (a.getAttribute("href") || "").split("#")[0].toLowerCase();
      if (href && href === current) {
        a.setAttribute("aria-current", "page");
      }
    });
  }

  async function injectPartial(mountId, url) {
    const mount = document.getElementById(mountId);
    if (!mount) return;
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      mount.innerHTML = await res.text();
    } catch {
      // 読み込み失敗時もページ全体は落とさない
    }
  }

  async function loadLayout() {
    await Promise.all([
      injectPartial("site-header", "./partials/header.html"),
      injectPartial("site-footer", "./partials/footer.html"),
    ]);
    highlightCurrentNav();
    bindThemeToggle();
  }

  applyTheme(getSavedTheme());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadLayout);
  } else {
    loadLayout();
  }
})();