// Site público "Achados do Garimpo da Gabi": páginas por tema com os produtos mais vendidos da Shopee.
// Os dados vêm do robô (ação "achados"), que se renova todo dia pelo garimpo. A página guarda cache de 1 hora.
// Pensado para buscadores e IAs: resposta direta no topo, tabela, FAQ, JSON-LD, sitemap, robots e llms.txt.
const ROBO_URL = process.env.ROBO_URL || "https://qycdxxlzjlueyavmzkqy.supabase.co/functions/v1/robo";
const MARCA = "Garimpo da Gabi";
const INSTAGRAM = "https://www.instagram.com/ogarimpodagabi/";

export const config = { maxDuration: 60 };

const TEMAS = [
  { slug: "natal", nome: "Natal", re: /natal|papai noel|pisca[- ]?pisca|guirlanda|presépio|presepio|árvore de|arvore de/i },
  { slug: "infantil", nome: "Infantil e brinquedos", re: /infantil|criança|crianca|brinquedo|bebê|bebe|kids|pelúcia|pelucia|boneca|carrinho|puffy|massinha|slime/i },
  { slug: "pets", nome: "Pets", re: /\bpet\b|cachorro|gato|cães|caes|coleira|ração|racao|animais/i },
  { slug: "beleza", nome: "Beleza e cuidados pessoais", re: /shampoo|cabelo|creme|hidrat|maquiagem|batom|sabonete|perfume|esmalte|unha|skincare|facial|beleza|escova/i },
  { slug: "limpeza", nome: "Limpeza da casa", re: /limpa|limpeza|detergente|sabão|sabao|rodo|esponja|vassoura|\bmop\b|veja|percarbonato|lavar|tira[- ]?manchas|desinfet/i },
  { slug: "cozinha", nome: "Cozinha e mesa", re: /cozinha|panela|copo|xícara|xicara|prato|pano de prato|tábua|tabua|talher|marmita|garrafa|assadeira|caneca|louça|louca|jarra|pote|faca/i },
  { slug: "organizacao", nome: "Organização", re: /organiz|cesto|caixa|gaveta|prateleira|suporte|cabide|porta[- ]/i },
  { slug: "ferramentas", nome: "Ferramentas e reparos", re: /ferramenta|parafus|furadeira|fita|torneira|chave|vedação|vedacao|reparo|lanterna|cola\b/i },
  { slug: "tecnologia", nome: "Tecnologia e acessórios", re: /fone|carregador|cabo|bluetooth|smartwatch|celular|usb|caixa de som|\bled\b|lâmpada|lampada/i },
];
const GERAL = { slug: "geral", nome: "Mais vendidos em geral" };

const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const reais = (n) => "R$ " + Number(n).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const mil = (n) => Number(n).toLocaleString("pt-BR");
const nomeProd = (p) => String(p.curto || p.titulo || "Produto").slice(0, 90);
const dataBR = (iso) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

function classificar(produtos) {
  const por = Object.fromEntries([...TEMAS, GERAL].map((t) => [t.slug, []]));
  for (const p of produtos) {
    const txt = `${p.titulo || ""} ${p.curto || ""} ${p.categoria || ""}`;
    const t = TEMAS.find((x) => x.re.test(txt));
    por[t ? t.slug : "geral"].push(p);
  }
  return por;
}

function faq(nome) {
  return [
    [`Como é feito o ranking de ${nome.toLowerCase()}?`, `Não é o ranking oficial da Shopee. O robô do ${MARCA} pesquisa produtos na Shopee todo dia, mantém só os que têm muitas vendas registradas e ordena do mais vendido para o menos vendido.`],
    ["Os preços e as vendas estão atualizados?", "Os valores são os da última conferência do robô e podem mudar. O preço que vale é sempre o mostrado na página do produto na Shopee, no momento da compra."],
    ["Vocês ganham alguma coisa com os links?", `Sim. O ${MARCA} participa do Programa de Afiliados da Shopee e recebe uma comissão se você comprar pelo link. O preço para você é o mesmo.`],
    ["Onde acompanho novas ofertas?", `No Instagram @ogarimpodagabi (${INSTAGRAM}) e no grupo de ofertas, que tem uma promoção por hora.`],
  ];
}

const compacto = (n) => { n = Number(n); if (n >= 10000) return Math.round(n / 1000) + " mil"; if (n >= 1000) return (n / 1000).toFixed(1).replace(".", ",") + " mil"; return String(n); };

