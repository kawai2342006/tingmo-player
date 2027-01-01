// The English vocal is already the wanted text. Keep its original punctuation,
// capitalization and spacing. Mixed-language cues remain translation candidates.
export function keepOriginal(text){
  return typeof text==='string' && !!text.trim() &&
    !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(text) &&
    !/[^\p{Script=Latin}\p{M}\p{N}\p{Z}\p{P}\p{S}\s]/u.test(text)
}
export function vocalTextForDisplay(original,translation){
  if(keepOriginal(original))return original
  return translation
}
