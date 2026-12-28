// Página de inicio CFGS STI.
// Arriba: «Continuar» (lo último que hizo María) y «Mi progreso» (una tarjeta por asignatura).
// Debajo: una pestaña por asignatura; cada una reúne TODO lo de esa asignatura:
//   - TESTS DE EVALUACIÓN (preguntas oficiales en tests de 30 y repaso de fallos),
//   - TEST SUPLEMENTARIOS (preguntas de práctica del temario),
//   - PODCASTS (resumen de la asignatura + un episodio por tema).
// El reproductor de podcasts queda fijo abajo y sigue sonando al cambiar de pestaña.
// Los exámenes se abren en examen.html?u=<asignatura>&t=<reales&n=<nº>|fallos|doc1|doc2>.
// Datos: data/indice.js, data/audios.js y, en el navegador, notas, fallos y progreso (comun.js).

const ESTILO = {
  M1: { color: "#4fd1e0", corto: "Infraestructuras" },
  M2: { color: "#a78bfa", corto: "Elementos" },
  M3: { color: "#f2b84b", corto: "Gestión de proyectos" },
};
const enlace = (id, modo) => `examen.html?u=${id}&t=${modo}`;
// Fallos solo de preguntas de evaluación (las oficiales se guardan con clave "o<n>").
const nFallosEval = (id) => (fallos()[id] || []).filter((k) => String(k).startsWith("o")).length;
const nota1 = (n) => (n === undefined ? "—" : n.toFixed(1));

// ---------- Podcasts: datos ----------
const VELOCIDADES = [1, 1.25, 1.5, 1.75, 2, 0.75];
const progresoAudio = () => almacen.leer("sti-audio", {});
const reloj = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

function episodios() {
  const A = window.AUDIOS || {};
  return INDICE.modulos.flatMap((m) => [
    { id: `${m.id}_RES`, m, n: "★", titulo: "Resumen de toda la asignatura" },
    ...m.unidades.map((u) => ({ id: u.id, m, n: u.n, titulo: u.titulo })),
  ].map((e) => ({ ...e, audio: A[e.id] })));
}
const EPISODIOS = episodios();

// Datos de una asignatura para las tarjetas de progreso y su pestaña.
function datos(m) {
  const notas = mejores();
  const prog = progresoAudio();
  const reales = m.unidades.reduce((n, u) => n + ((INDICE.reales || {})[u.id] || 0), 0);
  const eps = EPISODIOS.filter((e) => e.m === m);
  return {
    reales,
    nTests: Math.ceil(reales / POR_EXAMEN),
    nota: notas[`${m.id}/reales`],
    doc1: notas[`${m.id}/doc1`],
    doc2: notas[`${m.id}/doc2`],
    pendientes: m.unidades.reduce((n, u) => n + nFallosEval(u.id), 0),
    listos: eps.filter((e) => e.audio).length,
    escuchados: eps.filter((e) => e.audio && prog[e.id]?.fin).length,
    total: eps.length,
  };
}

// ---------- Pestañas ----------
let pestana = almacen.leer("sti-pestana", INDICE.modulos[0].id);
if (!INDICE.modulos.some((m) => m.id === pestana)) pestana = INDICE.modulos[0].id;

function pintarPestanas() {
  const caja = document.getElementById("pestanas");
  caja.innerHTML = INDICE.modulos.map((m) => {
    const d = datos(m);
    const sel = m.id === pestana;
    return `
    <button type="button" role="tab" id="tab-${m.id}" class="pestana" style="--color:${ESTILO[m.id].color}"
      aria-selected="${sel}" tabindex="${sel ? 0 : -1}" data-m="${m.id}">
      <span class="etiqueta">${esc(m.codigo)}</span>
      <span class="pestana-txt"><strong>${esc(m.nombre)}</strong>
        <small>${d.nTests} tests de evaluación · 2 suplementarios · ${d.listos} podcasts</small></span>
    </button>`;
  }).join("");
  caja.querySelectorAll(".pestana").forEach((b) => b.addEventListener("click", () => elegir(b.dataset.m)));
}

