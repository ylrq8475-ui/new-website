(() => {
  const pageMap = {
    "index.html": { en: "index.html", zh: "index.html?lang=zh" },
    "about.html": { en: "about.html", zh: "about.html?lang=zh" },
    "products.html": { en: "products.html", zh: "products.html?lang=zh" },
    "factory.html": { en: "factory.html", zh: "factory.html?lang=zh" },
    "quality.html": { en: "quality.html", zh: "quality.html?lang=zh" },
    "certificates.html": { en: "certificates.html", zh: "certificates.html?lang=zh" },
    "contact.html": { en: "contact.html", zh: "contact.html?lang=zh" }
  };

  function getCurrentFile() {
    const pathname = window.location.pathname;
    const filename = pathname.slice(pathname.lastIndexOf("/") + 1);
    return filename || "index.html";
  }

  function getPagePair(filename) {
    if (pageMap[filename]) {
      return pageMap[filename];
    }

    if (filename.endsWith("-zh.html")) {
      const englishFilename = filename.replace("-zh.html", ".html");
      return pageMap[englishFilename] || null;
    }

    return null;
  }

  function getCurrentLang(filename) {
    const queryLang = new URLSearchParams(window.location.search).get("lang");

    if (queryLang) {
      const normalized = queryLang.toLowerCase();
      if (normalized.startsWith("zh")) {
        return "zh";
      }

      if (normalized === "en") {
        return "en";
      }
    }

    return filename.endsWith("-zh.html") ? "zh" : "en";
  }

  function createCurrentLabel(text, lang) {
    const label = document.createElement("span");
    label.className = "curr";
    label.textContent = text;
    label.lang = lang;
    return label;
  }

  function createLanguageLink(href, text, lang) {
    const link = document.createElement("a");
    link.href = href;
    link.textContent = text;
    link.lang = lang;
    return link;
  }

  function renderSwitcher(element, currentLang, pair) {
    element.textContent = "";

    if (currentLang === "zh") {
      element.appendChild(createLanguageLink(pair.en, "EN", "en"));
      element.appendChild(createCurrentLabel("\u4e2d\u6587", "zh-CN"));
      return;
    }

    element.appendChild(createCurrentLabel("EN", "en"));
    element.appendChild(createLanguageLink(pair.zh, "\u4e2d\u6587", "zh-CN"));
  }

  const currentFile = getCurrentFile();
  const currentLang = getCurrentLang(currentFile);
  const pair = getPagePair(currentFile);

  if (!pair) {
    return;
  }

  document.querySelectorAll(".term .lang").forEach((element) => {
    renderSwitcher(element, currentLang, pair);
    element.setAttribute("aria-label", "Language switcher");
  });
})();
