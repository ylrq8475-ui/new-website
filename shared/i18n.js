(() => {
  const routes = {
    index: { en: "index.html", zh: "index.html?lang=zh" },
    about: { en: "about.html", zh: "about.html?lang=zh" },
    products: { en: "products.html", zh: "products.html?lang=zh" },
    factory: { en: "factory.html", zh: "factory.html?lang=zh" },
    quality: { en: "quality.html", zh: "quality.html?lang=zh" },
    certificates: { en: "certificates.html", zh: "certificates.html?lang=zh" },
    contact: { en: "contact.html", zh: "contact.html?lang=zh" }
  };

  function getFileName() {
    const pathname = window.location.pathname;
    const filename = pathname.slice(pathname.lastIndexOf("/") + 1);
    return filename || "index.html";
  }

  function getQueryLang() {
    const value = new URLSearchParams(window.location.search).get("lang");
    if (!value) {
      return null;
    }

    const normalized = value.toLowerCase();
    if (normalized.startsWith("zh")) {
      return "zh";
    }

    if (normalized === "en") {
      return "en";
    }

    return null;
  }

  function getStoredLang() {
    try {
      const value = window.localStorage.getItem("ds-lang");
      return value === "zh" || value === "en" ? value : null;
    } catch {
      return null;
    }
  }

  function storeLang(lang) {
    try {
      window.localStorage.setItem("ds-lang", lang);
    } catch {}
  }

  function getCurrentRoute() {
    const filename = getFileName();

    for (const [routeKey, pair] of Object.entries(routes)) {
      if (filename === pair.en || filename === pair.zh.replace(/\?.*$/, "")) {
        return routeKey;
      }
    }

    return "index";
  }

  function getCurrentLang() {
    const queryLang = getQueryLang();
    if (queryLang) {
      return queryLang;
    }

    const filename = getFileName();
    if (filename.endsWith("-zh.html")) {
      return "zh";
    }

    const storedLang = getStoredLang();
    if (storedLang) {
      return storedLang;
    }

    return document.documentElement.lang.toLowerCase().startsWith("zh")
      ? "zh"
      : "en";
  }

  function getRouteHref(routeKey, lang) {
    const pair = routes[routeKey];
    if (!pair) {
      return "#";
    }

    return lang === "zh" ? pair.zh : pair.en;
  }

  function getValue(source, path) {
    return path.split(".").reduce((current, part) => {
      if (current && Object.prototype.hasOwnProperty.call(current, part)) {
        return current[part];
      }

      return undefined;
    }, source);
  }

  function applyText(lang) {
    const locale = window.DS_LOCALES?.[lang];
    if (!locale) {
      return;
    }

    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = getValue(locale, element.dataset.i18n);
      if (typeof value === "string") {
        element.textContent = value;
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((element) => {
      const value = getValue(locale, element.dataset.i18nHtml);
      if (typeof value === "string") {
        element.innerHTML = value;
      }
    });

    document.querySelectorAll("[data-i18n-screen-label]").forEach((element) => {
      const value = getValue(locale, element.dataset.i18nScreenLabel);
      if (typeof value === "string") {
        element.setAttribute("data-screen-label", value);
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const value = getValue(locale, element.dataset.i18nPlaceholder);
      if (typeof value === "string") {
        element.setAttribute("placeholder", value);
      }
    });
  }

  function applyRoutes(lang) {
    document.querySelectorAll("[data-route]").forEach((element) => {
      const routeKey = element.dataset.route;
      if (routeKey) {
        element.setAttribute("href", getRouteHref(routeKey, lang));
      }
    });
  }

  function updateActiveLinks() {
    const currentRoute = getCurrentRoute();
    document.querySelectorAll("nav.m a[data-route]").forEach((element) => {
      element.classList.toggle("act", element.dataset.route === currentRoute);
    });
  }

  function createLanguageNode(tag, text, lang) {
    const node = document.createElement(tag);
    node.textContent = text;
    node.lang = lang === "zh" ? "zh-CN" : "en";
    return node;
  }

  function renderLanguageSwitcher(lang) {
    const currentRoute = getCurrentRoute();
    const currentLabel = lang === "zh" ? "\u4e2d\u6587" : "EN";
    const nextLang = lang === "zh" ? "en" : "zh";
    const nextLabel = nextLang === "zh" ? "\u4e2d\u6587" : "EN";

    document.querySelectorAll(".term .lang").forEach((element) => {
      const current = createLanguageNode("span", currentLabel, lang);
      current.className = "curr";

      const link = createLanguageNode("a", nextLabel, nextLang);
      link.href = getRouteHref(currentRoute, nextLang);
      link.addEventListener("click", () => storeLang(nextLang));

      element.textContent = "";
      element.appendChild(current);
      element.appendChild(link);
      element.setAttribute(
        "aria-label",
        lang === "zh" ? "\u8bed\u8a00\u5207\u6362" : "Language switcher"
      );
    });
  }

  function applyLanguage(lang) {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    storeLang(lang);
    applyText(lang);
    applyRoutes(lang);
    renderLanguageSwitcher(lang);
    updateActiveLinks();
    document.dispatchEvent(
      new CustomEvent("ds:language-applied", {
        detail: { lang, route: getCurrentRoute() }
      })
    );
  }

  function init() {
    if (!window.DS_LOCALES) {
      return;
    }

    applyLanguage(getCurrentLang());
  }

  window.DS_I18N = {
    getCurrentLang,
    getCurrentRoute,
    getRouteHref,
    applyLanguage
  };

  document.addEventListener("DOMContentLoaded", init);
})();
