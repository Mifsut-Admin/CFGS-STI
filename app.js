// Página de inicio CFGS STI: una sola botonera arriba. Cada asignatura es una tarjeta partida en dos
// en dos bloques separados: TESTS DE EVALUACIÓN (solo preguntas oficiales: tests de 30 reales
// y repaso de fallos) y TEST SUPLEMENTARIOS (solo preguntas de práctica sacadas del temario).
// Los exámenes se abren en examen.html?u=<asignatura>&t=<reales&n=<nº>|fallos|doc1|doc2>.
// Datos: data/indice.js (módulos y unidades) y, en el navegador, la mejor nota y los fallos (comun.js).

const ESTILO = {
  M1: { clase: "c-cian", color: "#62e7f2" },
  M2: { clase: "c-violeta", color: "#b48cff" },
  M3: { clase: "c-ambar", color: "#ffc857" },
};
const enlace = (id, modo) => `examen.html?u=${id}&t=${modo}`;
const nFallos = (id) => (fallos()[id] || []).length;
// Fallos solo de preguntas de evaluación (las oficiales se guardan con clave "o<n>").
const nFallosEval = (id) => (fallos()[id] || []).filter((k) => String(k).startsWith("o")).length;

// Una unidad está superada si tiene aprobados los dos exámenes de 30 preguntas.
function superada(id) {
  const n = mejores();
  return (n[`${id}/1`] ?? 0) >= 5 && (n[`${id}/2`] ?? 0) >= 5;
}

// Botonera: una tarjeta por asignatura con sus dos mitades y, si hay fallos, el repaso.
function pintarBotonera() {
  const notas = mejores();
  const tarjetas = INDICE.modulos.map((m) => {
    const reales = m.unidades.reduce((n, u) => n + ((INDICE.reales || {})[u.id] || 0), 0);
    const pendientes = m.unidades.reduce((n, u) => n + nFallosEval(u.id), 0);
    const nota = notas[`${m.id}/reales`];
    const clase = ESTILO[m.id].clase;
    // Las preguntas reales se reparten en tests de 30; el último se completa repitiendo preguntas del principio.
    const testsReales = (total) => Array.from({ length: Math.ceil(total / POR_EXAMEN) }, (_, k) => {
      const nuevas = Math.min(POR_EXAMEN, total - k * POR_EXAMEN);
      return mitad(`reales&n=${k + 1}`, `Test ${k + 1}`, nuevas < POR_EXAMEN ? `${nuevas} nuevas + ${POR_EXAMEN - nuevas} de repaso` : `${POR_EXAMEN} preguntas`);
    }).join("");
    const mitad = (modo, texto, detalle) => `
        <a class="neon ${clase} mitad" href="${enlace(m.id, modo)}"><span class="txt">${texto}</span><small>${detalle}</small></a>`;
    return `
    <div class="asig" style="--color:${ESTILO[m.id].color}">
      <div class="asig-cab">
        <span class="etiqueta">${esc(m.codigo)}</span>
        <span class="asig-nom">${esc(m.nombre)}</span>
        <strong class="asig-nota" title="Mejor nota en los tests de preguntas reales">${nota === undefined ? "—" : nota.toFixed(1)}</strong>
      </div>
      <div class="asig-sec eval">⭐ Tests de evaluación <span class="imp-maria">IMPORTANTE MARÍA</span></div>
      <div class="asig-par reales-par">${testsReales(reales)}
      </div>
${pendientes ? `
      <a class="neon c-rojo fallos-asig" href="${enlace(m.id, "fallos")}"><span class="txt">Repasar fallos de evaluación · ${pendientes}</span></a>` : ""}
      <div class="asig-sec doc">TEST SUPLEMENTARIOS</div>
      <div class="asig-par">
        <a class="neon c-gris doc-asig" href="${enlace(m.id, "doc1")}"><span class="txt">Examen 1</span><small>${POR_EXAMEN} preguntas</small></a>
        <a class="neon c-gris doc-asig" href="${enlace(m.id, "doc2")}"><span class="txt">Examen 2</span><small>${POR_EXAMEN} preguntas</small></a>
      </div>
    </div>`;
  }).join("");
  document.getElementById("botonera").innerHTML = tarjetas + (NOTEBOOK ? `
    <a class="neon c-verde preguntame" href="${NOTEBOOK}" target="_blank" rel="noopener" title="Resolver dudas con el cuaderno de NotebookLM"><span class="txt">❓ Pregúntame</span></a>` : "");
}

