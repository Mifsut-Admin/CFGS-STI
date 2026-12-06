// Página de inicio CFGS STI: botonera de asignaturas y, en cada asignatura, una sola botonera para todo:
// arriba la prueba semestral y todas las preguntas reales; debajo, los exámenes de cada unidad.
// Los exámenes se abren en examen.html?u=<unidad>&t=<1|2|azar|oficial|fallos>.
// Datos: data/indice.js (módulos y unidades) y, en el navegador, la mejor nota y los fallos (comun.js).

const app = document.getElementById("app");
const ESTILO = {
  M1: { clase: "c-cian", color: "#62e7f2" },
  M2: { clase: "c-violeta", color: "#b48cff" },
  M3: { clase: "c-ambar", color: "#ffc857" },
  M4: { clase: "c-rosa", color: "#ff7fd6" },
};
const enlace = (id, modo) => `examen.html?u=${id}&t=${modo}`;
const nFallos = (id) => (fallos()[id] || []).length;

// Botones de toda la asignatura: la prueba semestral y todas las preguntas reales de sus unidades.
function principales(m) {
  const notas = mejores();
  const reales = m.unidades.reduce((n, u) => n + ((INDICE.reales || {})[u.id] || 0), 0);
  const pendientes = m.unidades.reduce((n, u) => n + nFallos(u.id), 0);
  const lista = [
    { modo: "semestral", nombre: MODOS.semestral, n: (INDICE.semestral || {})[m.id] || 40, nota: notas[`${m.id}/semestral`] },
    { modo: "reales", nombre: MODOS.reales, n: reales, nota: notas[`${m.id}/reales`] },
  ];
  if (pendientes) lista.push({ modo: "fallos", nombre: "Repasar fallos", n: pendientes });
  return lista;
}

// Una unidad está superada si tiene aprobados los dos exámenes de 30 preguntas.
function superada(id) {
  const n = mejores();
  return (n[`${id}/1`] ?? 0) >= 5 && (n[`${id}/2`] ?? 0) >= 5;
}

function pintarBotonera(vista) {
  const botones = INDICE.modulos.map((m) => ({ href: `#${m.id}`, clase: ESTILO[m.id].clase, texto: m.codigo, id: m.id, titulo: m.nombre }));
  document.getElementById("botonera").innerHTML = botones.map((b) => `
    <a class="neon ${b.clase}" href="${b.href}" title="${esc(b.titulo)}" aria-pressed="${vista === b.id}"><span class="txt">${esc(b.texto)}</span></a>`).join("") + (NOTEBOOK ? `
    <a class="neon c-verde preguntame" href="${NOTEBOOK}" target="_blank" rel="noopener" title="Resolver dudas con el cuaderno de NotebookLM"><span class="txt">❓ Pregúntame</span></a>` : "");
  document.getElementById("botonera").classList.toggle("con-preguntame", !!NOTEBOOK);
}

// Saludo a María con un resumen de su progreso guardado.
function pintarSaludo() {
  const notas = Object.values(mejores());
  const unidades = INDICE.modulos.flatMap((m) => m.unidades);
  const pendientes = unidades.reduce((n, u) => n + nFallos(u.id), 0);
  const aprobadas = INDICE.modulos.filter((m) => (mejores()[`${m.id}/semestral`] ?? 0) >= 5).length;
  const media = notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null;
  const n = ALUMNA.nombre;
  let frase;
  if (!notas.length) frase = `Bienvenida a tu web de estudio, ${n}. Elige una asignatura y empieza por la prueba semestral: cada respuesta trae su explicación.`;
  else if (pendientes) frase = `Vas avanzando, ${n}. Tienes ${pendientes} preguntas falladas en el botón rojo «Repasar fallos» de cada asignatura: son las que más te ayudan a subir nota.`;
  else if (aprobadas === INDICE.modulos.length) frase = `¡Lo tienes, ${n}! Has aprobado las cuatro pruebas. Repasa todas las preguntas reales para llegar al examen a tope.`;
  else frase = `¡Muy bien, ${n}! No tienes fallos pendientes. Sigue con la siguiente asignatura.`;
  document.getElementById("saludo").innerHTML = `
    <div>
      <h2>${saludo()}, ${esc(n)} 👋</h2>
      <p>${esc(frase)}</p>
    </div>
    <div class="cifras">
      <div class="cifra"><strong>${notas.length}</strong><span>Exámenes hechos</span></div>
      <div class="cifra"><strong>${media === null ? "—" : media.toFixed(1)}</strong><span>Nota media</span></div>
      <div class="cifra"><strong>${aprobadas}/${INDICE.modulos.length}</strong><span>Pruebas aprobadas</span></div>
      <div class="cifra"><strong>${pendientes}</strong><span>Fallos por repasar</span></div>
    </div>`;
}

