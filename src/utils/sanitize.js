
export function sanitizeText(input, maxLen = 200) {
  if (typeof input !== 'string') return '';
 
  let s = input.replace(/[<>`]/g, '');
 
  s = s.replace(/[\u0000-\u001F\u007F]/g, '');
 
  if (s.length > maxLen) s = s.slice(0, maxLen);
  return s.trim();
}
