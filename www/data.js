// Datos oficiales de Me Resbala (Antena 3, Telecinco, La 1)
window.MR_DATA = {
  presenters: [
    {
      id: "arturo",
      name: "Arturo Valls",
      era: "Antena 3 (2013-2021)",
      pitch: 1.0,
      rate: 1.08,
      color: "#38bdf8",
      greeting: "¡Buenas noches y bienvenidos a Me Resbala! ¡Que empiece el desmadre en el plató!",
      quipGood: "¡Eso sí que es arte y lo demás son tonterías! ¡Aplauso del público!",
      quipBad: "¡Uy uy uy! ¡Qué resbalón más gordo! ¡Público, dadle caña!",
      quipCheat: "¡OJO, TRAMPA! ¡El público te abuchea por tramposo!",
      svg: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="80" fill="#0e2a5c"/><circle cx="40" cy="34" r="19" fill="#f4c49c"/><path d="M21 30 Q26 11 42 12 Q57 13 59 30 Q52 21 40 21 Q28 21 21 30Z" fill="#3a281d"/><circle cx="33" cy="33" r="2.4" fill="#1e293b"/><circle cx="47" cy="33" r="2.4" fill="#1e293b"/><path d="M32 42 Q40 49 48 42" stroke="#7c2d12" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M16 78 Q20 55 40 55 Q60 55 64 78Z" fill="#1e293b"/><path d="M34 55 L40 68 L46 55Z" fill="#ffffff"/><path d="M38 58 L42 58 L41 72 L39 72Z" fill="#38bdf8"/></svg>`
    },
    {
      id: "lara",
      name: "Lara Álvarez",
      era: "Telecinco (2023)",
      pitch: 1.22,
      rate: 1.06,
      color: "#f472b6",
      greeting: "¡Buenas noches, familia! ¡Arranca Me Resbala con los siete cómicos más valientes!",
      quipGood: "¡Bravísimo! ¡Así se brilla en el plató de Me Resbala!",
      quipBad: "¡Ay madre mía, vaya patinazo! ¡No pasa nada, arriba ese ánimo!",
      quipCheat: "¡Eh, que te hemos pillado haciendo trampa! ¡Amonestación al canto!",
      svg: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="80" fill="#3b124e"/><path d="M18 68 Q16 20 40 13 Q64 20 62 68Z" fill="#3b2314"/><circle cx="40" cy="35" r="18" fill="#eab692"/><circle cx="33" cy="34" r="2.3" fill="#1e293b"/><circle cx="47" cy="34" r="2.3" fill="#1e293b"/><path d="M32 43 Q40 50 48 43" stroke="#be123c" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M18 78 Q24 56 40 56 Q56 56 62 78Z" fill="#ec4899"/></svg>`
    },
    {
      id: "yolanda",
      name: "Yolanda Ramos",
      era: "La 1 (2026)",
      pitch: 1.12,
      rate: 1.02,
      color: "#facc15",
      greeting: "¡Hola corazones! ¡Bienvenidos a Me Resbala en La 1, aquí no se libra ni el apuntador!",
      quipGood: "¡Pero qué maravilla, por favor! ¡Me parto de risa contigo!",
      quipBad: "¡Ay que me da algo! ¡Te has escurrido pero bien!",
      quipCheat: "¡Trampa, trampa! ¡Que alguien llame al VAR del humor!",
      svg: `<svg viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg"><rect width="80" height="80" fill="#1e293b"/><path d="M17 55 Q17 12 40 12 Q63 12 63 55 Q56 32 40 30 Q24 32 17 55Z" fill="#d97706"/><circle cx="40" cy="35" r="18" fill="#f5cba7"/><circle cx="33" cy="34" r="2.5" fill="#1e293b"/><circle cx="47" cy="34" r="2.5" fill="#1e293b"/><path d="M31 44 Q40 52 49 44" stroke="#b91c1c" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M16 78 Q22 55 40 55 Q58 55 64 78Z" fill="#7c3aed"/></svg>`
    }
  ],

  comedians: [
    "Silvia Abril", "Florentino Fernández", "Anabel Alonso", "Edu Soto",
    "El Monaguillo", "Santiago Segura", "Carlos Latre", "Leo Harlem",
    "Pepe Viyuela", "Miki Nadal", "Llum Barrera", "Josema Yuste",
    "David Fernández", "Paz Padilla", "Luis Piedrahíta", "Raúl Gómez",
    "Cristina Pedroche", "Santi Rodríguez"
  ],

  audienceVoters: [
    "Mari Carmen (Fila 2, Asiento 8)",
    "Paco de Albacete (Fila 4, Asiento 3)",
    "Lucía de Valencia (Fila 1, Asiento 11)",
    "Antonio de Sevilla (Fila 3, Asiento 5)",
    "Nuria de Bilbao (Fila 2, Asiento 14)",
    "Javi de Zaragoza (Fila 5, Asiento 2)"
  ],

  trials: [
    { id: "pendiente", name: "Teatro de Pendiente", icon: "📐", tag: "Prueba estrella · 22,5° + Basculante", star: true },
    { id: "corrientes", name: "Palabras Corrientes", icon: "⚡", tag: "Silla eléctrica · 12 prohibidas" },
    { id: "giros", name: "Giros Lingüísticos", icon: "🌀", tag: "Silla giratoria · Sin patinar" },
    { id: "altura", name: "Entrevista de Altura", icon: "🪢", tag: "Letra prohibida · Arnés al techo" },
    { id: "transmision", name: "Transmisión Imposible", icon: "🎭", tag: "Teléfono de mímica · 7 en fila" },
    { id: "alfabody", name: "Alfabody", icon: "🤸", tag: "Plano cenital · Letras con el cuerpo" },
    { id: "noticias", name: "Apenas 3 Noticias", icon: "📺", tag: "Informativo · Aguanta la risa" },
    { id: "carton", name: "Se Te Ve el Cartón", icon: "🃏", tag: "Sí o No · Adivina el famoso" },
    { id: "fotomimica", name: "Fotomímica", icon: "📸", tag: "Mímica · Adivina la escena" },
    { id: "mansion", name: "La Mansión de Shin Lu", icon: "🏚️", tag: "A oscuras · Encuentra los objetos" },
    { id: "dibujodromo", name: "Dibujódromo", icon: "🏃", tag: "Cinta de correr · Dibuja y adivina" },
    { id: "canta", name: "¡Cómo te canta el tema!", icon: "🎤", tag: "8 palabras · Canta la canción" }
  ],

  // 1. Teatro de Pendiente decorados
  pendienteSets: [
    {
      id: "amasar", name: "El País de Nunca Amasar (Pizzería)", wall: "#f59e0b", floor: "#d6b88d", accent: "#b45309",
      props: [
        { name: "Masa y Harina", icon: "🍕", x: 0.20 },
        { name: "Horno Siciliano", icon: "🔥", x: 0.52 },
        { name: "Mesa Pan Pan", icon: "🥖", x: 0.80 }
      ],
      orders: [
        { text: "¡Amasa la pizza en la mesa sin resbalar!", target: 0 },
        { text: "¡Mete la pizza al horno siciliano con elegancia!", target: 1 },
        { text: "¡Sirve las barras de pan sin caerte al suelo!", target: 2 }
      ]
    },
    
    {
      id: "hospital", name: "Habitación de Hospital", wall: "#d1fae5", floor: "#94a3b8", accent: "#059669",
      props: [
        { icon: "🛏️", label: "Camilla", x: 0.25 },
        { icon: "🩺", label: "Estetoscopio", x: 0.50 },
        { icon: "💊", label: "Botiquín", x: 0.78 }
      ],
      orders: [
        { text: "¡Revisa el pulso en la camilla fingiendo normalidad!", target: 0 },
        { text: "¡Coge el estetoscopio sin deslizarte!", target: 1 },
        { text: "¡Trae las medicinas del botiquín de arriba!", target: 2 }
      ]
    },
    {
      id: "restaurante", name: "Restaurante de Lujo", wall: "#fef3c7", floor: "#78350f", accent: "#b45309",
      props: [
        { icon: "🍽️", label: "Mesa VIP", x: 0.24 },
        { icon: "🍲", label: "Sopa caliente", x: 0.52 },
        { icon: "🍷", label: "Barra de vinos", x: 0.80 }
      ],
      orders: [
        { text: "¡Atiende a los comensales de la Mesa VIP!", target: 0 },
        { text: "¡Sirve la sopa caliente sin derramar ni una gota!", target: 1 },
        { text: "¡Sube a la barra de vinos a por la botella!", target: 2 }
      ]
    },
    {
      id: "salon", name: "Salón de Casa", wall: "#e0e7ff", floor: "#a16207", accent: "#4f46e5",
      props: [
        { icon: "🛋️", label: "Sofá", x: 0.24 },
        { icon: "📺", label: "Mando TV", x: 0.52 },
        { icon: "☎️", label: "Teléfono", x: 0.79 }
      ],
      orders: [
        { text: "¡Siéntate en el sofá como si fuera el suelo plano!", target: 0 },
        { text: "¡Cambia de canal con el mando de la tele!", target: 1 },
        { text: "¡Corre arriba a contestar el teléfono!", target: 2 }
      ]
    },
    {
      id: "gimnasio", name: "Gimnasio Olímpico", wall: "#fee2e2", floor: "#334155", accent: "#dc2626",
      props: [
        { icon: "🏋️", label: "Pesas", x: 0.26 },
        { icon: "🥤", label: "Batido", x: 0.53 },
        { icon: "🥊", label: "Saco de boxeo", x: 0.80 }
      ],
      orders: [
        { text: "¡Levanta las pesas manteniendo el tipo!", target: 0 },
        { text: "¡Bebe tu batido proteico sin caerte!", target: 1 },
        { text: "¡Dale un gancho al saco de boxeo de arriba!", target: 2 }
      ]
    },
    {
      id: "submarino", name: "Submarino Nuclear", wall: "#cffafe", floor: "#1e293b", accent: "#0284c7",
      props: [
        { icon: "🧭", label: "Timón", x: 0.25 },
        { icon: "🔭", label: "Periscopio", x: 0.52 },
        { icon: "🚨", label: "Escotilla", x: 0.80 }
      ],
      orders: [
        { text: "¡Coge el timón, capitán, que nos hundimos!", target: 0 },
        { text: "¡Mira por el periscopio con total serenidad!", target: 1 },
        { text: "¡Cierra la escotilla superior ahora mismo!", target: 2 }
      ]
    }
  ],

  // 2. Palabras Corrientes
  corrientesRounds: [
    {
      word: "SILUETA",
      forbidden: ["CONTORNO", "DIBUJO", "EJERCICIO", "FORMA", "GIMNASIO", "LÍNEA", "MANTENER", "OBJETO", "PAN", "RÉGIMEN", "SOMBRA", "VERANO"],
      options: [
        { text: "Perfil oscuro de una persona recortado a contraluz en una puesta de sol", ok: true },
        { text: "Es la sombra o el contorno que ves cuando haces un dibujo", ok: false, reason: "¡Dijiste SOMBRA, CONTORNO y DIBUJO!" },
        { text: "La línea que intentas mantener haciendo ejercicio en el gimnasio", ok: false, reason: "¡Dijiste LÍNEA, MANTENER, EJERCICIO y GIMNASIO!" },
        { text: "La forma del cuerpo que cuidas con régimen antes del verano", ok: false, reason: "¡Dijiste FORMA, RÉGIMEN y VERANO!" }
      ]
    },
    
    {
      word: "PLAYA",
      forbidden: ["MAR", "ARENA", "SOL", "VERANO", "AGUA", "TOALLA", "BAÑADOR", "OLAS", "COSTA", "CHIRINGUITO", "SOMBRILLA", "NADAR"],
      options: [
        { text: "Lugar de vacaciones donde te tumbas junto al Mediterráneo con chanclas y crema", ok: true },
        { text: "Donde te metes en el agua con tu bañador para saltar las olas", ok: false, reason: "¡Dijiste AGUA, BAÑADOR y OLAS!" },
        { text: "Sitio lleno de arena muy caliente bajo el sol de verano", ok: false, reason: "¡Dijiste ARENA, SOL y VERANO!" },
        { text: "Allí ponen la sombrilla cerca del chiringuito de la costa", ok: false, reason: "¡Dijiste SOMBRILLA, CHIRINGUITO y COSTA!" }
      ]
    },
    {
      word: "PAELLA",
      forbidden: ["ARROZ", "VALENCIA", "POLLO", "MARISCO", "GAMBAS", "SARTÉN", "DOMINGO", "COMIDA", "AZAFRÁN", "CONEJO", "CALDO", "PLATO"],
      options: [
        { text: "Receta española famosa que se cocina a fuego lento con garrofó y judía verde", ok: true },
        { text: "El plato típico de Valencia que lleva arroz y azafrán", ok: false, reason: "¡Dijiste PLATO, VALENCIA, ARROZ y AZAFRÁN!" },
        { text: "Comida familiar de domingo hecha en una sartén enorme con pollo", ok: false, reason: "¡Dijiste COMIDA, DOMINGO, SARTÉN y POLLO!" },
        { text: "Lleva gambas y marisco cocidos en un buen caldo", ok: false, reason: "¡Dijiste GAMBAS, MARISCO y CALDO!" }
      ]
    },
    {
      word: "FÚTBOL",
      forbidden: ["BALÓN", "GOL", "PORTERÍA", "ÁRBITRO", "EQUIPO", "ESTADIO", "CÉSPED", "PIERNA", "PATADA", "LIGA", "CAMPO", "PARTIDO"],
      options: [
        { text: "Deporte rey donde once deportistas persiguen un esférico durante noventa minutos", ok: true },
        { text: "Tienes que meter gol en la portería chutando el balón", ok: false, reason: "¡Dijiste GOL, PORTERÍA y BALÓN!" },
        { text: "Se juega en un estadio con césped y pita el árbitro", ok: false, reason: "¡Dijiste ESTADIO, CÉSPED y ÁRBITRO!" },
        { text: "Cada semana hay partido de liga con tu equipo favorito", ok: false, reason: "¡Dijiste PARTIDO, LIGA y EQUIPO!" }
      ]
    },
    {
      word: "DENTISTA",
      forbidden: ["DIENTE", "BOCA", "MUELA", "DOLOR", "CEPILLO", "CARIES", "CLÍNICA", "MÉDICO", "SILLA", "ANESTESIA", "SONRISA", "BLANCO"],
      options: [
        { text: "Profesional con bata al que visitas cuando te molesta masticar turrón duro", ok: true },
        { text: "El médico que te quita las caries de la muela en su clínica", ok: false, reason: "¡Dijiste MÉDICO, CARIES, MUELA y CLÍNICA!" },
        { text: "Te sienta en una silla y te mira la boca para revisar cada diente", ok: false, reason: "¡Dijiste SILLA, BOCA y DIENTE!" },
        { text: "Te pone anestesia para que no tengas dolor y luzcas buena sonrisa", ok: false, reason: "¡Dijiste ANESTESIA, DOLOR y SONRISA!" }
      ]
    }
  ],

  // 3. Giros Lingüísticos
  girosRounds: [
    {
      word: "SIESTA",
      forbidden: ["DORMIR", "CAMA", "SOFÁ", "TARDE", "COMER", "DESCANSAR"],
      options: [
        { text: "Tradición española de cerrar los ojos veinte minutos tras el café", ok: true },
        { text: "Echarse a dormir en el sofá justo después de comer", ok: false },
        { text: "Descansar en la cama a media tarde", ok: false },
        { text: "Un ratito para dormir la mona por la tarde", ok: false }
      ]
    },
    {
      word: "GUITARRA",
      forbidden: ["MÚSICA", "CUERDAS", "TOCAR", "FLAMENCO", "SONIDO", "INSTRUMENTO"],
      options: [
        { text: "Caja de madera española con mástil y clavijero muy usada en rondallas", ok: true },
        { text: "Instrumento de seis cuerdas para tocar flamenco", ok: false },
        { text: "Sirve para hacer música con un sonido muy alegre", ok: false },
        { text: "La llevas a la hoguera para tocar música con cuerdas", ok: false }
      ]
    },
    {
      word: "CROQUETA",
      forbidden: ["BECHAMEL", "JAMÓN", "FREÍR", "ABUELA", "COMER", "TAPA"],
      options: [
        { text: "Delicia ovalada rebozada en pan rallado y huevo que vuela de la fuente", ok: true },
        { text: "La mejor tapa de jamón y bechamel que hace tu abuela", ok: false },
        { text: "Hay que freír bien la masa antes de comer", ok: false },
        { text: "Bola crujiente de bechamel para pedir de tapa", ok: false }
      ]
    },
    {
      word: "ASCENSOR",
      forbidden: ["SUBIR", "BAJAR", "PISO", "BOTÓN", "EDIFICIO", "ESCALERA"],
      options: [
        { text: "Cabina vertical con espejo donde siempre hablas del tiempo con los vecinos", ok: true },
        { text: "Pulsas un botón para subir o bajar de piso", ok: false },
        { text: "Lo usas en un edificio para evitar la escalera", ok: false },
        { text: "Te lleva al último piso sin subir ni un peldaño", ok: false }
      ]
    }
  ],

  // 4. Entrevista de Altura (letra prohibida)
  alturaQuestions: [
    {
      letter: "A",
      q: "¿Qué desayunas todos los domingos por la mañana?",
      options: [
        { text: "Un buen café con leche y dos churros", ok: true },
        { text: "Tostadas con tomate y aceite", ok: false },
        { text: "Zumo de naranja recién exprimido", ok: false },
        { text: "Magdalenas caseras de mi abuela", ok: false }
      ]
    },
    {
      letter: "E",
      q: "¿A qué país te irías de vacaciones sin dudarlo?",
      options: [
        { text: "Sin duda a Japón o a Brasil", ok: true },
        { text: "A Italia para comer pasta", ok: false },
        { text: "A Grecia con mis amigos", ok: false },
        { text: "A México a ver las playas", ok: false }
      ]
    },
    {
      letter: "S",
      q: "¿Cuál es tu animal favorito del mundo?",
      options: [
        { text: "El perro fiel o el delfín", ok: true },
        { text: "Los gatos muy cariñosos", ok: false },
        { text: "Un oso panda gigante", ok: false },
        { text: "Las águilas reales", ok: false }
      ]
    },
    {
      letter: "O",
      q: "¿Qué haces si te toca la lotería esta noche?",
      options: [
        { text: "Viajar sin parar y dar fiesta a mi gente", ok: true },
        { text: "Comprar un coche deportivo rojo", ok: false },
        { text: "Pagar la hipoteca del piso", ok: false },
        { text: "Invitar a todos a un crucero", ok: false }
      ]
    },
    {
      letter: "R",
      q: "¿Qué superpoder elegirías tener hoy?",
      options: [
        { text: "Hacerse invisible en un segundo", ok: true },
        { text: "Volar muy alto por las nubes", ok: false },
        { text: "Correr más rápido que un rayo", ok: false },
        { text: "Leer la mente de los demás", ok: false }
      ]
    }
  ],

  // 5. Transmisión Imposible (refranes con mímica)
  transmisionRounds: [
    {
      chain: [
        { who: "Cómico 7", mime: "🐴 🎁 👀 🦷 ❌" },
        { who: "Cómico 5", mime: "🐎 🎀 🧐 😬 🚫" },
        { who: "Cómico 3", mime: "🦄 📦 🔍 😁 🙅" },
        { who: "Cómico 1", mime: "🐴 🎁 🦷" }
      ],
      answer: "A caballo regalado no le mires el diente",
      decoys: [
        "Más vale pájaro en mano que ciento volando",
        "Perro ladrador, poco mordedor",
        "Al que madruga Dios le ayuda"
      ]
    },
    {
      chain: [
        { who: "Cómico 7", mime: "🦐 😴 🌊 ➡️" },
        { who: "Cómico 5", mime: "🦞 💤 🏄 💨" },
        { who: "Cómico 3", mime: "🍤 🛌 🌊 🏊" },
        { who: "Cómico 1", mime: "🦐 💤 🌊" }
      ],
      answer: "Camarón que se duerme se lo lleva la corriente",
      decoys: [
        "En boca cerrada no entran moscas",
        "No hay mal que por bien no venga",
        "Agua que no has de beber, déjala correr"
      ]
    },
    {
      chain: [
        { who: "Cómico 7", mime: "🏠 ⚒️ 🔪 🪵" },
        { who: "Cómico 5", mime: "🏡 🔨 🗡️ 🌳" },
        { who: "Cómico 3", mime: "🏘️ 🪓 🍴 🪵" },
        { who: "Cómico 1", mime: "🏠 🔪 🪵" }
      ],
      answer: "En casa de herrero, cuchillo de palo",
      decoys: [
        "Ojos que no ven, corazón que no siente",
        "Dime con quién andas y te diré quién eres",
        "A falta de pan, buenas son tortas"
      ]
    },
    {
      chain: [
        { who: "Cómico 7", mime: "💀 👉 👤 😅" },
        { who: "Cómico 5", mime: "👻 🫴 🧍 😱" },
        { who: "Cómico 3", mime: "⚰️ ➡️ 🙋 🫣" },
        { who: "Cómico 1", mime: "💀 ➡️ 👤" }
      ],
      answer: "Echarle el muerto a alguien",
      decoys: [
        "Cría cuervos y te sacarán los ojos",
        "No por mucho madrugar amanece más temprano",
        "Quien mucho abarca poco aprieta"
      ]
    }
  ],

  // 6. Alfabody (palabras cortas con letras claras en plano cenital)
  alfabodyWords: [
    { word: "SOL", hint: "Brilla en verano", decoys: ["SAL", "GOL", "COL"] },
    { word: "TAPA", hint: "El gran premio del programa", decoys: ["MAPA", "CAPA", "PATA"] },
    { word: "RISA", hint: "Lo que sobra en Me Resbala", decoys: ["MISA", "PISA", "LISA"] },
    { word: "HUMOR", hint: "Ingrediente secreto de la gala", decoys: ["RUMOR", "TEMOR", "COLOR"] },
    { word: "PLATO", hint: "Donde grabamos el programa", decoys: ["PATO", "GATO", "TRATO"] }
  ],

  // 7. Apenas 3 Noticias
  noticiasRounds: [
    {
      headline: "ÚLTIMA HORA: Un pingüino se presenta a alcalde en un pueblo de Cuenca",
      absurdImg: "🐧 🎩 🗳️ 📢",
      absurdCaption: "El candidato promete pescado fresco y aire acondicionado en agosto",
      options: [
        { text: "Según los vecinos, es el único político que ya viene vestido de etiqueta.", serious: true },
        { text: "¡JAJAJAJA mirad qué pinta de jefe tiene el pájaro!", serious: false },
        { text: "Las encuestas le dan mayoría absoluta en la piscina municipal.", serious: true }
      ]
    },
    {
      headline: "SUCESOS: Una abuela gana una carrera de Fórmula 1 con su carro de la compra",
      absurdImg: "👵 🛒 🏎️ 💨 🏆",
      absurdCaption: "Asegura que solo tenía prisa porque cerraba la pescadería",
      options: [
        { text: "Los mecánicos confirman que sus ruedas giratorias no tienen rival en curva.", serious: true },
        { text: "¡Me muero de risa, va adelantando a todos con las acelgas!", serious: false },
        { text: "La FIA estudia homologar el bolso de cuero como alerón trasero.", serious: true }
      ]
    },
    {
      headline: "CIENCIA: Descubren que las croquetas giran en sentido horario en toda España",
      absurdImg: "🔬 🥟 🌀 🇪🇸",
      absurdCaption: "El experimento terminó porque el jurado se comió las pruebas",
      options: [
        { text: "Los investigadores piden más presupuesto y dos raciones extra de jamón.", serious: true },
        { text: "¡Jajaja qué disparate, pasadme una ahora mismo!", serious: false },
        { text: "El informe oficial se publicará en cuanto terminen el postre.", serious: true }
      ]
    }
  ],

  // 8. Se Te Ve el Cartón
  cartonCharacters: [
    {
      name: "Rafa Nadal",
      icon: "🎾",
      traits: { vivo: true, espanol: true, deporte: true, musica: false, ficcion: false, mujer: false }
    },
    {
      name: "Rosalía",
      icon: "🎤",
      traits: { vivo: true, espanol: true, deporte: false, musica: true, ficcion: false, mujer: true }
    },
    {
      name: "Don Quijote",
      icon: "🛡️",
      traits: { vivo: false, espanol: true, deporte: false, musica: false, ficcion: true, mujer: false }
    },
    {
      name: "Chiquito de la Calzada",
      icon: "🤠",
      traits: { vivo: false, espanol: true, deporte: false, musica: false, ficcion: false, mujer: false }
    },
    {
      name: "Fernando Alonso",
      icon: "🏎️",
      traits: { vivo: true, espanol: true, deporte: true, musica: false, ficcion: false, mujer: false }
    },
    {
      name: "Isabel Pantoja",
      icon: "🌹",
      traits: { vivo: true, espanol: true, deporte: false, musica: true, ficcion: false, mujer: true }
    }
  ],

  cartonQuestions: [
    { key: "vivo", label: "¿Es una persona real que está viva hoy?" },
    { key: "deporte", label: "¿Es famoso/a por el deporte?" },
    { key: "musica", label: "¿Se dedica a la música y a cantar?" },
    { key: "mujer", label: "¿Es una mujer?" },
    { key: "ficcion", label: "¿Es un personaje de ficción?" }
  ]
};
