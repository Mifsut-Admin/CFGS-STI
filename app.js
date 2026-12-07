// Página de inicio CFGS STI: una sola botonera arriba. Cada asignatura es una tarjeta partida en dos
// en dos bloques separados: TESTS DE EVALUACIÓN (solo preguntas oficiales: prueba semestral, tests de 30 reales
// y repaso de fallos) y TESTS DE LA DOCUMENTACIÓN (solo preguntas de práctica sacadas del temario).
// Los exámenes se abren en examen.html?u=<asignatura>&t=<semestral|reales&n=<nº>|fallos|doc1|doc2>.
// Datos: data/indice.js (módulos y unidades) y, en el navegador, la mejor nota y los fallos (comun.js).

const ESTILO = {
  M1: { clase: "c-cian", color: "#62e7f2" },
  M2: { clase: "c-violeta", color: "#b48cff" },
  M3: { clase: "c-ambar", color: "#ffc857" },
  M4: { clase: "c-rosa", color: "#ff7fd6" },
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
    const nota = notas[`${m.id}/semestral`];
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
        <strong class="asig-nota" title="Mejor nota en la prueba semestral">${nota === undefined ? "—" : nota.toFixed(1)}</strong>
      </div>
      <div class="asig-sec eval">⭐ Tests de evaluación <span class="imp-maria">IMPORTANTE MARÍA</span></div>
      ${mitad("semestral", "Prueba semestral", `${(INDICE.semestral || {})[m.id] || 40} preguntas`).replace("mitad", "mitad semestral-asig")}
      <div class="asig-sub">Preguntas reales en tests de ${POR_EXAMEN} · ${reales} en total</div>
      <div class="asig-par reales-par">${testsReales(reales)}
      </div>
${pendientes ? `
      <a class="neon c-rojo fallos-asig" href="${enlace(m.id, "fallos")}"><span class="txt">Repasar fallos de evaluación · ${pendientes}</span></a>` : ""}
      <div class="asig-sec doc">📘 Tests de la documentación · práctica</div>
      <div class="asig-par">
        <a class="neon c-gris doc-asig" href="${enlace(m.id, "doc1")}"><span class="txt">Examen 1</span><small>${POR_EXAMEN} preguntas</small></a>
        <a class="neon c-gris doc-asig" href="${enlace(m.id, "doc2")}"><span class="txt">Examen 2</span><small>${POR_EXAMEN} preguntas</small></a>
      </div>
    </div>`;
  }).join("");
  document.getElementById("botonera").innerHTML = tarjetas + (NOTEBOOK ? `
    <a class="neon c-verde preguntame" href="${NOTEBOOK}" target="_blank" rel="noopener" title="Resolver dudas con el cuaderno de NotebookLM"><span class="txt">❓ Pregúntame</span></a>` : "");
}

function pintar() {
  pintarBotonera();
}
// Al volver de un examen con el botón Atrás, actualiza notas y fallos.
window.addEventListener("pageshow", (e) => { if (e.persisted) pintar(); });
pintar();
