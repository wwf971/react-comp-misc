// The fonts of Chinese, Japanese and Korean characters, by language (README.md#the-language-shown). A
// Chinese text set in a Japanese font is a text of two fonts: the characters Japanese has come from it,
// those it lacks (the simplified 编 辑 请 关 闭 该) from another, of other strokes and weight, and the
// line looks patched; a Japanese text in a Chinese font takes Chinese shapes of the kanji. So whatever
// draws such characters names the fonts of their own language first: the theme (themeLanguageSet), and
// an app drawing outside it (an SVG, a canvas). Pure: no page needed.

// the fonts of each, in a CSS list: macOS first, then Windows, then the Noto fonts of Linux
export const CJK_FONT_BY_LANGUAGE = {
  ja: "'Hiragino Sans', 'Yu Gothic UI', 'Meiryo UI', 'Noto Sans JP'",
  zh: "'PingFang SC', 'Microsoft YaHei UI', 'Microsoft YaHei', 'Noto Sans SC'",
  'zh-Hant': "'PingFang TC', 'Microsoft JhengHei UI', 'Microsoft JhengHei', 'Noto Sans TC'",
  ko: "'Apple SD Gothic Neo', 'Malgun Gothic', 'Noto Sans KR'",
};

// the key of CJK_FONT_BY_LANGUAGE a language code falls under (en, ja-JP, zh, zh-TW, zh-Hant, ko): '' for none
export function cjkLanguageOf(code) {
  const said = String(code ?? '').trim().toLowerCase();
  if (said.startsWith('zh')) return /tw|hk|mo|hant/.test(said) ? 'zh-Hant' : 'zh';
  if (said.startsWith('ja')) return 'ja';
  if (said.startsWith('ko')) return 'ko';
  return '';
}
