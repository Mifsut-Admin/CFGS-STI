// Página de inicio CFGS STI: una sola botonera arriba. Cada asignatura es una tarjeta partida en dos
// (prueba semestral | todas las preguntas reales), un botón de práctica mezclada (preguntas de práctica
// y reales al azar, con las reales marcadas IMPORTANTE) y, si hay fallos, un botón para repasarlos.
// Los exámenes se abren en examen.html?u=<asignatura>&t=<semestral|reales|practica|fallos>.
// Datos: data/indice.js (módulos y unidades) y, en el navegador, la mejor nota y los fallos (comun.js).

const ESTILO = {
  M1: { clase: "c-cian", color: "#62e7f2" },
  M2: { clase: "c-violeta", color: "#b48cff" },
  M3: { clase: "c-ambar", color: "#ffc857" },
  M4: { clase: "c-rosa", color: "#ff7fd6" },
};
const enlace = (id, modo) => `examen.html?u=${id}&t=${modo}`;
const nFallos = (id) => (fallos()[id] || []).length;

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
    const pendientes = m.unidades.reduce((n, u) => n + nFallos(u.id), 0);
    const nota = notas[`${m.id}/semestral`];
    const clase = ESTILO[m.id].clase;
    const mitad = (modo, texto, detalle) => `
        <a class="neon ${clase} mitad" href="${enlace(m.id, modo)}"><span class="txt">${texto}</span><small>${detalle}</small></a>`;
    return `
    <div class="asig" style="--color:${ESTILO[m.id].color}">
      <div class="asig-cab">
        <span class="etiqueta">${esc(m.codigo)}</span>
        <span class="asig-nom">${esc(m.nombre)}</span>
        <strong class="asig-nota" title="Mejor nota en la prueba semestral">${nota === undefined ? "—" : nota.toFixed(1)}</strong>
      </div>
      <div class="asig-par">${mitad("semestral", "Prueba semestral", `${(INDICE.semestral || {})[m.id] || 40} preguntas`)}${mitad("reales", "Todas las reales", `${reales} preguntas`)}
      </div>
      <a class="neon c-verde practica-asig" href="${enlace(m.id, "practica")}"><span class="txt">Práctica mezclada</span><small>${PRACTICA} al azar · oficiales = ⭐ IMPORTANTE</small></a>${pendientes ? `
      <a class="neon c-rojo fallos-asig" href="${enlace(m.id, "fallos")}"><span class="txt">Repasar fallos · ${pendientes}</span></a>` : ""}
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
