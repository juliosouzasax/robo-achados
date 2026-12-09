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

function pagina({ base, caminho, titulo, descricao, h1, resposta, lista, temasVisiveis, atualizado, nomeTema }) {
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
  const linhas = lista.map((p, i) => `<tr><td>${i + 1}</td><td><img src="${esc(p.imagem)}" alt="${esc(nomeProd(p))}" width="64" height="64" loading="lazy"></td><td><a href="${esc(p.link)}" rel="sponsored nofollow noopener" target="_blank">${esc(nomeProd(p))}</a></td><td>${reais(p.preco)}</td><td>${mil(p.vendidos)}</td><td><a class="btn" href="${esc(p.link)}" rel="sponsored nofollow noopener" target="_blank">Ver na Shopee</a></td></tr>`).join("");
  const nav = temasVisiveis.map((t) => `<a href="/achados/${t.slug}">${esc(t.nome)}</a>`).join(" · ");
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(titulo)}</title><meta name="description" content="${esc(descricao)}"><link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(titulo)}"><meta property="og:description" content="${esc(descricao)}"><meta property="og:url" content="${esc(url)}"><meta property="og:locale" content="pt_BR">
<script type="application/ld+json">${JSON.stringify(itemList)}</script><script type="application/ld+json">${JSON.stringify(faqLd)}</script><script type="application/ld+json">${JSON.stringify(org)}</script>
<style>:root{--bg:#fff;--fg:#1a1a1a;--mut:#666;--acc:#ee4d2d;--line:#e6e6e6}@media(prefers-color-scheme:dark){:root{--bg:#141414;--fg:#f0f0f0;--mut:#a0a0a0;--line:#2c2c2c}}
body{margin:0;background:var(--bg);color:var(--fg);font:16px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}main{max-width:980px;margin:0 auto;padding:20px 16px 48px}
h1{font-size:1.6rem;line-height:1.25;margin:.2em 0 .4em}h2{font-size:1.2rem;margin:1.6em 0 .5em}a{color:var(--acc)}nav{color:var(--mut);font-size:.95rem}
.resp{border-left:4px solid var(--acc);padding:.2em 1em;background:rgba(238,77,45,.08);margin:1em 0}.meta{color:var(--mut);font-size:.9rem}
table{width:100%;border-collapse:collapse}th,td{padding:8px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}th{font-size:.85rem;color:var(--mut)}
img{border-radius:8px;object-fit:cover}.btn{display:inline-block;background:var(--acc);color:#fff;padding:6px 10px;border-radius:8px;text-decoration:none;white-space:nowrap}
@media(max-width:640px){th:nth-child(1),td:nth-child(1),th:nth-child(5),td:nth-child(5){display:none}}details{border-bottom:1px solid var(--line);padding:.5em 0}summary{cursor:pointer;font-weight:600}</style></head>
<body><main><nav><a href="/achados">${esc(MARCA)}</a> · ${nav}</nav>
<h1>${esc(h1)}</h1>
<div class="resp"><p>${esc(resposta)}</p></div>
<p class="meta">Página atualizada em ${dataBR(atualizado)}. Links de afiliado da Shopee: se você comprar por eles, o ${esc(MARCA)} recebe uma comissão, sem custo extra para você.</p>
<h2>Ranking: ${esc(nomeTema)}</h2>
<table><thead><tr><th>#</th><th></th><th>Produto</th><th>Preço</th><th>Vendidos</th><th></th></tr></thead><tbody>${linhas}</tbody></table>
<h2>Perguntas frequentes</h2>${perguntas.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}
<p class="meta">Quem faz: ${esc(MARCA)}, curadoria de achadinhos da Shopee. <a href="${INSTAGRAM}">Instagram @ogarimpodagabi</a>.</p></main></body></html>`;
}

export default async function handler(req, res) {
  const proto = req.headers["x-forwarded-proto"] || "https";
  const base = `${proto}://${req.headers.host}`;
  const { tema = "", arq = "" } = req.query;
  try {
    const r = await fetch(`${ROBO_URL}?acao=achados`, { headers: { Authorization: `Bearer ${process.env.SUPABASE_ANON_KEY}` } });
    const j = await r.json();
    if (!r.ok || !Array.isArray(j.produtos)) throw new Error("dados indisponíveis");
    const por = classificar(j.produtos);
    const visiveis = [...TEMAS, GERAL].filter((t) => por[t.slug].length >= 4);
    res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");

    if (arq === "robots") {
      res.setHeader("Content-Type", "text/plain; charset=utf-8");
      return res.status(200).send(`User-agent: *\nAllow: /achados\nAllow: /sitemap.xml\nAllow: /llms.txt\nDisallow: /\n\nSitemap: ${base}/sitemap.xml\n`);
    }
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
      base, caminho: `/achados/${t.slug}`, atualizado: j.atualizado, lista, temasVisiveis: visiveis, nomeTema: t.nome,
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
