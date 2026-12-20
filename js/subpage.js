/* Script shared by the hobby list pages (anime.html, movies.html, games.html).
   It mirrors the dark/light toggle in js/main.js and uses the same localStorage keys,
   so the theme chosen on the portfolio carries over to these pages and back. */
(() => {
  const themeButton = document.getElementById("theme-button")
  if (!themeButton) return

  const themeIcon = themeButton.querySelector("i") || themeButton
  const darkTheme = "dark-theme"
  const iconTheme = "fa-sun"

  // localStorage can throw (e.g. private browsing), so never let it break the page
  const readSetting = (key) => {
    try {
      return localStorage.getItem(key)
    } catch (e) {
      return null
    }
  }
  const saveSetting = (key, value) => {
    try {
      localStorage.setItem(key, value)
    } catch (e) {
      /* storage unavailable: the theme just won't persist */
    }
  }

  const isDark = () => document.body.classList.contains(darkTheme)
  // js/main.js stores the icon the button will show next (the moon while the theme is dark)
  const getCurrentIcon = () => (themeIcon.classList.contains(iconTheme) ? "fa-moon" : "fa-sun")
  const syncPressedState = () => themeButton.setAttribute("aria-pressed", String(isDark()))

  const selectedTheme = readSetting("selected-theme")
  const selectedIcon = readSetting("selected-icon")

  if (selectedTheme) {
    document.body.classList[selectedTheme === "dark" ? "add" : "remove"](darkTheme)
    themeIcon.classList[selectedIcon === "fa-moon" ? "add" : "remove"](iconTheme)
  }
  syncPressedState()

  themeButton.addEventListener("click", () => {
    document.body.classList.toggle(darkTheme)
    themeIcon.classList.toggle(iconTheme)
    syncPressedState()

    saveSetting("selected-theme", isDark() ? "dark" : "light")
    saveSetting("selected-icon", getCurrentIcon())
  })
})()
