const obsidian = require("obsidian");

// 界面语言跟随 Obsidian：中文（含繁体）显示中文，其他语言显示英文；读不到（测试）时用中文。
const UI_ZH = (() => {
  try {
    if (typeof obsidian.getLanguage === "function") return /^zh\b/i.test(obsidian.getLanguage() || "en");
    return /^zh\b/i.test(window.localStorage.getItem("language") || "en");
  } catch (_) {
    return true;
  }
})();

export const t = (zh, en) => (UI_ZH ? zh : en);
