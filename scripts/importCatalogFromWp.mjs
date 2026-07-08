import { writeFile } from "node:fs/promises";

const BASE = "https://mxrecubrimientos.com";
const PER_PAGE = 100;

function stripHtml(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function htmlToTextWithBreaks(html) {
  return String(html)
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<\s*br\s*\/?\s*>/gi, "\n")
    .replace(/<\s*\/\s*p\s*>/gi, "\n")
    .replace(/<\s*\/\s*li\s*>/gi, "\n")
    .replace(/<\s*\/\s*h[1-6]\s*>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s+\n/g, "\n\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function toSkuFromTitle(title) {
  return stripHtml(title)
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 48);
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      accept: "application/json",
    },
  });

  if (!res.ok) {
    const err = new Error(`${res.status} ${res.statusText} for ${url}`);
    err.status = res.status;
    throw err;
  }

  const json = await res.json();
  return { json, headers: res.headers };
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: {
      accept: "text/html,application/xhtml+xml",
    },
  });

  if (!res.ok) {
    const err = new Error(`${res.status} ${res.statusText} for ${url}`);
    err.status = res.status;
    throw err;
  }

  return res.text();
}

function extractFichaTecnicaUrl(html) {
  const m = String(html).match(/href=["']([^"']+)["'][^>]*>\s*Ficha\s*T[eé]cnica\s*</i);
  return m?.[1] ?? "";
}

function cleanProductText(text, title) {
  const lines = String(text)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const startTitle = stripHtml(title ?? "");
  const startIdx = startTitle
    ? lines.findIndex((l) => l.toLowerCase() === startTitle.toLowerCase())
    : -1;

  const sliced = startIdx >= 0 ? lines.slice(startIdx) : lines;
  const out = [];

  for (const l of sliced) {
    const lower = l.toLowerCase();
    if (lower.includes("también te pueden interesar")) break;
    if (lower === "menú") continue;
    if (lower === "compartir") continue;
    if (lower.startsWith("©")) continue;
    out.push(l);
  }

  return out.join("\n").trim();
}

async function main() {
  const all = [];
  let page = 1;
  let totalPages = null;

  while (true) {
    const url = `${BASE}/wp-json/wp/v2/productos?per_page=${PER_PAGE}&page=${page}&_embed`;
    try {
      const { json: data, headers } = await fetchJson(url);

      if (totalPages === null) {
        const tp = headers.get("x-wp-totalpages");
        if (tp && Number.isFinite(Number(tp))) totalPages = Number(tp);
      }

      if (!Array.isArray(data) || data.length === 0) break;
      all.push(...data);

      if (totalPages !== null && page >= totalPages) break;
      page += 1;
    } catch (err) {
      if (err && err.status === 400) {
        break;
      }
      throw err;
    }
  }

  const products = await Promise.all(
    all.map(async (p) => {
      const title = stripHtml(p?.title?.rendered ?? "");

      const terms = p?._embedded?.["wp:term"];
      const categorias = Array.isArray(terms) && Array.isArray(terms[0]) ? terms[0] : [];
      const marcas = Array.isArray(terms) && Array.isArray(terms[1]) ? terms[1] : [];

      const categoria = categorias?.[0]?.name ?? "";
      const marca = marcas?.[0]?.name ?? "";

      const media = p?._embedded?.["wp:featuredmedia"]?.[0];
      const imagenUrl = media?.source_url ?? "";

      let descripcion = "";
      let fichaTecnicaUrl = "";
      try {
        const html = await fetchText(p?.link);
        fichaTecnicaUrl = extractFichaTecnicaUrl(html);
        const text = htmlToTextWithBreaks(html);
        descripcion = cleanProductText(text, title);
      } catch {
        descripcion = "";
        fichaTecnicaUrl = "";
      }

      return {
        id: `cat-${String(p.id).padStart(6, "0")}`,
        sku: toSkuFromTitle(title) || `CAT-${p.id}`,
        nombre: title,
        presentacion: "",
        unidad: "",
        categoria,
        marca,
        precio: 0,
        stock: 0,
        stockMinimo: 0,
        descripcion,
        imagenUrl,
        fichaTecnicaUrl,
      };
    }),
  );

  const outPath = new URL("../src/lib/catalogProducts.ts", import.meta.url);

  const content = `import type { DemoProduct } from "@/lib/demoData";\n\nexport const catalogProducts: DemoProduct[] = ${JSON.stringify(
    products,
    null,
    2,
  )};\n`;

  await writeFile(outPath, content, "utf8");

  console.log(`OK: ${products.length} productos importados a ${outPath.pathname}`);
  console.log("Nota: precio/stock quedaron en 0 para captura manual.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
