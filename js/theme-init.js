/* Applies the saved light/dark theme before the page paints (prevents a flash of the wrong theme). */
try {
    const savedTheme = localStorage.getItem("thommic-tech-theme-v3");
    if (savedTheme === "dark" || savedTheme === "light") {
        document.documentElement.dataset.theme = savedTheme;
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.content = savedTheme === "dark" ? "#071426" : "#ffffff";
    }
} catch (error) {
    /* Theme preference storage may be unavailable; keep the dark default. */
}