// Flechas izquierda/derecha, Inicio y Fin para moverse entre pestañas con el teclado.
document.getElementById("pestanas").addEventListener("keydown", (ev) => {
  const ids = INDICE.modulos.map((m) => m.id);
  let i = ids.indexOf(pestana);
  if (ev.key === "ArrowRight") i = (i + 1) % ids.length;
  else if (ev.key === "ArrowLeft") i = (i - 1 + ids.length) % ids.length;
  else if (ev.key === "Home") i = 0;
  else if (ev.key === "End") i = ids.length - 1;
  else return;
  ev.preventDefault();
  elegir(ids[i]);
  document.getElementById(`tab-${ids[i]}`).focus();
});

function elegir(id, desplazar = false) {
  pestana = id;
  almacen.guardar("sti-pestana", id);
  document.querySelectorAll(".pestana").forEach((b) => {
    const sel = b.dataset.m === id;
    b.setAttribute("aria-selected", sel);
    b.tabIndex = sel ? 0 : -1;
  });
  document.querySelectorAll(".panel-asig").forEach((p) => { p.hidden = p.dataset.m !== id; });
  if (desplazar) document.getElementById("pestanas").scrollIntoView({ behavior: "smooth", block: "start" });
}

// ---------- Paneles de cada asignatura ----------
function pintarPaneles() {
  const prog = progresoAudio();
  document.getElementById("paneles").innerHTML = INDICE.modulos.map((m) => {
    const d = datos(m);
    const color = ESTILO[m.id].color;
    // Las preguntas reales se reparten en tests de 30; el último se completa repitiendo preguntas del principio.
    const tests = Array.from({ length: d.nTests }, (_, k) => {
      const nuevas = Math.min(POR_EXAMEN, d.reales - k * POR_EXAMEN);
      const detalle = nuevas < POR_EXAMEN ? `${nuevas} nuevas + ${POR_EXAMEN - nuevas} de repaso` : `${POR_EXAMEN} preguntas`;
      return `
          <a class="test" href="${enlace(m.id, `reales&n=${k + 1}`)}" data-m="${m.id}" data-texto="Test ${k + 1} de evaluación">
            <span class="test-num">${k + 1}</span><span class="test-txt"><strong>Test ${k + 1}</strong><small>${detalle}</small></span><span class="flecha" aria-hidden="true">→</span>
          </a>`;
    }).join("");
    const sup = [1, 2].map((k) => `
          <a class="test sup" href="${enlace(m.id, `doc${k}`)}" data-m="${m.id}" data-texto="Test suplementario ${k}">
            <span class="test-num">${k}</span><span class="test-txt"><strong>Examen ${k}</strong><small>${POR_EXAMEN} preguntas${d[`doc${k}`] !== undefined ? ` · mejor nota ${nota1(d[`doc${k}`])}` : ""}</small></span><span class="flecha" aria-hidden="true">→</span>
          </a>`).join("");
    const eps = EPISODIOS.filter((e) => e.m === m);
    const ep = (e) => {
      const p = prog[e.id] || {};
      const pct = e.audio && p.t && p.dur ? Math.min(100, Math.round((p.t / p.dur) * 100)) : 0;
      const estado = !e.audio ? "En preparación" : p.fin ? `${e.audio.d} · escuchado ✓` : pct ? `${e.audio.d} · vas por el ${pct}%` : e.audio.d;
      return `
            <li><button type="button" class="ep${e.audio ? "" : " pendiente"}${p.fin ? " escuchado" : ""}${e.n === "★" ? " resumen-ep" : ""}" data-id="${e.id}" ${e.audio ? "" : "disabled"}>
              <span class="ep-num">${e.n}</span>
              <span class="ep-txt">${e.n === "★" ? "<em>Empieza por aquí</em>" : ""}${esc(e.titulo)}<small>${estado}</small></span>
              <span class="ep-play" aria-hidden="true">${e.audio ? "▶" : "⏳"}</span>
              ${pct && !p.fin ? `<i class="ep-avance" style="width:${pct}%"></i>` : ""}
            </button></li>`;
    };
    return `
    <section class="panel-asig" role="tabpanel" aria-labelledby="tab-${m.id}" data-m="${m.id}" style="--color:${color}" ${m.id === pestana ? "" : "hidden"}>
      <div class="panel-in">
        <div class="col">
          <article class="bloque">
            <header class="bloque-cab">
              <h2>Tests de evaluación <span class="imp-maria">IMPORTANTE MARÍA</span></h2>
              <span class="dato">Mejor nota <strong>${nota1(d.nota)}</strong></span>
            </header>
            <p class="bloque-desc">Preguntas reales de la plataforma, repartidas en tests de ${POR_EXAMEN}.</p>
            <div class="rejilla">${tests}
            </div>
${d.pendientes ? `            <a class="fallos" href="${enlace(m.id, "fallos")}" data-m="${m.id}" data-texto="Repaso de fallos"><span>Repasar fallos de evaluación</span><strong>${d.pendientes}</strong></a>` : ""}
          </article>
          <article class="bloque">
            <header class="bloque-cab"><h2>Test suplementarios</h2></header>
            <p class="bloque-desc">Preguntas de práctica sacadas del temario.</p>
            <div class="rejilla">${sup}
            </div>
          </article>
        </div>
        <article class="bloque col-pod">
          <header class="bloque-cab">
            <h2>🎧 Podcasts de estudio</h2>
            <span class="dato">${d.escuchados} de ${d.listos} escuchados${d.listos < d.total ? ` · ${d.total - d.listos} en preparación` : ""}</span>
          </header>
          <p class="bloque-desc">Dos presentadores te explican cada tema. Sigue sonando aunque cambies de pestaña.</p>
          <ol class="ep-lista">${eps.map(ep).join("")}
          </ol>
        </article>
      </div>
    </section>`;
  }).join("");
}

