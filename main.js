import { perfil, areas, experiencias, projetos, competencias, formacao, certificacoes } from "./data.js";

document.documentElement.classList.add("js");

const $ = (seletor, raiz = document) => raiz.querySelector(seletor);
const $$ = (seletor, raiz = document) => [...raiz.querySelectorAll(seletor)];
const el = (tag, props = {}, ...filhos) => {
  const no = Object.assign(document.createElement(tag), props);
  no.append(...filhos);
  return no;
};
const lista = (itens) => itens.map((t) => el("li", { textContent: t }));

/* ---------- conteúdo a partir de data.js ---------- */
function renderAreas() {
  $("#areas-list").replaceChildren(
    ...areas.map((a) => el("li", { className: "reveal" }, el("h3", { textContent: a.titulo }), el("p", { textContent: a.texto })))
  );
}

function renderExperiencias() {
  $("#exp-list").replaceChildren(
    ...experiencias.map((j) =>
      el("article", { className: "job reveal" },
        el("h3", { textContent: j.empresa }),
        el("p", { className: "meta", textContent: `${j.cargo}. ${j.periodo}.` }),
        el("ul", {}, ...lista(j.itens)))
    )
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
    ...projetos.map((p) => {
      const li = el("li", { className: "proj reveal" },
        el("h3", { textContent: p.titulo }),
        el("p", { textContent: p.texto }),
        el("p", { className: "tags" }, ...p.tags.map((t) => el("span", { textContent: t }))));
      li.dataset.tags = p.tags.join("|");
      return li;
    })
  );
  // filtros: só os temas que aparecem em mais de um projeto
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
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.15 });
  revelar.forEach((n) => io.observe(n));
} else {
  revelar.forEach((n) => n.classList.add("in"));
}

/* ---------- barra de progresso da leitura ---------- */
const barra = $(".progress");
let agendado = false;
addEventListener("scroll", () => {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(() => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    barra.style.transform = `scaleX(${max > 0 ? h.scrollTop / max : 0})`;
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
const temaAtual = () => raiz.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
const rotulo = () => { botaoTema.textContent = temaAtual() === "dark" ? "Tema claro" : "Tema escuro"; };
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
    mostrarAviso("E-mail copiado");
  } catch {
    mostrarAviso("Não foi possível copiar. Use o botão Enviar e-mail.");
  }
});
