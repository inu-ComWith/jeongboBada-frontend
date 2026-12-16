// 일반 글자 검색 및 초성 검색

const CHOSUNG = [
  "ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ",
  "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ",
];
const CHOSUNG_SET = new Set(CHOSUNG);

const HANGUL_START = 0xac00; // "가" 유니코드
const HANGUL_END = 0xd7a3; // "힣"의 유니코드
const SYLLABLES_PER_CHOSUNG = 21 * 28; // 중성 21개 × 종성 28개

function getChosung(char) {
  const code = char.charCodeAt(0);
  if (code < HANGUL_START || code > HANGUL_END) return null;
  return CHOSUNG[Math.floor((code - HANGUL_START) / SYLLABLES_PER_CHOSUNG)];
}

function charMatches(queryChar, targetChar) {
  if (CHOSUNG_SET.has(queryChar)) {
    return queryChar === targetChar || queryChar === getChosung(targetChar);
  }
  return queryChar === targetChar;
}

export function matchesHangul(target, query) {
  const t = target.toLowerCase().replace(/\s+/g, "");
  const q = query.toLowerCase().replace(/\s+/g, "");
  if (!q) return true;

  for (let start = 0; start + q.length <= t.length; start++) {
    let ok = true;
    for (let i = 0; i < q.length; i++) {
      if (!charMatches(q[i], t[start + i])) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}
