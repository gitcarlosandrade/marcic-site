// Contato por WhatsApp: número em dígitos (DDI+DDD+número) vira link `wa.me` com a mensagem inicial já escrita.
// O texto vai só na URL de quem clica; o site não recebe nem mede o que a pessoa escreve depois.
import type { SiteConfig } from "../config.ts";
import type { Lang } from "../i18n/lang.ts";
import { ui } from "../i18n/ui.ts";

/** Link `https://wa.me/<número>?text=<mensagem>`; `topic` é o assunto da página (serviço, caso) e entra depois da saudação. */
export function whatsappLink(site: SiteConfig, lang: Lang, topic?: string): string {
  const t = ui[lang];
  const text = topic ? `${t.whatsappGreeting.replace("{site}", site.name)} ${topic}` : t.whatsappDefault.replace("{site}", site.name);
  return `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
}

/** "5511974344993" -> "+55 11 97434-4993" (celular brasileiro); outros formatos voltam com "+" na frente. */
export function whatsappDisplay(number: string): string {
  const m = /^(\d{2})(\d{2})(\d{5})(\d{4})$/.exec(number);
  return m ? `+${m[1]} ${m[2]} ${m[3]}-${m[4]}` : `+${number}`;
}