const CSS = `:root{--bg:#f1f6f4;--card:#fff;--fg:#12302f;--mut:#5b716f;--ouro:#f5b700;--petr:#0f3d3e;--cta:#ff5a36;--linha:#d9e4e1}
@media(prefers-color-scheme:dark){:root{--bg:#0b1d1d;--card:#122a29;--fg:#eaf3f1;--mut:#9db4b1;--linha:#244240;--petr:#f5b700}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.5 Figtree,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}:focus-visible{outline:3px solid var(--cta);outline-offset:2px}
.top{background:var(--petr);color:#fff}@media(prefers-color-scheme:dark){.top{background:#0f3d3e}}
.wrap{max-width:1040px;margin:0 auto;padding:0 16px}
.bar{display:flex;align-items:center;gap:12px;padding:12px 0}.bar img{border-radius:50%;border:2px solid var(--ouro)}
.bar b{font:800 1.15rem/1 "Bricolage Grotesque",Figtree,sans-serif;letter-spacing:-.01em}.bar a.ig{margin-left:auto;font-size:.9rem;text-decoration:none;border:1.5px solid rgba(255,255,255,.6);padding:6px 12px;border-radius:99px;color:#fff}
.hero{padding:8px 0 28px}.hero h1{font:800 clamp(1.7rem,5.5vw,2.8rem)/1.08 "Bricolage Grotesque",Figtree,sans-serif;letter-spacing:-.02em;margin:.3em 0 .35em;max-width:20ch}
.hero p.lead{margin:0 0 20px;max-width:58ch;color:#cfe3e0;font-size:1rem}
.dia{display:grid;grid-template-columns:132px 1fr;gap:16px;background:var(--card);color:var(--fg);border-radius:18px;padding:14px;align-items:center;text-decoration:none;position:relative}
.dia img{width:132px;height:132px;border-radius:12px;object-fit:cover;display:block}
.dia .nome{font:700 1.05rem/1.25 "Bricolage Grotesque",Figtree,sans-serif;margin:0 0 6px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.dia .preco{font:800 1.9rem/1 "Bricolage Grotesque",Figtree,sans-serif;color:var(--cta)}
.sel{display:inline-block;background:var(--ouro);color:#3a2a00;font-weight:800;font-size:.8rem;padding:3px 10px;border-radius:6px 6px 6px 0;margin-bottom:8px}
.vend{color:var(--mut);font-size:.9rem;margin:4px 0 10px}
.btn{display:inline-block;background:var(--cta);color:#fff;font-weight:800;text-decoration:none;padding:10px 16px;border-radius:10px;text-align:center}
.chips{display:flex;gap:8px;overflow-x:auto;padding:14px 0;scrollbar-width:none}.chips::-webkit-scrollbar{display:none}
.chips a{flex:none;text-decoration:none;font-weight:700;font-size:.92rem;padding:8px 14px;border-radius:99px;background:var(--card);border:1.5px solid var(--linha)}.chips a[aria-current=page]{background:var(--petr);color:#fff;border-color:var(--petr)}
@media(prefers-color-scheme:dark){.chips a[aria-current=page]{color:#0b1d1d}}
.resp{max-width:68ch;margin:6px 0 4px;font-size:1.02rem}.aviso{color:var(--mut);font-size:.85rem;margin:0 0 18px}
h2{font:800 1.35rem/1.2 "Bricolage Grotesque",Figtree,sans-serif;margin:26px 0 12px;letter-spacing:-.01em}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;list-style:none;margin:0;padding:0}@media(min-width:720px){.grid{grid-template-columns:repeat(4,1fr);gap:16px}}
.p{background:var(--card);border-radius:14px;overflow:hidden;display:flex;flex-direction:column;border:1px solid var(--linha)}
.p .foto{position:relative;display:block}.p img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.p .pos{position:absolute;left:0;top:10px;background:var(--petr);color:#fff;font:800 .85rem/1 "Bricolage Grotesque",Figtree,sans-serif;padding:6px 10px 6px 8px;border-radius:0 99px 99px 0}
@media(prefers-color-scheme:dark){.p .pos{color:#0b1d1d}}
.p .info{padding:10px 12px 14px;display:flex;flex-direction:column;gap:6px;flex:1}
.p .n{font-weight:600;font-size:.92rem;line-height:1.3;text-decoration:none;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;min-height:2.6em}
.p .pr{font:800 1.35rem/1 "Bricolage Grotesque",Figtree,sans-serif}
.med{height:6px;border-radius:9px;background:var(--linha);overflow:hidden}.med i{display:block;height:100%;background:var(--ouro)}
.p .v{font-size:.8rem;color:var(--mut)}.p .btn{margin-top:auto;padding:9px 10px;font-size:.92rem}
details{border-bottom:1px solid var(--linha);padding:12px 0}summary{cursor:pointer;font-weight:700}details p{margin:8px 0 0;color:var(--mut);max-width:68ch}
footer{margin-top:36px;padding:22px 0 40px;color:var(--mut);font-size:.88rem;border-top:1px solid var(--linha)}
@media(min-width:860px){.hero{display:grid;grid-template-columns:1fr 440px;gap:40px;align-items:center;padding:20px 0 36px}.hero h1{max-width:17ch}.dia{grid-template-columns:150px 1fr}.dia img{width:150px;height:150px}.dia .preco{font-size:2.2rem}}
@media(max-width:420px){.dia{grid-template-columns:104px 1fr}.dia img{width:104px;height:104px}}`;

