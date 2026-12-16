// Escolhe qual loja destacar a partir do navegador. Só decide um estilo: nada é gravado nem enviado (ADR-0013).
/** @returns {"ios" | "android" | null} */
export function storeForDevice(userAgent, maxTouchPoints = 0) {
  const ua = String(userAgent || "");
  if (/android/i.test(ua)) return "android";
  if (/iphone|ipad|ipod/i.test(ua)) return "ios";
  // iPad com "pedir site para computador" se apresenta como Mac, mas tem tela de toque.
  if (/macintosh/i.test(ua) && maxTouchPoints > 1) return "ios";
  return null;
}
