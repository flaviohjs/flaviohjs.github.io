import { perfil, areas, experiencias, projetos, competencias, formacao, certificacoes } from "./data.js";

document.documentElement.classList.add("js");

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];
const el = (tag, props = {}, ...filhos) => {
  const no = Object.assign(document.createElement(tag), props);
  no.append(...filhos);
  return no;
};
const lista = (itens) => itens.map((t) => el("li", { textContent: t }));
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- conteúdo a partir de data.js ---------- */
function renderAreas() {
  $("#areas-list").replaceChildren(
    ...areas.map((a, i) => {
      const li = el("li", { className: "reveal" }, el("h3", { textContent: a.titulo }), el("p", { textContent: a.texto }));
      li.style.setProperty("--i", i);
      return li;
    })
  );
}

function renderExperiencias() {
  $("#exp-list").replaceChildren(
    ...experiencias.map((j, i) => {
      const art = el("article", { className: "job reveal" },
        el("h3", { textContent: j.empresa }),
        el("p", { className: "meta", textContent: `${j.cargo}. ${j.periodo}.` }),
        el("ul", {}, ...lista(j.itens)));
      art.style.setProperty("--i", i);
      return art;
    })
  );
}

let filtroAtivo = "Todos";
function aplicarFiltro() {
  $$("#filtros .chip").forEach((b) => b.setAttribute("aria-pressed", String(b.textContent === filtroAtivo)));
  $$("#proj-list .proj").forEach((li) => {
    const tags = li.dataset.tags.split("|");
    li.hidden = filtroAtivo !== "Todos" && !tags.includes(filtroAtivo);
  });
}

function renderProjetos() {
  $("#proj-list").replaceChildren(
    ...projetos.map((p, i) => {
      const li = el("li", { className: "proj reveal" },
        el("h3", { textContent: p.titulo }),
        el("p", { textContent: p.texto }),
        el("p", { className: "tags" }, ...p.tags.map((t) => el("span", { textContent: t }))));
      li.dataset.tags = p.tags.join("|");
      li.style.setProperty("--i", i);
      return li;
    })
  );
  const contagem = {};
  projetos.forEach((p) => p.tags.forEach((t) => (contagem[t] = (contagem[t] || 0) + 1)));
  const nomes = ["Todos", ...Object.keys(contagem).filter((t) => contagem[t] > 1)];
  $("#filtros").replaceChildren(
    ...nomes.map((nome) => {
      const b = el("button", { type: "button", className: "chip", textContent: nome });
      b.addEventListener("click", () => { filtroAtivo = nome; aplicarFiltro(); });
      return b;
    })
  );
  aplicarFiltro();
}

function renderCompetencias() {
  $("#comp-list").replaceChildren(
    ...competencias.map((c) => el("div", {}, el("dt", { textContent: c.area }), el("dd", { textContent: c.itens })))
  );
}

function renderFormacao() {
  $("#form-list").replaceChildren(...lista(formacao));
  $("#cert-list").replaceChildren(...lista(certificacoes));
}

renderAreas();
renderExperiencias();
renderProjetos();
renderCompetencias();
renderFormacao();
$("#enviar-email").href = `mailto:${perfil.email}`;
$("#ano").textContent = new Date().getFullYear();

/* ---------- aparecer ao rolar ---------- */
const revelar = $$(".reveal");
if ("IntersectionObserver" in window && !semMovimento) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  revelar.forEach((n) => io.observe(n));
} else {
  revelar.forEach((n) => n.classList.add("in"));
}

/* ---------- contagem das métricas ---------- */
function contar(node) {
  const alvo = Number(node.dataset.count);
  const suf = node.dataset.suffix || "";
  if (semMovimento || !alvo) { node.textContent = alvo + suf; return; }
  const dur = 1100, ini = performance.now();
  function passo(t) {
    const p = Math.min(1, (t - ini) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    node.textContent = Math.round(alvo * eased) + suf;
    if (p < 1) requestAnimationFrame(passo);
  }
  requestAnimationFrame(passo);
}
const nums = $$(".stat .num[data-count]");
if ("IntersectionObserver" in window) {
  const io2 = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => { if (e.isIntersecting) { contar(e.target); io2.unobserve(e.target); } });
  }, { threshold: 0.6 });
  nums.forEach((n) => io2.observe(n));
} else {
  nums.forEach(contar);
}

/* ---------- barra de progresso + header ao rolar ---------- */
const barra = $(".progress");
const topo = $("header.top");
let agendado = false;
addEventListener("scroll", () => {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(() => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    barra.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
    topo.classList.toggle("stuck", h.scrollTop > 8);
    agendado = false;
  });
}, { passive: true });

/* ---------- menu: seção atual ---------- */
const links = $$("nav a[href^='#']");
if ("IntersectionObserver" in window) {
  const obs = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === `#${e.target.id}`));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const alvo = $(a.getAttribute("href")); if (alvo) obs.observe(alvo); });
}

/* ---------- tema claro e escuro ---------- */
const raiz = document.documentElement;
const botaoTema = $(".theme");
const rotuloTema = $(".theme-txt");
const temaAtual = () => raiz.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const rotulo = () => { rotuloTema.textContent = temaAtual() === "dark" ? "Tema claro" : "Tema escuro"; };
try { const salvo = localStorage.getItem("tema"); if (salvo) raiz.dataset.theme = salvo; } catch {}
rotulo();
botaoTema.addEventListener("click", () => {
  const novo = temaAtual() === "dark" ? "light" : "dark";
  raiz.dataset.theme = novo;
  try { localStorage.setItem("tema", novo); } catch {}
  rotulo();
});

/* ---------- copiar e-mail ---------- */
const aviso = $(".toast");
let temporizador;
function mostrarAviso(texto) {
  aviso.textContent = texto;
  aviso.classList.add("show");
  clearTimeout(temporizador);
  temporizador = setTimeout(() => aviso.classList.remove("show"), 2200);
}
$("#copiar-email").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(perfil.email);
    mostrarAviso("E-mail copiado: " + perfil.email);
  } catch {
    mostrarAviso("Não foi possível copiar. Use o botão Enviar e-mail.");
  }
});
