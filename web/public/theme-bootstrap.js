/* R001: a same-origin, CSP-compatible first-paint bootstrap.
 * Keep the preference key and canvas values aligned with src/theme.ts.
 * No applicant data, network requests or storage writes. */
(() => {
  let theme = "light";
  try {
    const saved = window.localStorage.getItem("smartploy-ui-theme-v1");
    if (saved === "dark" || saved === "light") theme = saved;
  } catch {}
  const root = document.documentElement;
  const canvas = theme === "dark" ? "#090909" : "#ffffff";
  root.dataset.smartployTheme = theme;
  root.style.colorScheme = theme;
  root.style.backgroundColor = canvas;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", canvas);
})();
