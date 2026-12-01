(() => {
  try {
    const saved = localStorage.getItem("lp-conf-theme");
    const theme =
      saved === "dark" || saved === "light"
        ? saved
        : window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    }
  } catch {}
})();
