// Módulos y unidades. El "id" de cada unidad coincide con su archivo data/<id>.js
window.INDICE = {
  // Unidades cuyas preguntas ya están publicadas en data/
  listas: [
    "M1_U01", "M1_U02", "M1_U03", "M1_U04", "M1_U05", "M1_U06", "M1_U07", "M1_U08", "M1_U09",
    "M2_U01", "M2_U02", "M2_U03", "M2_U04", "M2_U05", "M2_U06",
    "M3_U01", "M3_U02", "M3_U03", "M3_U04", "M3_U05", "M3_U06", "M3_U07", "M3_U08",
    "M4_U01", "M4_U02", "M4_U03", "M4_U04", "M4_U05", "M4_U06", "M4_U07", "M4_U08", "M4_U09",
  ],
  // Unidades con autoevaluación oficial de la plataforma (data/<id>_oficial.js)
  oficiales: [
    "M1_U01", "M1_U02", "M1_U03", "M1_U04", "M1_U05", "M1_U06", "M1_U07", "M1_U08", "M1_U09",
    "M2_U01", "M2_U02", "M2_U03", "M2_U04", "M2_U05", "M2_U06",
    "M3_U01", "M3_U02", "M3_U03", "M3_U04", "M3_U05", "M3_U06", "M3_U07", "M3_U08",
    "M4_U01", "M4_U02", "M4_U03", "M4_U04", "M4_U05", "M4_U06", "M4_U07", "M4_U08", "M4_U09",
  ],
  // Nº de preguntas reales por unidad (autoevaluación + prueba semestral de diciembre 2026)
  reales: {"M1_U01": 12, "M1_U02": 14, "M1_U03": 13, "M1_U04": 11, "M1_U05": 14, "M1_U06": 14, "M1_U07": 10, "M1_U08": 12, "M1_U09": 11, "M2_U01": 16, "M2_U02": 14, "M2_U03": 13, "M2_U04": 15, "M2_U05": 14, "M2_U06": 13, "M3_U01": 13, "M3_U02": 14, "M3_U03": 15, "M3_U04": 15, "M3_U05": 13, "M3_U06": 13, "M3_U07": 13, "M3_U08": 13, "M4_U01": 12, "M4_U02": 12, "M4_U03": 13, "M4_U04": 13, "M4_U05": 12, "M4_U06": 12, "M4_U07": 12, "M4_U08": 12, "M4_U09": 12},
  modulos: [
    {
      id: "M1", codigo: "CIST", nombre: "Configuración de infraestructuras de sistemas de telecomunicaciones",
      unidades: [
        { id: "M1_U01", n: 1, titulo: "Introducción a la infraestructura común de telecomunicaciones (ICT)" },
        { id: "M1_U02", n: 2, titulo: "Comunicaciones radioeléctricas y servicios de radiodifusión" },
        { id: "M1_U03", n: 3, titulo: "Componentes de un sistema de recepción de la señal de TV" },
        { id: "M1_U04", n: 4, titulo: "Recepción y distribución de la señal de televisión terrestre" },
        { id: "M1_U05", n: 5, titulo: "Recepción y distribución de la señal de televisión satélite" },
        { id: "M1_U06", n: 6, titulo: "Comunicaciones de banda ancha" },
        { id: "M1_U07", n: 7, titulo: "Acceso a los servicios de telecomunicaciones" },
        { id: "M1_U08", n: 8, titulo: "Infraestructura y canalizaciones de la ICT" },
        { id: "M1_U09", n: 9, titulo: "Instalaciones de interfonía y videoportería" },
      ],
    },
    {
      id: "M2", codigo: "EST", nombre: "Elementos de sistemas de telecomunicaciones",
      unidades: [
        { id: "M2_U01", n: 1, titulo: "Caracterización de los sistemas de telecomunicaciones" },
        { id: "M2_U02", n: 2, titulo: "Dispositivos básicos de telecomunicaciones" },
        { id: "M2_U03", n: 3, titulo: "Determinación de las características de antenas de transmisión-recepción" },
        { id: "M2_U04", n: 4, titulo: "Calidad de las señales en líneas de transmisión" },
        { id: "M2_U05", n: 5, titulo: "Medios guiados de transmisión" },
        { id: "M2_U06", n: 6, titulo: "Evaluación de la calidad de las señales de audio y vídeo" },
      ],
    },
    {
      id: "M3", codigo: "GPIT", nombre: "Gestión de proyectos de instalaciones de telecomunicaciones",
      unidades: [
        { id: "M3_U01", n: 1, titulo: "Documentación técnico-administrativa de las instalaciones" },
        { id: "M3_U02", n: 2, titulo: "Elaboración de planos y esquemas de instalaciones de telecomunicaciones" },
        { id: "M3_U03", n: 3, titulo: "Elaboración de presupuestos de las instalaciones de telecomunicaciones" },
        { id: "M3_U04", n: 4, titulo: "Planificación del aprovisionamiento para el montaje y mantenimiento" },
        { id: "M3_U05", n: 5, titulo: "Planificación del montaje de instalaciones de telecomunicaciones" },
        { id: "M3_U06", n: 6, titulo: "Elaboración de manuales y documentos" },
        { id: "M3_U07", n: 7, titulo: "Planificación del mantenimiento de las instalaciones de telecomunicaciones" },
        { id: "M3_U08", n: 8, titulo: "Gestión del montaje y mantenimiento" },
      ],
    },
    {
      id: "M4", codigo: "IPE I", nombre: "Itinerario personal para la empleabilidad I",
      unidades: [
        { id: "M4_U01", n: 1, titulo: "Empleo y competencias profesionales actuales" },
        { id: "M4_U02", n: 2, titulo: "Evaluación de riesgos profesionales" },
        { id: "M4_U03", n: 3, titulo: "Medidas de prevención y protección en la empresa" },
        { id: "M4_U04", n: 4, titulo: "Condiciones laborales I" },
        { id: "M4_U05", n: 5, titulo: "Condiciones laborales II" },
        { id: "M4_U06", n: 6, titulo: "Condiciones laborales III" },
        { id: "M4_U07", n: 7, titulo: "Seguridad Social" },
        { id: "M4_U08", n: 8, titulo: "Potencial profesional y auto-orientación laboral" },
        { id: "M4_U09", n: 9, titulo: "Aprendizaje autónomo y herramientas digitales" },
      ],
    },
  ],
};