function pagina({ base, caminho, titulo, descricao, h1, resposta, lista, temasVisiveis, atualizado, nomeTema, slugAtual }) {
  const url = base + caminho;
  const perguntas = faq(nomeTema);
  const itemList = {
    "@context": "https://schema.org", "@type": "ItemList", name: titulo, url,
    itemListElement: lista.slice(0, 20).map((p, i) => ({
      "@type": "ListItem", position: i + 1,
      item: { "@type": "Product", name: nomeProd(p), image: p.imagem, url: p.link,
        offers: { "@type": "Offer", price: Number(p.preco).toFixed(2), priceCurrency: "BRL", url: p.link, seller: { "@type": "Organization", name: "Shopee" } } },
    })),
  };
  const faqLd = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: perguntas.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const org = { "@context": "https://schema.org", "@type": "Organization", name: MARCA, url: base + "/achados", sameAs: [INSTAGRAM] };
  const topo = lista[0];
  const maximo = Math.max(...lista.map((p) => Number(p.vendidos)), 1);
  const cartoes = lista.slice(1).map((p, i) => `<li class="p"><a class="foto" href="${esc(p.link)}" rel="sponsored nofollow noopener" target="_blank"><img src="${esc(p.imagem)}" alt="${esc(nomeProd(p))}" width="300" height="300" loading="lazy"><span class="pos">${i + 2}º</span></a><div class="info"><a class="n" href="${esc(p.link)}" rel="sponsored nofollow noopener" target="_blank">${esc(nomeProd(p))}</a><div class="pr">${reais(p.preco)}</div><div class="med" aria-hidden="true"><i style="width:${Math.max(4, Math.round((Number(p.vendidos) / maximo) * 100))}%"></i></div><div class="v" title="${mil(p.vendidos)} vendidos">${compacto(p.vendidos)} vendidos</div><a class="btn" href="${esc(p.link)}" rel="sponsored nofollow noopener" target="_blank">Ver na Shopee</a></div></li>`).join("");
  const chips = [`<a href="/achados"${slugAtual ? "" : ' aria-current="page"'}>Mais vendidos</a>`, ...temasVisiveis.map((t) => `<a href="/achados/${t.slug}"${t.slug === slugAtual ? ' aria-current="page"' : ""}>${esc(t.nome)}</a>`)].join("");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#0f3d3e">
<title>${esc(titulo)}</title><meta name="description" content="${esc(descricao)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:url" content="${esc(url)}"><meta property="og:locale" content="pt_BR"><meta property="og:image" content="${esc(topo.imagem)}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Figtree:wght@400;600;700;800&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(itemList)}</script><script type="application/ld+json">${JSON.stringify(faqLd)}</script><script type="application/ld+json">${JSON.stringify(org)}</script>
<style>${CSS}</style></head>
<body><header class="top"><div class="wrap"><div class="bar"><img src="/gabi.jpg" alt="Gabi" width="40" height="40"><b>${esc(MARCA)}</b><a class="ig" href="${INSTAGRAM}" rel="noopener" target="_blank">@ogarimpodagabi</a></div>
<div class="hero"><div class="ht"><h1>${esc(h1)}</h1><p class="lead">Conferido em ${dataBR(atualizado)}. Do mais vendido para o menos vendido, com preço e vendas.</p></div>
<a class="dia" href="${esc(topo.link)}" rel="sponsored nofollow noopener" target="_blank"><img src="${esc(topo.imagem)}" alt="${esc(nomeProd(topo))}" width="132" height="132"><div><span class="sel">1º mais vendido</span><p class="nome">${esc(nomeProd(topo))}</p><div class="preco">${reais(topo.preco)}</div><p class="vend">${mil(topo.vendidos)} vendidos</p><span class="btn">Ver na Shopee</span></div></a></div></div></header>
<main class="wrap"><nav class="chips" aria-label="Temas">${chips}</nav>
<p class="resp">${esc(resposta)}</p><p class="aviso">Links de afiliado da Shopee: se você comprar por eles, o ${esc(MARCA)} recebe uma comissão, sem custo extra para você. O preço que vale é o da página da Shopee.</p>
<h2>Ranking: ${esc(nomeTema)}</h2><ol class="grid" style="list-style:none">${cartoes}</ol>
<h2>Perguntas frequentes</h2>${perguntas.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
<footer>${esc(MARCA)}: curadoria de achadinhos da Shopee. <a href="${INSTAGRAM}" rel="noopener">Instagram @ogarimpodagabi</a>.</footer></main></body></html>`;
}

let CACHE = { t: 0, j: null };
async function dados() {
  if (CACHE.j && Date.now() - CACHE.t < 30 * 60 * 1000) return CACHE.j;
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 40000);
    const r = await fetch(`${ROBO_URL}?acao=achados`, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}` }, signal: ctl.signal });
    clearTimeout(to);
    const j = await r.json();
    if (!r.ok || !Array.isArray(j.produtos)) throw new Error("dados indisponíveis");
    CACHE = { t: Date.now(), j };
    return j;
  } catch (e) {
    if (CACHE.j) return CACHE.j;
    throw e;
  }
}