// ---------- Podcasts de estudio ----------
// Lista de episodios por asignatura (resumen + un episodio por tema) y una consola de reproducción.
// Se recuerda por dónde iba cada episodio y cuáles se han escuchado enteros (clave "sti-audio").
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

function pintarPodcasts() {
  const zona = document.getElementById("podcasts");
  if (!zona) return;
  const lista = episodios();
  const prog = progresoAudio();
  const listos = lista.filter((e) => e.audio).length;
  const columnas = INDICE.modulos.map((m) => `
      <div class="pod-asig" style="--color:${ESTILO[m.id].color}">
        <div class="pod-asig-cab"><span class="etiqueta">${esc(m.codigo)}</span><span>${esc(m.nombre)}</span></div>
        <ol class="pod-lista">${lista.filter((e) => e.m === m).map((e) => {
          const p = prog[e.id] || {};
          const pct = e.audio && p.t ? Math.min(100, Math.round((p.t / p.dur) * 100) || 0) : 0;
          return `
          <li><button class="pod-ep${e.audio ? "" : " pendiente"}${p.fin ? " escuchado" : ""}" data-id="${e.id}" ${e.audio ? "" : "disabled"}>
            <span class="pod-num">${e.n}</span>
            <span class="pod-txt">${esc(e.titulo)}<small>${e.audio ? `${e.audio.d || ""}${p.fin ? " · escuchado ✓" : pct ? ` · vas por el ${pct}%` : ""}` : "En preparación"}</small></span>
            <span class="pod-play" aria-hidden="true">${e.audio ? "▶" : "⏳"}</span>
            ${pct && !p.fin ? `<i class="pod-avance" style="width:${pct}%"></i>` : ""}
          </button></li>`;
        }).join("")}
        </ol>
      </div>`).join("");
  zona.innerHTML = `
    <h2 class="pod-titulo-sec"><span>🎧 Podcasts de estudio</span><small>${listos} de ${lista.length} episodios</small></h2>
    <div class="pod-consola" id="pod-consola" style="--color:var(--cyan)">
      <div class="pod-visor">
        <span class="etiqueta" id="pod-etq">AUDIO</span>
        <div class="pod-ahora"><small id="pod-sub">Elige un episodio de la lista</small><strong id="pod-nombre">Dos presentadores te explican cada tema</strong></div>
        <div class="pod-ondas" aria-hidden="true">${"<i></i>".repeat(24)}</div>
      </div>
      <div class="pod-mandos">
        <button class="pod-btn" id="pod-atras" title="Atrás 15 segundos" aria-label="Atrás 15 segundos">↺15</button>
        <button class="pod-btn grande" id="pod-boton" title="Reproducir o pausar" aria-label="Reproducir">▶</button>
        <button class="pod-btn" id="pod-alante" title="Adelante 15 segundos" aria-label="Adelante 15 segundos">15↻</button>
        <span class="pod-tiempo" id="pod-actual">0:00</span>
        <input type="range" id="pod-barra" min="0" max="1000" value="0" aria-label="Posición del episodio">
        <span class="pod-tiempo" id="pod-total">0:00</span>
        <button class="pod-btn vel" id="pod-vel" title="Velocidad">1×</button>
      </div>
      <audio id="pod-audio" preload="none"></audio>
    </div>
    <div class="pod-columnas">${columnas}
    </div>`;
  prepararConsola();
}

