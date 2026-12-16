// Extrai o contorno de uma letra de um arquivo .woff (TrueType, tabela glyf) e devolve um caminho SVG.
// Serve só para gerar os símbolos a partir das fontes da marca (OFL, empacotadas no projeto); o resultado vai
// para packages/ui/src/brand/glyphs.mjs e não é lido em tempo de execução.
// Uso: node tools/brand/glyph.mjs <arquivo.woff> <caractere>...
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

export function readWoff(file) {
  const b = readFileSync(file);
  if (b.toString("latin1", 0, 4) !== "wOFF") throw new Error("não é WOFF 1");
  const n = b.readUInt16BE(12);
  const tables = {};
  for (let i = 0; i < n; i++) {
    const o = 44 + i * 20;
    const tag = b.toString("latin1", o, o + 4), off = b.readUInt32BE(o + 4), comp = b.readUInt32BE(o + 8), orig = b.readUInt32BE(o + 12);
    const raw = b.subarray(off, off + comp);
    tables[tag] = comp < orig ? inflateSync(raw) : raw;
  }
  if (!tables.glyf) throw new Error("fonte sem tabela glyf (CFF não suportado)");
  return tables;
}

function glyphIndex(cmap, code) {
  const n = cmap.readUInt16BE(2);
  for (let i = 0; i < n; i++) {
    const plat = cmap.readUInt16BE(4 + i * 8), enc = cmap.readUInt16BE(6 + i * 8), off = cmap.readUInt32BE(8 + i * 8);
    if (!((plat === 3 && (enc === 1 || enc === 10)) || plat === 0)) continue;
    const fmt = cmap.readUInt16BE(off);
    if (fmt === 4) {
      const seg = cmap.readUInt16BE(off + 6) / 2;
      const end = off + 14, start = end + seg * 2 + 2, delta = start + seg * 2, range = delta + seg * 2;
      for (let s = 0; s < seg; s++) {
        if (code <= cmap.readUInt16BE(end + s * 2) && code >= cmap.readUInt16BE(start + s * 2)) {
          const ro = cmap.readUInt16BE(range + s * 2);
          if (ro === 0) return (code + cmap.readInt16BE(delta + s * 2)) & 0xffff;
          const g = cmap.readUInt16BE(range + s * 2 + ro + (code - cmap.readUInt16BE(start + s * 2)) * 2);
          return g === 0 ? 0 : (g + cmap.readInt16BE(delta + s * 2)) & 0xffff;
        }
      }
    }
  }
  throw new Error("caractere não encontrado");
}

export function glyphPath(file, ch) {
  const t = readWoff(file);
  const upm = t.head.readUInt16BE(18), long = t.head.readInt16BE(50) === 1;
  const gi = glyphIndex(t.cmap, ch.codePointAt(0));
  const loc = (i) => (long ? t.loca.readUInt32BE(i * 4) : t.loca.readUInt16BE(i * 2) * 2);
  const g = t.glyf.subarray(loc(gi), loc(gi + 1));
  const nc = g.readInt16BE(0);
  if (nc < 0) throw new Error("glifo composto não suportado");
  const bbox = [g.readInt16BE(2), g.readInt16BE(4), g.readInt16BE(6), g.readInt16BE(8)];
  const ends = Array.from({ length: nc }, (_, i) => g.readUInt16BE(10 + i * 2));
  const np = ends[nc - 1] + 1;
  let p = 10 + nc * 2; p += 2 + g.readUInt16BE(p);
  const flags = [];
  while (flags.length < np) { const f = g[p++]; flags.push(f); if (f & 8) { let r = g[p++]; while (r--) flags.push(f); } }
  const coord = (short, same) => { let v = 0; const out = []; for (const f of flags) { if (f & short) { const d = g[p++]; v += f & same ? d : -d; } else if (!(f & same)) { v += g.readInt16BE(p); p += 2; } out.push(v); } return out; };
  const xs = coord(2, 16), ys = coord(4, 32);
  const pts = flags.map((f, i) => ({ x: xs[i], y: ys[i], on: !!(f & 1) }));
  let d = "", s = 0;
  for (const e of ends) {
    const c = pts.slice(s, e + 1); s = e + 1;
    // começa num ponto sobre a curva; se não houver, usa o ponto médio entre dois fora da curva
    let i0 = c.findIndex((q) => q.on), seq;
    if (i0 < 0) { const m = { x: (c[0].x + c[1].x) / 2, y: (c[0].y + c[1].y) / 2, on: true }; seq = [m, ...c.slice(1), c[0]]; }
    else seq = [...c.slice(i0), ...c.slice(0, i0)];
    const f = (v) => +v.toFixed(1);
    d += `M${f(seq[0].x)} ${f(seq[0].y)}`;
    for (let i = 1; i <= seq.length; i++) {
      const q = seq[i % seq.length];
      if (i === seq.length) { if (!seq[seq.length - 1].on) { /* fecha a curva pendente */ } break; }
      if (q.on) d += `L${f(q.x)} ${f(q.y)}`;
      else { const nx = seq[(i + 1) % seq.length]; const end = nx.on ? nx : { x: (q.x + nx.x) / 2, y: (q.y + nx.y) / 2 }; d += `Q${f(q.x)} ${f(q.y)} ${f(end.x)} ${f(end.y)}`; if (nx.on) i++; }
    }
    d += "Z";
  }
  const adv = t.hmtx.readUInt16BE(0); // avanço aproximado só para referência
  return { d, bbox, upm, capHeight: t["OS/2"] ? t["OS/2"].readInt16BE(88) : undefined, adv };
}

if (process.argv[1] && process.argv[1].endsWith("glyph.mjs") && process.argv[2]) {
  for (const ch of process.argv.slice(3)) { const r = glyphPath(process.argv[2], ch); console.log(ch, JSON.stringify({ bbox: r.bbox, upm: r.upm, cap: r.capHeight, bytes: r.d.length })); console.log(r.d); }
}
