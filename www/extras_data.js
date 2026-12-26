/* Ampliación oficial Me Resbala v1.0 — Conserva 100% de data.js original y añade:
   - 2 pruebas míticas extra (¿Está Consuelo? A Oscuras y Fotomímica Express)
   - Grafismos de cortinillas/cabeceras para las 10 pruebas
   - Autopromos TV oficiales
   - Especiales decorados (🆕 INVENTADO, Normal por defecto)
   - Tienda de monedas estilo Gossip Harbor (🆕 INVENTADO, apagada por defecto, sin dinero real)
   - Chat con personajes del plató (🆕 INVENTADO) */
(function () {
  if (!window.MR_DATA) return;

  // Añadir 2 pruebas míticas jugables si no existen
  const extraTrials = [
    { id: "consuelo", name: "¿Está Consuelo?", icon: "🔦", tag: "A oscuras · Encuentra pistas sin tropezar" },
    { id: "fotomimica", name: "Fotomímica Express", icon: "📸", tag: "Mímica rápida · Adivina la escena" }
  ];
  extraTrials.forEach((t) => {
    if (!MR_DATA.trials.some((x) => x.id === t.id)) MR_DATA.trials.push(t);
  });

  // Grafismos de cabecera/cortinilla por prueba
  MR_DATA.curtains = {
    pendiente:   { title: "TEATRO DE PENDIENTE", sub: "22,5° DE PURA GRAVEDAD", bg: "linear-gradient(135deg,#0c4a6e,#1d4ed8,#7c3aed)", badge: "PRUEBA ESTRELLA" },
    corrientes:  { title: "PALABRAS CORRIENTES", sub: "¡CUIDADO CON EL CALAMBRE!", bg: "linear-gradient(135deg,#7c2d12,#ea580c,#facc15)", badge: "ALTA TENSIÓN" },
    giros:       { title: "GIROS LINGÜÍSTICOS", sub: "SIN PATINAR NI MAREARSE", bg: "linear-gradient(135deg,#064e3b,#059669,#06b6d4)", badge: "VELOCIDAD" },
    altura:      { title: "ENTREVISTA DE ALTURA", sub: "SI FALLAS... ¡ARRIBA AL TECHO!", bg: "linear-gradient(135deg,#312e81,#4f46e5,#38bdf8)", badge: "LETRA PROHIBIDA" },
    transmision: { title: "TRANSMISIÓN IMPOSIBLE", sub: "TELÉFONO DE MÍMICA EN DIRECTO", bg: "linear-gradient(135deg,#831843,#db2777,#f43f5e)", badge: "7 EN FILA" },
    alfabody:    { title: "ALFABODY", sub: "LETRAS CON EL CUERPO DESDE EL TECHO", bg: "linear-gradient(135deg,#1e3a8a,#2563eb,#38bdf8)", badge: "PLANO CENITAL" },
    noticias:    { title: "APENAS 3 NOTICIAS", sub: "PROHIBIDO REÍRSE EN EL TELEDIARIO", bg: "linear-gradient(135deg,#1e293b,#0f172a,#ef4444)", badge: "INFORMATIVO" },
    carton:      { title: "SE TE VE EL CARTÓN", sub: "¿QUIÉN ERES? SOLO SÍ O NO", bg: "linear-gradient(135deg,#713f12,#ca8a04,#facc15)", badge: "FAMOSO SECRETO" },
    consuelo:    { title: "¿ESTÁ CONSUELO?", sub: "PRUEBA A OSCURAS EN EL PLATÓ", bg: "linear-gradient(135deg,#020617,#1e1b4b,#6366f1)", badge: "A OSCURAS" },
    fotomimica:  { title: "FOTOMÍMICA EXPRESS", sub: "CONGELA LA POSE Y ADIVINA", bg: "linear-gradient(135deg,#4c1d95,#9333ea,#ec4899)", badge: "MÍMICA RÁPIDA" }
  };

  // Banco de rondas para ¿Está Consuelo? (A Oscuras)
  MR_DATA.consueloRounds = [
    {
      room: "La cocina a oscuras",
      mission: "Encuentra la sartén antes de pisar el patito de goma",
      items: [
        { emoji: "🍳", label: "Sartén", target: true },
        { emoji: "🦆", label: "Patito ruidoso", trap: true },
        { emoji: "🧹", label: "Escoba", trap: false },
        { emoji: "🧀", label: "Queso", trap: false },
        { emoji: "🪴", label: "Maceta", trap: true },
        { emoji: "🔦", label: "Pila", trap: false }
      ]
    },
    {
      room: "El camerino de los cómicos",
      mission: "Busca la Tapa de Alcantarilla dorada sin tirar el percherón",
      items: [
        { emoji: "🏆", label: "Tapa Dorada", target: true },
        { emoji: "🧥", label: "Perchero", trap: true },
        { emoji: "💄", label: "Maquillaje", trap: false },
        { emoji: "🎤", label: "Micrófono", trap: false },
        { emoji: "🪣", label: "Cubo de agua", trap: true },
        { emoji: "🎭", label: "Careta", trap: false }
      ]
    },
    {
      room: "El salón del plató",
      mission: "Encuentra el mando de la tele sin despertar al perro dormido",
      items: [
        { emoji: "📺", label: "Mando TV", target: true },
        { emoji: "🐶", label: "Perro dormido", trap: true },
        { emoji: "🛋️", label: "Cojín", trap: false },
        { emoji: "🍿", label: "Palomitas", trap: false },
        { emoji: "🌵", label: "Cactus", trap: true },
        { emoji: "🧦", label: "Calcetín", trap: false }
      ]
    }
  ];

  // Banco de rondas para Fotomímica Express
  MR_DATA.fotomimicaRounds = [
    { pose: "🏄‍♂️🌊😱", clue: "Brazos abiertos haciendo equilibrio mientras salpica agua imaginaria", answer: "Surfear una ola gigante", options: ["Surfear una ola gigante", "Planchar una camisa", "Coger el autobús", "Tocar el violín"] },
    { pose: "🍕🔥👅", clue: "Sopla rápido con la boca abierta agitando las manos frente a la cara", answer: "Comer pizza ardiendo", options: ["Comer pizza ardiendo", "Hacer paracaidismo", "Pintar la pared", "Dormir la siesta"] },
    { pose: "🐝🏃💨", clue: "Corre en el sitio dando manotazos al aire mirando al cielo", answer: "Huir de una avispa", options: ["Huir de una avispa", "Dirigir una orquesta", "Hacer yoga", "Abrir un paraguas"] },
    { pose: "🎸🤘🎤", clue: "Salta de rodillas tocando una guitarra invisible con melena al viento", answer: "Concierto de rock", options: ["Concierto de rock", "Pescar en un río", "Barrer la cocina", "Hacer una tortilla"] },
    { pose: "🧊🐧🤸", clue: "Camina dando pasitos cortos agitando los brazos para no caerse", answer: "Patinar sobre hielo", options: ["Patinar sobre hielo", "Subir en ascensor", "Leer el periódico", "Conducir un tractor"] },
    { pose: "📸😎✌️", clue: "Pone cara de famoso y posa mirando a todos los focos del plató", answer: "Alfombra roja de cine", options: ["Alfombra roja de cine", "Hacer la compra", "Fregar los platos", "Cavar un hoyo"] }
  ];

  // Autopromos TV oficiales rotativas
  MR_DATA.autopromos = [
    { tag: "ESTA NOCHE · 22:00", title: "ME RESBALA · NUEVA GALA" },
    { tag: "PRÓXIMAMENTE", title: "¡AHORA CAIGO! · ESPECIAL" },
    { tag: "EN DIRECTO", title: "TEATRO DE PENDIENTE 22,5°" },
    { tag: "NO TE LO PIERDAS", title: "GRAN FINAL · LA TAPA" }
  ];

  // Especiales Decorados (🆕 INVENTADO, Normal por defecto)
  MR_DATA.specials = [
    { id: "normal", name: "Plató Normal (Oficial)", icon: "📺", hashtag: "#MeResbala", desc: "El plató clásico azul y dorado de toda la vida.", invented: false },
    { id: "navidad", name: "Especial Navidad 🆕 INVENTADO", icon: "🎄", hashtag: "#MeResbalaNavidad", desc: "Árbol 3D iluminado, nieve suave cayendo y luces rojas y doradas.", invented: true },
    { id: "halloween", name: "Especial Halloween 🆕 INVENTADO", icon: "🎃", hashtag: "#MeResbalaHalloween", desc: "Calabazas luminosas 3D, focos morados y ambiente misterioso.", invented: true },
    { id: "verano", name: "Especial Verano 🆕 INVENTADO", icon: "🌴", hashtag: "#MeResbalaVerano", desc: "Palmeras 3D en el plató, luces turquesa y espíritu playero.", invented: true }
  ];

  // Tienda de Monedas estilo Gossip Harbor (🆕 INVENTADO, sin dinero real, apagada por defecto)
  MR_DATA.shopItems = [
    { id: "corona", name: "Corona de la Tapa", icon: "👑", price: 120, type: "acc", desc: "Corona dorada 3D para tu cómico en el Teatro de Pendiente." },
    { id: "chistera", name: "Chistera de Showman", icon: "🎩", price: 90, type: "acc", desc: "Sombrero de gala 3D para lucir en el plató." },
    { id: "traje_oro", name: "Traje Dorado VIP", icon: "✨", price: 150, type: "acc", desc: "Viste a tu cómico 3D de oro puro." },
    { id: "traje_neon", name: "Traje Neón Eléctrico", icon: "⚡", price: 110, type: "acc", desc: "Color azul eléctrico brillante para destacar en la rampa." },
    { id: "risa_extra", name: "Bocina de Risas +15%", icon: "📣", price: 80, type: "perk", desc: "El público se ríe todavía más fuerte con tus puntos." },
    { id: "confeti_vip", name: "Lluvia de Confeti VIP", icon: "🎊", price: 100, type: "perk", desc: "Lanza confeti 3D extra al terminar cada prueba." }
  ];

  // Respuestas del Chat con el Plató (🆕 INVENTADO)
  MR_DATA.chatReplies = {
    arturo: [
      "¡Hombre, {player}! ¡Cuidado con la rampa de 22,5 grados que hoy la hemos encerado!",
      "¡Qué arte tienes, {player}! Así da gusto presentar Me Resbala, ¡aplauso del público!",
      "Oye {player}, ¿tú vienes a ganar la Tapa de Alcantarilla o a echarnos unas risas? ¡Las dos cosas!",
      "¡Venga, {player}, que el público está entregado contigo esta noche!"
    ],
    lara: [
      "¡Hola {player}! ¡Qué alegría tenerte en el plató! Prepárate que vienen pruebas muy locas.",
      "¡Me encanta tu energía, {player}! Esta noche la Tapa de Alcantarilla lleva tu nombre.",
      "¡Ay {player}, no te fíes de Palabras Corrientes que hoy da unos chispazos tremendos!"
    ],
    yolanda: [
      "¡Pero bueno, {player}, corazón! ¡Que nos vamos a partir de risa contigo en el plató!",
      "¡Ay {player}, agárrate fuerte en el Teatro de Pendiente que yo me escurro solo de mirarlo!",
      "¡Qué maravilla tenerte aquí, {player}! ¡A por todas en esta gala!"
    ],
    comic: [
      "¡Ey {player}! Yo en el sofá estoy comodísimo, ¡pero en la pendiente no aguanto ni dos segundos!",
      "¡Vamos {player}, enséñanos cómo se gana la Tapa de Alcantarilla!",
      "¡Jajaja qué grande, {player}! ¡El público está llorando de risa contigo!"
    ]
  };
})();
