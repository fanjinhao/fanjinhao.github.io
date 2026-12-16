// The English markup is also the fallback when scripts or local storage are unavailable.
const languageButton = document.querySelector('#language');
const translations = [];
for (const attribute of ['text', 'aria-label', 'placeholder', 'content']) {
  const key = attribute === 'text' ? 'data-zh' : 'data-zh-' + attribute;
  for (const node of document.querySelectorAll('[' + key + ']')) {
    const english = attribute === 'text' ? node.textContent : node.getAttribute(attribute);
    const chinese = node.getAttribute(key);
    translations.push(useChinese => {
      const value = useChinese ? chinese : english;
      if (attribute === 'text') node.textContent = value;
      else node.setAttribute(attribute, value);
    });
  }
}

function inChinese() {
  return document.documentElement.lang === 'zh-CN';
}

function setLanguage(useChinese) {
  document.documentElement.lang = useChinese ? 'zh-CN' : 'en';
  for (const translate of translations) translate(useChinese);
  languageButton.textContent = useChinese ? 'EN' : '中文';
  languageButton.lang = useChinese ? 'en' : 'zh-CN';
  languageButton.setAttribute('aria-label', useChinese ? 'Switch to English' : '切换为中文');
  document.dispatchEvent(new Event('languageupdated'));
}

let preferredLanguage;
try {
  preferredLanguage = localStorage.getItem('starryx.language');
} catch {
  // Private browsing can restrict storage. The switch still works on this page.
}
setLanguage(preferredLanguage === 'zh-CN');
languageButton.hidden = false;
languageButton.addEventListener('click', () => {
  setLanguage(!inChinese());
  try {
    localStorage.setItem('starryx.language', document.documentElement.lang);
  } catch {
    // Keep the current selection in memory.
  }
});