let actual = null;
function prepararConsola() {
  const $ = (id) => document.getElementById(id);
  const audio = $("pod-audio"), barra = $("pod-barra"), boton = $("pod-boton"), consola = $("pod-consola");
  const lista = episodios().filter((e) => e.audio);
  const guardar = (fin) => {
    if (!actual || !audio.duration) return;
    const p = progresoAudio();
    p[actual.id] = { ...(p[actual.id] || {}), t: fin ? 0 : audio.currentTime, dur: audio.duration, ...(fin ? { fin: true } : {}) };
    almacen.guardar("sti-audio", p);
  };
  const marcar = () => document.querySelectorAll(".pod-ep").forEach((b) => b.classList.toggle("sonando", !!actual && b.dataset.id === actual.id));
  const cargar = (e, reproducir = true) => {
    guardar();
    actual = e;
    audio.src = `audios/${e.audio.a}`;
    const p = progresoAudio()[e.id];
    audio.addEventListener("loadedmetadata", () => { if (p && p.t && !p.fin && p.t < audio.duration - 5) audio.currentTime = p.t; }, { once: true });
    audio.playbackRate = Number(consola.dataset.vel || 1);
    consola.style.setProperty("--color", ESTILO[e.m.id].color);
    $("pod-etq").textContent = e.m.codigo;
    $("pod-sub").textContent = e.n === "★" ? e.m.nombre : `${e.m.nombre} · Tema ${e.n}`;
    $("pod-nombre").textContent = e.titulo;
    if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: e.titulo, artist: `${e.m.codigo} · Podcast de estudio`, album: "CFGS STI · María Oyonarte", artwork: [{ src: "img/icono-180.png", sizes: "180x180", type: "image/png" }] });
    marcar();
    if (reproducir) audio.play().catch(() => {});
  };
  const salto = (s) => { if (audio.src) audio.currentTime = Math.max(0, Math.min((audio.duration || 0), audio.currentTime + s)); };
  const vecino = (d) => { const i = lista.findIndex((e) => e.id === actual?.id); const e = lista[i + d]; if (e) cargar(e); };

  document.querySelectorAll(".pod-ep:not([disabled])").forEach((b) => b.addEventListener("click", () => {
    const e = lista.find((x) => x.id === b.dataset.id);
    if (actual && actual.id === e.id) { audio.paused ? audio.play() : audio.pause(); return; }
    cargar(e);
    consola.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }));
  boton.addEventListener("click", () => { if (!audio.src) { if (lista[0]) cargar(lista[0]); return; } audio.paused ? audio.play() : audio.pause(); });
  $("pod-atras").addEventListener("click", () => salto(-15));
  $("pod-alante").addEventListener("click", () => salto(15));
  $("pod-vel").addEventListener("click", () => {
    const v = VELOCIDADES[(VELOCIDADES.indexOf(Number(consola.dataset.vel || 1)) + 1) % VELOCIDADES.length];
    consola.dataset.vel = v; audio.playbackRate = v; $("pod-vel").textContent = `${v}×`;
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
  audio.addEventListener("play", () => { boton.textContent = "❚❚"; boton.setAttribute("aria-label", "Pausar"); consola.classList.add("activa"); });
  audio.addEventListener("pause", () => { boton.textContent = "▶"; boton.setAttribute("aria-label", "Reproducir"); consola.classList.remove("activa"); guardar(); });
  // Al acabar un episodio se marca como escuchado y empieza el siguiente de la misma asignatura.
  audio.addEventListener("ended", () => {
    guardar(true);
    const b = document.querySelector(`.pod-ep[data-id="${actual.id}"]`);
    if (b) { b.classList.add("escuchado"); b.querySelector("small").textContent = `${actual.audio.d || ""} · escuchado ✓`; b.querySelector(".pod-avance")?.remove(); }
    const i = lista.findIndex((e) => e.id === actual.id);
    if (lista[i + 1] && lista[i + 1].m === actual.m) cargar(lista[i + 1]);
  });
  window.addEventListener("pagehide", () => guardar());
  if ("mediaSession" in navigator) {
    const ms = navigator.mediaSession;
    ms.setActionHandler("seekbackward", () => salto(-15));
    ms.setActionHandler("seekforward", () => salto(15));
    ms.setActionHandler("previoustrack", () => vecino(-1));
    ms.setActionHandler("nexttrack", () => vecino(1));
  }
}

function pintar() {
  pintarBotonera();
}
// Al volver de un examen con el botón Atrás, actualiza notas y fallos.
window.addEventListener("pageshow", (e) => { if (e.persisted) pintar(); });
pintar();
pintarPodcasts();

// ---------- Instalar la web como aplicación ----------
// Chrome y Edge avisan (beforeinstallprompt) cuando la web se puede instalar: entonces aparece el botón.
// Si ya está instalada o el navegador no lo permite (Safari: Compartir → Añadir a pantalla de inicio), no se muestra.
(() => {
  const boton = document.getElementById("instalar");
  if (!boton) return;
  let aviso = null;
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); aviso = e; boton.hidden = false; });
  boton.addEventListener("click", async () => {
    if (!aviso) return;
    aviso.prompt();
    await aviso.userChoice;
    aviso = null; boton.hidden = true;
  });
  window.addEventListener("appinstalled", () => { boton.hidden = true; });
})();