export default async function handler(req, res) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const base = `${proto}://${req.headers.host}`;
  const { tema = "", arq = "" } = req.query;
  try {
    if (arq === "robots") {
      res.setHeader("Cache-Control", "s-maxage=86400");
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.status(200).send(`User-agent: *\nAllow: /achados\nAllow: /sitemap.xml\nAllow: /llms.txt\nAllow: /gabi.jpg\nDisallow: /\n\nSitemap: ${base}/sitemap.xml\n`);
    }
    const j = await dados();
    const por = classificar(j.produtos);
    const visiveis = [...TEMAS, GERAL].filter((t) => por[t.slug].length >= 4);
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");

    if (arq === "sitemap") {
      const urls = ["/achados", ...visiveis.map((t) => `/achados/${t.slug}`)];
      const d = new Date(j.atualizado).toISOString().slice(0, 10);
      res.setHeader("Content-Type", "application/xml; charset=utf-8");
      return res.status(200).send(`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${base}${u}</loc><lastmod>${d}</lastmod></url>`).join("")}</urlset>`);
    }
    if (arq === "llms") {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.status(200).send(`# ${MARCA}\n> Curadoria diária dos produtos mais vendidos da Shopee, com preço e número de vendas. Links de afiliado.\n\n${[`- [Mais vendidos](${base}/achados)`, ...visiveis.map((t) => `- [${t.nome}](${base}/achados/${t.slug})`)].join("\n")}\n`);
    }

    if (!tema) {
      const top = j.produtos.slice(0, 20);
      const hoje = dataBR(j.atualizado);
      return res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").send(pagina({
        base, caminho: "/achados", atualizado: j.atualizado, lista: top, temasVisiveis: visiveis, nomeTema: "achados mais vendidos",
        titulo: `Achados mais vendidos da Shopee hoje: preços e vendas | ${MARCA}`,
        descricao: `Os 20 achados mais vendidos da Shopee que o ${MARCA} conferiu em ${hoje}, com preço, número de vendas e link.`,
        h1: "Achados mais vendidos da Shopee, conferidos todo dia",
        resposta: `Estes são os achados com mais vendas na Shopee entre os produtos que o ${MARCA} conferiu em ${hoje}, do mais vendido para o menos vendido, com preço e quantidade de vendas. Não é o ranking oficial da Shopee.`,
      }));
    }
    const t = visiveis.find((x) => x.slug === tema);
    if (!t) return res.status(404).setHeader("Content-Type", "text/html; charset=utf-8").send(`<!doctype html><meta charset="utf-8"><title>Página não encontrada</title><p>Página não encontrada. <a href="/achados">Ver os mais vendidos</a></p>`);
    const lista = por[t.slug].slice(0, 20);
    const hoje = dataBR(j.atualizado);
    return res.status(200).setHeader("Content-Type", "text/html; charset=utf-8").send(pagina({
      base, slugAtual: t.slug, caminho: `/achados/${t.slug}`, atualizado: j.atualizado, lista, temasVisiveis: visiveis, nomeTema: t.nome,
      titulo: `Achados mais vendidos da Shopee em ${t.nome}: preços | ${MARCA}`,
      descricao: `Os ${lista.length} achados com mais vendas da Shopee em ${t.nome.toLowerCase()} conferidos pelo ${MARCA} em ${hoje}, com preço e vendas.`,
      h1: `Achados mais vendidos da Shopee em ${t.nome}`,
      resposta: `Em ${hoje}, o achado com mais vendas em ${t.nome.toLowerCase()} entre os conferidos pelo ${MARCA} é "${nomeProd(lista[0])}", por ${reais(lista[0].preco)}, com ${mil(lista[0].vendidos)} vendas registradas. Veja o ranking completo abaixo.`,
    }));
  } catch (e) {
    res.setHeader("Cache-Control", "no-store");
    res.status(503).setHeader("Content-Type", "text/plain; charset=utf-8").send("Página em atualização. Tente de novo em instantes.");
  }
}
