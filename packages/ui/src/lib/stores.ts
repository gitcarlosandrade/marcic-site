// Dados e regras das lojas de aplicativo (ADR-0013). Puro e testável sem o Astro.
import type { Lang } from "../i18n/lang.ts";

export type StoreId = "ios" | "android";
export type StoreState = "coming-soon" | "available";

/** Só estes endereços são aceitos como destino de loja: nenhuma URL arbitrária chega ao botão. */
const HOSTS: Record<StoreId, string> = { ios: "apps.apple.com", android: "play.google.com" };
const STORE_IDS: StoreId[] = ["ios", "android"];

/** Vídeo do próprio site (ADR-0013): caminhos dentro de /video/, nunca um endereço externo. */
export interface VideoData { mp4: string; webm?: string; poster: string; width: number; height: number }

export interface GameData {
  state: StoreState;
  /** AAAA-MM-DD, no fuso UTC (sem horário, para o build ser determinístico). */
  launchDate: string;
  stores: Partial<Record<StoreId, string>>;
  video?: VideoData;
}

const VIDEO_PATH = /^\/video\/[a-z0-9][a-z0-9._-]*\.(mp4|webm|webp|jpg)$/;

function parseVideo(raw: unknown): VideoData {
  if (typeof raw !== "object" || raw === null) throw new Error('Dados do jogo: "video" precisa ser um objeto.');
  const v = raw as Record<string, unknown>;
  for (const key of ["mp4", "webm", "poster"] as const) {
    const value = v[key];
    if (value === undefined && key === "webm") continue;
    if (typeof value !== "string" || !VIDEO_PATH.test(value)) {
      throw new Error(`Dados do jogo: "video.${key}" precisa ser um arquivo em /video/ (sem endereço externo).`);
    }
  }
  const { width, height } = v;
  if (!Number.isInteger(width) || !Number.isInteger(height) || (width as number) <= 0 || (height as number) <= 0) {
    throw new Error('Dados do jogo: "video.width" e "video.height" precisam ser inteiros positivos.');
  }
  return { mp4: v.mp4 as string, webm: v.webm as string | undefined, poster: v.poster as string, width: width as number, height: height as number };
}

export function isAllowedStoreUrl(store: StoreId, url: string): boolean {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return false;
  }
  return u.protocol === "https:" && u.hostname === HOSTS[store] && u.username === "" && u.password === "";
}

/** Valida o arquivo de dados do jogo; qualquer defeito derruba o build (nada de botão apontando para lugar errado). */
export function parseGameData(raw: unknown): GameData {
  if (typeof raw !== "object" || raw === null) throw new Error("Dados do jogo: esperado um objeto.");
  const r = raw as Record<string, unknown>;
  if (r.state !== "coming-soon" && r.state !== "available") throw new Error('Dados do jogo: "state" precisa ser "coming-soon" ou "available".');
  if (typeof r.launchDate !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(r.launchDate) || Number.isNaN(Date.parse(`${r.launchDate}T00:00:00Z`))) {
    throw new Error('Dados do jogo: "launchDate" precisa ser uma data AAAA-MM-DD válida.');
  }
  const stores: Partial<Record<StoreId, string>> = {};
  const given = (r.stores ?? {}) as Record<string, unknown>;
  for (const key of Object.keys(given)) {
    if (!STORE_IDS.includes(key as StoreId)) throw new Error(`Dados do jogo: loja desconhecida "${key}".`);
  }
  for (const id of STORE_IDS) {
    const url = given[id];
    if (url === undefined || url === "") continue;
    if (typeof url !== "string" || !isAllowedStoreUrl(id, url)) {
      throw new Error(`Dados do jogo: o endereço da loja "${id}" precisa ser https://${HOSTS[id]}/… sem credenciais.`);
    }
    stores[id] = url;
  }
  if (r.state === "available" && STORE_IDS.some((id) => stores[id] === undefined)) {
    throw new Error('Dados do jogo: "available" exige o endereço das duas lojas.');
  }
  const data: GameData = { state: r.state, launchDate: r.launchDate, stores };
  if (r.video !== undefined) data.video = parseVideo(r.video);
  return data;
}

export interface StoreLink { id: StoreId; href: string | undefined }

/** `href` só existe quando o jogo está disponível: antes disso a página mostra texto, nunca um botão que não leva a nada. */
export function storeLinks(data: GameData): StoreLink[] {
  return STORE_IDS.map((id) => ({ id, href: data.state === "available" ? data.stores[id] : undefined }));
}

/** Data de lançamento por extenso, no idioma da página (determinística: fuso UTC). */
export function formatLaunchDate(date: string, lang: Lang): string {
  return new Intl.DateTimeFormat(lang, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
}