// ---------- Arriba: Continuar + Mi progreso ----------
const ultimo = () => almacen.leer("sti-ultimo", null);
const recordar = (u) => almacen.guardar("sti-ultimo", { ...u, ts: Date.now() });

function pintarResumen() {
  const u = ultimo();
  const prog = progresoAudio();
  let tarjeta;
  if (u && u.tipo === "audio" && EPISODIOS.some((e) => e.id === u.id && e.audio)) {
    const e = EPISODIOS.find((x) => x.id === u.id);
    const p = prog[e.id] || {};
    tarjeta = { m: e.m, ant: "Seguir escuchando", tit: e.titulo, sub: `${e.m.codigo} · ${e.n === "★" ? "Resumen" : `Tema ${e.n}`} · ${p.fin ? "escuchado entero" : p.t ? `vas por ${reloj(p.t)} de ${e.audio.d}` : e.audio.d}`, boton: "▶ Escuchar", accion: `audio:${e.id}` };
  } else if (u && u.tipo === "test" && u.href) {
    const m = INDICE.modulos.find((x) => x.id === u.m) || INDICE.modulos[0];
    tarjeta = { m, ant: "Continuar donde lo dejaste", tit: u.texto, sub: m.nombre, boton: "Abrir test →", accion: `test:${u.href}` };
  } else {
    const m = INDICE.modulos[0];
    tarjeta = { m, ant: "Empieza aquí", tit: "Test 1 de evaluación", sub: m.nombre, boton: "Abrir test →", accion: `test:${enlace(m.id, "reales&n=1")}` };
  }
  const tarjetas = INDICE.modulos.map((m) => {
    const d = datos(m);
    const pct = d.nota === undefined ? 0 : d.nota * 10;
    return `
      <button type="button" class="prog" style="--color:${ESTILO[m.id].color};--pct:${pct}%" data-m="${m.id}" title="Ir a ${esc(m.nombre)}">
        <span class="prog-cab"><span class="etiqueta">${esc(m.codigo)}</span><span class="prog-nom">${esc(ESTILO[m.id].corto)}</span></span>
        <span class="prog-nota"><strong>${nota1(d.nota)}</strong><small>mejor nota</small></span>
        <span class="prog-barra" aria-hidden="true"><i></i></span>
        <span class="prog-datos"><span>${d.pendientes ? `⚠ ${d.pendientes} fallos por repasar` : "✓ Sin fallos pendientes"}</span><span>🎧 ${d.escuchados}/${d.listos}</span></span>
      </button>`;
  }).join("");
  document.getElementById("resumen").innerHTML = `
    <div class="continuar" style="--color:${ESTILO[tarjeta.m.id].color}">
      <small class="ante">${tarjeta.ant}</small>
      <strong class="cont-tit">${esc(tarjeta.tit)}</strong>
      <span class="cont-sub">${esc(tarjeta.sub)}</span>
      <button type="button" class="btn-continuar" data-accion="${esc(tarjeta.accion)}">${tarjeta.boton}</button>
    </div>
    <div class="progreso">
      <h2 class="titulo-sec">Mi progreso</h2>
      <div class="prog-rejilla">${tarjetas}
      </div>
    </div>`;
  document.querySelectorAll(".prog").forEach((b) => b.addEventListener("click", () => elegir(b.dataset.m, true)));
  document.querySelector(".btn-continuar").addEventListener("click", (ev) => {
    const [tipo, ...resto] = ev.currentTarget.dataset.accion.split(":");
    const valor = resto.join(":");
    if (tipo === "test") { location.href = valor; return; }
    const e = EPISODIOS.find((x) => x.id === valor);
    elegir(e.m.id);
    reproductor.cargar(e);
  });
}