function pintarFranja() {
  // Mejor nota de la prueba semestral de cada asignatura.
  document.getElementById("franja").innerHTML = INDICE.modulos.map((m) => {
    const nota = mejores()[`${m.id}/semestral`];
    return `
      <a class="medidor" href="#${m.id}" style="--color:${ESTILO[m.id].color}">
        <div class="fila"><span>${esc(m.nombre)}</span><strong>${nota === undefined ? "—" : nota.toFixed(1)}</strong></div>
        <div class="barra"><span style="width:${(nota || 0) * 10}%"></span></div>
      </a>`;
  }).join("");
}

// Tarjeta que gira al pasar el ratón: delante el examen, detrás "Empezar" con su descripción.
function botonExamen(id, t) {
  const clase = { "1": "c-violeta", "2": "c-violeta", azar: "c-cian", oficial: "c-azul", fallos: "c-rojo", semestral: "c-verde", reales: "c-azul" }[t.modo];
  const detalle = t.modo === "fallos" ? `${t.n ?? nFallos(id)} preguntas`
    : t.nota !== undefined ? `Mejor nota ${t.nota.toFixed(2)}` : t.modo === "oficial" ? `${(INDICE.reales || {})[id] || 10} preguntas reales`
    : t.modo === "semestral" ? `${t.n} preguntas del examen` : t.modo === "reales" ? `${t.n} preguntas` : "30 preguntas";
  const dorso = { "1": "Preguntas 1 a 30 del tema", "2": "Preguntas 31 a 60 del tema", azar: "30 al azar entre las 60",
    oficial: "Autoevaluación + prueba semestral", fallos: "Acierta y desaparecen",
    semestral: "Las 40 de diciembre, mezcladas", reales: "Todas las unidades, mezcladas" }[t.modo];
  return `
    <a class="giro ${clase}" href="${enlace(id, t.modo)}" aria-label="${esc(t.nombre)} · ${esc(detalle)}">
      <span class="interior">
        <span class="cara frente">${esc(t.nombre)}<small>${esc(detalle)}</small></span>
        <span class="cara dorso" aria-hidden="true">▶ Empezar<small>${esc(dorso)}</small></span>
      </span>
    </a>`;
}

function vistaModulo(idModulo) {
  const m = INDICE.modulos.find((x) => x.id === idModulo) || INDICE.modulos[0];
  app.innerHTML = `
    <section class="panel" style="--color:${ESTILO[m.id].color}" aria-labelledby="t-mod">
      <div class="modulo-cab">
        <span class="etiqueta">${esc(m.codigo)}</span>
        <h2 id="t-mod">${esc(m.nombre)}</h2>
      </div>
      <p class="ayuda">Practica con las preguntas reales: las de la prueba semestral y las de las autoevaluaciones. Cada fallo resta un tercio de acierto.</p>
      <div class="examenes destacados">${principales(m).map((t) => botonExamen(m.id, t)).join("")}</div>
    </section>`;
}

function enrutar() {
  const vista = location.hash.replace(/^#\/?/, "") || almacen.leer("sti-modulo", "M1");
  pintarBotonera(vista);
  pintarSaludo();
  pintarFranja();
  const id = INDICE.modulos.some((m) => m.id === vista) ? vista : "M1";
  almacen.guardar("sti-modulo", id);
  vistaModulo(id);
}
window.addEventListener("hashchange", enrutar);
// Al volver de un examen con el botón Atrás, actualiza notas y fallos.
window.addEventListener("pageshow", (e) => { if (e.persisted) enrutar(); });
enrutar();