// ---------- Reproductor fijo abajo ----------
const reproductor = (() => {
  const zona = document.getElementById("reproductor");
  zona.innerHTML = `
    <div class="rep-in">
      <div class="rep-info">
        <span class="etiqueta" id="pod-etq">AUDIO</span>
        <div class="rep-txt"><strong id="pod-nombre">—</strong><small id="pod-sub"></small></div>
        <div class="ondas" aria-hidden="true">${"<i></i>".repeat(12)}</div>
      </div>
      <div class="rep-mandos">
        <button type="button" class="rbtn" id="pod-atras" aria-label="Atrás 15 segundos" title="Atrás 15 s">↺15</button>
        <button type="button" class="rbtn grande" id="pod-boton" aria-label="Reproducir">▶</button>
        <button type="button" class="rbtn" id="pod-alante" aria-label="Adelante 15 segundos" title="Adelante 15 s">15↻</button>
        <span class="tiempo" id="pod-actual">0:00</span>
        <input type="range" id="pod-barra" min="0" max="1000" value="0" aria-label="Posición del episodio">
        <span class="tiempo" id="pod-total">0:00</span>
        <button type="button" class="rbtn vel" id="pod-vel" title="Velocidad">1×</button>
        <button type="button" class="rbtn cerrar" id="pod-cerrar" aria-label="Cerrar reproductor" title="Cerrar">✕</button>
      </div>
      <audio id="pod-audio" preload="none"></audio>
    </div>`;
  const $ = (id) => document.getElementById(id);
  const audio = $("pod-audio"), barra = $("pod-barra"), boton = $("pod-boton");
  const lista = EPISODIOS.filter((e) => e.audio);
  let actual = null, vel = 1;

  const guardar = (fin) => {
    if (!actual || !audio.duration) return;
    const p = progresoAudio();
    p[actual.id] = { ...(p[actual.id] || {}), t: fin ? 0 : audio.currentTime, dur: audio.duration, ...(fin ? { fin: true } : {}) };
    almacen.guardar("sti-audio", p);
  };
  const marcar = () => document.querySelectorAll(".ep").forEach((b) => b.classList.toggle("sonando", !!actual && b.dataset.id === actual.id && !audio.paused));
  const cargar = (e, reproducir = true) => {
    guardar();
    actual = e;
    recordar({ tipo: "audio", id: e.id });
    pintarResumen();
    audio.src = `audios/${e.audio.a}`;
    const p = progresoAudio()[e.id];
    audio.addEventListener("loadedmetadata", () => { if (p && p.t && !p.fin && p.t < audio.duration - 5) audio.currentTime = p.t; }, { once: true });
    audio.playbackRate = vel;
    zona.hidden = false;
    document.body.classList.add("con-reproductor");
    zona.style.setProperty("--color", ESTILO[e.m.id].color);
    $("pod-etq").textContent = e.m.codigo;
    $("pod-nombre").textContent = e.titulo;
    $("pod-sub").textContent = e.n === "★" ? `Resumen · ${e.m.nombre}` : `Tema ${e.n} · ${e.m.nombre}`;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: e.titulo, artist: `${e.m.codigo} · Podcast de estudio`, album: "CFGS STI · María Oyonarte", artwork: [{ src: "img/icono-180.png", sizes: "180x180", type: "image/png" }] });
    if (reproducir) audio.play().catch(() => {});
  };
  const salto = (s) => { if (audio.src) audio.currentTime = Math.max(0, Math.min(audio.duration || 0, audio.currentTime + s)); };
  const vecino = (d) => { const i = lista.findIndex((e) => e.id === actual?.id); if (lista[i + d]) cargar(lista[i + d]); };

  // Clic en un episodio (los paneles se repintan, así que se escucha en el contenedor).
  document.getElementById("paneles").addEventListener("click", (ev) => {
    const b = ev.target.closest(".ep:not([disabled])");
    if (b) {
      if (actual && actual.id === b.dataset.id) { audio.paused ? audio.play() : audio.pause(); return; }
      cargar(lista.find((x) => x.id === b.dataset.id));
      return;
    }
    const t = ev.target.closest("a[data-texto]");
    if (t) recordar({ tipo: "test", href: t.getAttribute("href"), texto: `${INDICE.modulos.find((m) => m.id === t.dataset.m).codigo} · ${t.dataset.texto}`, m: t.dataset.m });
  });
  boton.addEventListener("click", () => (audio.paused ? audio.play() : audio.pause()));
  $("pod-atras").addEventListener("click", () => salto(-15));
  $("pod-alante").addEventListener("click", () => salto(15));
  $("pod-vel").addEventListener("click", () => {
    vel = VELOCIDADES[(VELOCIDADES.indexOf(vel) + 1) % VELOCIDADES.length];
    audio.playbackRate = vel; $("pod-vel").textContent = `${vel}×`;
  });
  $("pod-cerrar").addEventListener("click", () => {
    audio.pause();
    zona.hidden = true;
    document.body.classList.remove("con-reproductor");
  });
  barra.addEventListener("input", () => { if (audio.duration) audio.currentTime = (barra.value / 1000) * audio.duration; });
  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    barra.value = Math.round((audio.currentTime / audio.duration) * 1000);
    barra.style.setProperty("--pct", `${(audio.currentTime / audio.duration) * 100}%`);
    $("pod-actual").textContent = reloj(audio.currentTime);
    if (Math.floor(audio.currentTime) % 5 === 0) guardar();
  });
  audio.addEventListener("loadedmetadata", () => { $("pod-total").textContent = reloj(audio.duration); });
  audio.addEventListener("play", () => { boton.textContent = "❚❚"; boton.setAttribute("aria-label", "Pausar"); zona.classList.add("activa"); marcar(); });
  audio.addEventListener("pause", () => { boton.textContent = "▶"; boton.setAttribute("aria-label", "Reproducir"); zona.classList.remove("activa"); guardar(); marcar(); refrescar(); });
  // Al acabar un episodio se marca como escuchado y empieza el siguiente de la misma asignatura.
  audio.addEventListener("ended", () => {
    guardar(true);
    const i = lista.findIndex((e) => e.id === actual.id);
    if (lista[i + 1] && lista[i + 1].m === actual.m) cargar(lista[i + 1]);
    else refrescar();
  });
  window.addEventListener("pagehide", () => guardar());
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    ms.setActionHandler("seekbackward", () => salto(-15));
    ms.setActionHandler("seekforward", () => salto(15));
    ms.setActionHandler("previoustrack", () => vecino(-1));
    ms.setActionHandler("nexttrack", () => vecino(1));
  }
  return { cargar, marcar };
})();

// Repinta lo que depende de notas, fallos y progreso (sin tocar el reproductor).
function refrescar() {
  pintarResumen();
  pintarPestanas();
  pintarPaneles();
  reproductor.marcar();
}

const pregunta = document.getElementById("preguntame");
if (NOTEBOOK) { pregunta.href = NOTEBOOK; pregunta.hidden = false; }

// Altura de la barra superior, para que las pestañas queden pegadas justo debajo al bajar.
const medirBarra = () => document.documentElement.style.setProperty("--alto-barra", `${document.querySelector(".barra").offsetHeight}px`);
new ResizeObserver(medirBarra).observe(document.querySelector(".barra"));

// Al volver de un examen con el botón Atrás, actualiza notas y fallos.
window.addEventListener("pageshow", (e) => { if (e.persisted) refrescar(); });
pintarResumen();
pintarPestanas();
pintarPaneles();
