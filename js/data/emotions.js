// @ts-check
/**
 * @typedef {Object} Emotion
 * @property {string} nombre      - Emotion name in Spanish (used as ID)
 * @property {string} color       - Background hex color for the card
 * @property {string} text        - Text hex color (dark, for contrast)
 * @property {string} siente      - Physical sensations description
 * @property {string} dispara     - Triggers
 * @property {string} funcion     - Biological/psychological function
 * @property {string} mensaje     - Core message the emotion communicates
 * @property {string} impulso     - Unhelpful impulse to avoid
 * @property {string} respuesta   - Suggested healthy response
 */

/**
 * @typedef {Object} EmotionRelation
 * @property {string} from
 * @property {string} to
 * @property {"coexiste"|"escala_a"|"enmascara"|"opuesta"} type
 */

/**
 * @typedef {Object} MoodCategory
 * @property {string}   key
 * @property {string}   labelKey
 * @property {string}   emoji
 * @property {string}   color
 * @property {string}   ink
 * @property {string[]} emotions
 */

export const EMOTION_NAME_TRANSLATIONS = {
    Enojo: "Anger",
    Tristeza: "Sadness",
    Miedo: "Fear",
    Ansiedad: "Anxiety",
    Vergüenza: "Shame",
    Culpa: "Guilt",
    Frustración: "Frustration",
    Celos: "Jealousy",
    Soledad: "Loneliness",
    Alegría: "Joy",
    Calma: "Calm",
    Confusión: "Confusion",
    Preocupación: "Worry",
    Felicidad: "Happiness",
    Entusiasmo: "Enthusiasm",
    Placer: "Pleasure",
    Angustia: "Distress",
    Irritabilidad: "Irritability",
    Rechazo: "Rejection",
    Envidia: "Envy",
    Gratitud: "Gratitude",
    Orgullo: "Pride",
    Nostalgia: "Nostalgia",
    Alivio: "Relief",
    Aburrimiento: "Boredom",
    Disgusto: "Disgust",
    "Decepción": "Disappointment",
    Ternura: "Tenderness"
};

export const EMOTION_CONTENT_TRANSLATIONS = {
    Enojo: {
        siente: "Heat, tension, high energy, tight jaw",
        dispara: "Injustice, boundaries crossed, frustration",
        funcion: "Protect boundaries, mobilize change",
        mensaje: "Something is not working for me",
        impulso: "Attack, demand, cut off",
        respuesta: "Pause, name your boundary, ask for a clear change"
    },
    Tristeza: {
        siente: "Heaviness, crying, fatigue, emptiness",
        dispara: "Loss, disappointment, distance",
        funcion: "Process loss, seek support, slow down",
        mensaje: "Something important hurt me",
        impulso: "Isolate, give up",
        respuesta: "Validate your pain, seek support, practice self-care"
    },
    Miedo: {
        siente: "Alertness, acceleration, tension, knot in the stomach",
        dispara: "Risk, threat, uncertainty",
        funcion: "Protect and prepare",
        mensaje: "I perceive danger or vulnerability",
        impulso: "Run away, freeze, avoid",
        respuesta: "Assess real risk, breathe, move forward gradually"
    },
    Ansiedad: {
        siente: "Restlessness, racing mind, urgency",
        dispara: "Uncertainty, anticipation, pressure",
        funcion: "Prepare resources, focus attention",
        mensaje: "This matters and I cannot control it",
        impulso: "Overthink, control, avoid",
        respuesta: "Slow down, prioritize, tolerate uncertainty"
    },
    "Vergüenza": {
        siente: "Facial heat, urge to hide",
        dispara: "Criticism, exposure, social mistakes",
        funcion: "Protect social belonging",
        mensaje: "I fear rejection or judgment",
        impulso: "Hide, justify myself",
        respuesta: "Self-compassion, realistic perspective, repair if needed"
    },
    Culpa: {
        siente: "Inner weight, restlessness, remorse",
        dispara: "Having hurt someone or gone against values",
        funcion: "Repair, adjust behavior",
        mensaje: "Something was not aligned with my values",
        impulso: "Punish yourself, overexplain",
        respuesta: "Repair, apologize, learn"
    },
    "Frustración": {
        siente: "Tension, irritation, impatience",
        dispara: "Obstacles, delay, blockage",
        funcion: "Signal a blocked goal",
        mensaje: "I want something and it is not working",
        impulso: "Force, explode, quit",
        respuesta: "Be flexible, split into steps, ask for help"
    },
    Celos: {
        siente: "Activation, vigilance, insecurity",
        dispara: "Threat of loss, comparison",
        funcion: "Protect the bond, detect needs",
        mensaje: "I fear losing connection or value",
        impulso: "Control, demand, check",
        respuesta: "Express your need, review evidence, strengthen self-esteem"
    },
    Soledad: {
        siente: "Emptiness, nostalgia, low mood",
        dispara: "Disconnection, lack of support",
        funcion: "Motivate connection",
        mensaje: "I need meaningful connection",
        impulso: "Isolate even more",
        respuesta: "Seek gradual and genuine contact"
    },
    "Alegría": {
        siente: "Lightness, energy, expansion",
        dispara: "Achievement, connection, enjoyment",
        funcion: "Reinforce valuable behaviors",
        mensaje: "This nourishes me",
        impulso: "Act impulsively, overindulge",
        respuesta: "Savor it, give thanks, repeat healthy behaviors"
    },
    Calma: {
        siente: "Body softness, steady breathing",
        dispara: "Safety, rest, clarity",
        funcion: "Recovery and balance",
        mensaje: "For now I am safe",
        impulso: "Let your guard down completely",
        respuesta: "Use it to plan and recharge"
    },
    "Confusión": {
        siente: "Mental fog, doubt, blockage",
        dispara: "Contradictory information, ambivalence",
        funcion: "Signal the need for clarity",
        mensaje: "I need more information or time",
        impulso: "Decide impulsively, freeze",
        respuesta: "Ask questions, wait, organize your thoughts"
    },
    "Preocupación": {
        siente: "Busy mind, tension, anticipation, difficulty letting thoughts go",
        dispara: "Uncertainty, responsibility, fear of mistakes or consequences",
        funcion: "Anticipate possible problems and prepare",
        mensaje: "There is something important I want to protect or control",
        impulso: "Overthink, check excessively, seek certainty",
        respuesta: "Prioritize, separate real from imagined, return to the present"
    },
    Felicidad: {
        siente: "Lightness, well-being, relaxation, sense of fullness",
        dispara: "Connection, achievement, safety, pleasant moments",
        funcion: "Reinforce valuable experiences and connection",
        mensaje: "This feels good and I want to keep it",
        impulso: "Cling to it, avoid what disturbs it",
        respuesta: "Allow yourself to enjoy and register the positive"
    },
    Entusiasmo: {
        siente: "High energy, motivation, positive emotion, urge to act",
        dispara: "New projects, interest, excitement, connection",
        funcion: "Mobilize action and exploration",
        mensaje: "There is something that inspires me or matters deeply",
        impulso: "Do too much too fast, commit impulsively",
        respuesta: "Keep motivation with a sustainable pace"
    },
    Placer: {
        siente: "Pleasant sensation, comfort, physical or emotional satisfaction",
        dispara: "Rest, enjoyment, contact, rewarding experiences",
        funcion: "Support well-being and recovery",
        mensaje: "This feels nourishing or satisfying",
        impulso: "Try to repeat it immediately",
        respuesta: "Enjoy consciously and keep balance"
    },
    Angustia: {
        siente: "Pressure, despair, feeling unable to hold something",
        dispara: "Loss of control, intense fear, high uncertainty",
        funcion: "Signal emotional overload or perceived threat",
        mensaje: "Something is overwhelming me",
        impulso: "Escape, isolate, seek immediate relief",
        respuesta: "Regulate your body, ask for support, reduce stimuli"
    },
    Irritabilidad: {
        siente: "Tension, impatience, high sensitivity, easy annoyance",
        dispara: "Fatigue, stress, accumulated frustration, overload",
        funcion: "Signal saturation or need for a pause",
        mensaje: "I am exhausted or something is too much",
        impulso: "Respond sharply, argue, pull away",
        respuesta: "Rest, lower demands, express your need before exploding"
    },
    Rechazo: {
        siente: "Distance, discomfort, dislike or exclusion",
        dispara: "Criticism, disapproval, lack of acceptance or incompatibility",
        funcion: "Protect identity, boundaries, or belonging",
        mensaje: "This does not feel safe or compatible for me",
        impulso: "Pull away, shut down, attack or avoid",
        respuesta: "Explore whether rejection comes from harm or insecurity and respond clearly"
    },
    Envidia: {
        siente: "Bitterness, tension, constant comparison, sense of injustice",
        dispara: "Seeing others' achievements or possessions you desire, social comparison",
        funcion: "Signal what you value but don't have, motivate change",
        mensaje: "There is something I want and feel I don't have access to",
        impulso: "Put others down, sabotage, withdraw",
        respuesta: "Use it as a compass toward your own goals, without comparing yourself"
    },
    Gratitud: {
        siente: "Warmth, openness, lightness, expansion in the chest",
        dispara: "Receiving help, genuine connection, recognizing what you have",
        funcion: "Strengthen bonds, broaden perspective, reinforce well-being",
        mensaje: "Something or someone gave me something valuable",
        impulso: "Take it for granted, not express it",
        respuesta: "Express it, write it down, allow yourself to receive it fully"
    },
    Orgullo: {
        siente: "Expansion, high energy, deep satisfaction, confidence",
        dispara: "Personal achievement, overcoming a challenge, living up to your values",
        funcion: "Reinforce identity and effort-based behaviors",
        mensaje: "I achieved it or I trust who I am",
        impulso: "Brag excessively, become arrogant or dismissive",
        respuesta: "Celebrate with humility, share it genuinely, let it fuel future effort"
    },
    Nostalgia: {
        siente: "Warmth mixed with melancholy, longing, bittersweet sensation",
        dispara: "Memories of the past, places, people, or times that are no longer",
        funcion: "Reinforce identity, value what was lived, connect past and present",
        mensaje: "Something of who I was or lived matters deeply to me",
        impulso: "Live in the past, avoid or escape the present",
        respuesta: "Honor what was lived, bring something from that past consciously into today"
    },
    Alivio: {
        siente: "Release, relaxation, letting go of tension, freer breathing",
        dispara: "End of a threat, resolution of a problem, receiving good news",
        funcion: "Signal that the danger has passed, allow recovery",
        mensaje: "What I feared did not happen or it is over now",
        impulso: "Ignore what caused the stress, skip reflection",
        respuesta: "Rest consciously, use the calm to process and prepare"
    },
    Aburrimiento: {
        siente: "Emptiness, restlessness, lack of motivation, time that does not move",
        dispara: "Lack of stimulation, excessive routine, unclear goals",
        funcion: "Signal need for stimulation, meaning, or a new challenge",
        mensaje: "I need something that activates me or has meaning",
        impulso: "Seek empty distractions, complain, disengage",
        respuesta: "Find a purposeful activity, create something, challenge your mind"
    },
    Disgusto: {
        siente: "Nausea, urge to pull away, body contraction, physical or moral discomfort",
        dispara: "Something perceived as repulsive, unjust, offensive, or incompatible with core values",
        funcion: "Protect from harm (physical or moral), maintain value integrity",
        mensaje: "Something violates my physical or moral limits",
        impulso: "Expel, reject, pull away harshly",
        respuesta: "Name what generates it, set a clear boundary, distance yourself if needed"
    },
    "Decepción": {
        siente: "Quiet heaviness, mild discouragement, emptiness where something was expected",
        dispara: "Unmet expectation, broken promise, outcome below what was hoped for",
        funcion: "Signal that something expected did not arrive, invite readjusting expectations",
        mensaje: "I expected something that did not happen",
        impulso: "Give up, disconnect, look for someone to blame",
        respuesta: "Validate the expectation, assess if it was realistic, redirect your energy"
    },
    Ternura: {
        siente: "Gentle warmth, urge to nurture, chest opening, sensation of wanting to protect",
        dispara: "Something or someone fragile, vulnerable, or cherished — children, pets, intimate moments",
        funcion: "Strengthen bonds, motivate care, deepen connection",
        mensaje: "There is something I want to protect or draw closer",
        impulso: "Hold back the expression, minimize it as silly or unnecessary",
        respuesta: "Allow yourself to express it, draw closer, care without losing your own limits"
    }
};

/** @type {Emotion[]} */
export const emociones = [
    { nombre: "Enojo", color: "#fda19e", text: "#5f0412", siente: "Calor, tensión, energía alta, mandíbula apretada", dispara: "Injusticia, límite invadido, frustración", funcion: "Proteger límites, movilizar cambio", mensaje: "Algo no me está funcionando", impulso: "Atacar, reclamar, cortar", respuesta: "Pausar, nombrar límite, pedir cambio claro" },
    { nombre: "Tristeza", color: "#93c2f7", text: "#01315d", siente: "Pesadez, llanto, cansancio, vacío", dispara: "Pérdida, decepción, distancia", funcion: "Procesar pérdida, pedir apoyo, bajar ritmo", mensaje: "Algo importante me dolió", impulso: "Aislarse, rendirse", respuesta: "Validar dolor, buscar apoyo, autocuidado" },
    { nombre: "Miedo", color: "#f1bfe5", text: "#5d2353", siente: "Alerta, aceleración, tensión, nudo estomacal", dispara: "Riesgo, amenaza, incertidumbre", funcion: "Proteger y prepararse", mensaje: "Percibo peligro o vulnerabilidad", impulso: "Huir, congelarse, evitar", respuesta: "Evaluar riesgo real, respirar, avanzar gradual" },
    { nombre: "Ansiedad", color: "#ffd5b6", text: "#6c3801", siente: "Inquietud, mente acelerada, urgencia", dispara: "Incertidumbre, anticipación, presión", funcion: "Preparar recursos, enfocar atención", mensaje: "Algo importa y no lo controlo", impulso: "Sobrepensar, controlar, evitar", respuesta: "Reducir velocidad, priorizar, tolerar incertidumbre" },
    { nombre: "Vergüenza", color: "#ebcaf6", text: "#572f64", siente: "Calor facial, ganas de esconderse", dispara: "Crítica, exposición, error social", funcion: "Cuidar pertenencia social", mensaje: "Temo rechazo o juicio", impulso: "Ocultarse, justificarse", respuesta: "Autocompasión, perspectiva realista, reparar si aplica" },
    { nombre: "Culpa", color: "#bed0fe", text: "#263874", siente: "Peso interno, inquietud, remordimiento", dispara: "Haber dañado o ir contra valores", funcion: "Reparar, reajustar conducta", mensaje: "Algo no estuvo alineado con mis valores", impulso: "Castigarse, sobreexplicar", respuesta: "Reparar, disculparse, aprender" },
    { nombre: "Frustración", color: "#fec4b8", text: "#711e11", siente: "Tensión, irritación, impaciencia", dispara: "Obstáculos, demora, bloqueo", funcion: "Señalar meta bloqueada", mensaje: "Quiero algo y no está saliendo", impulso: "Forzar, explotar, abandonar", respuesta: "Flexibilidad, dividir pasos, pedir ayuda" },
    { nombre: "Celos", color: "#d7cc8b", text: "#403802", siente: "Activación, vigilancia, inseguridad", dispara: "Amenaza de pérdida, comparación", funcion: "Proteger vínculo, detectar necesidad", mensaje: "Temo perder conexión o valor", impulso: "Controlar, reclamar, revisar", respuesta: "Expresar necesidad, revisar evidencia, fortalecer autoestima" },
    { nombre: "Soledad", color: "#9dd2f6", text: "#013c5a", siente: "Vacío, nostalgia, desánimo", dispara: "Desconexión, falta de apoyo", funcion: "Motivar conexión", mensaje: "Necesito vínculo significativo", impulso: "Aislarse más", respuesta: "Buscar contacto gradual y genuino" },
    { nombre: "Alegría", color: "#f5ed81", text: "#524c02", siente: "Ligereza, energía, expansión", dispara: "Logro, conexión, disfrute", funcion: "Reforzar conductas valiosas", mensaje: "Esto me nutre", impulso: "Actuar impulsivamente, excederse", respuesta: "Saborear, agradecer, repetir conductas sanas" },
    { nombre: "Calma", color: "#95dfea", text: "#02464d", siente: "Suavidad corporal, respiración estable", dispara: "Seguridad, descanso, claridad", funcion: "Recuperación y equilibrio", mensaje: "Por ahora estoy a salvo", impulso: "Bajar guardia total", respuesta: "Aprovechar para planear y recargar" },
    { nombre: "Confusión", color: "#f5d293", text: "#573d00", siente: "Niebla mental, duda, bloqueo", dispara: "Información contradictoria, ambivalencia", funcion: "Señalar necesidad de claridad", mensaje: "Me falta información o tiempo", impulso: "Decidir impulsivamente, congelarse", respuesta: "Hacer preguntas, esperar, ordenar ideas" },
    { nombre: "Preocupación", color: "#efc599", text: "#543100", siente: "Mente ocupada, tensión, anticipación, dificultad para soltar pensamientos", dispara: "Incertidumbre, responsabilidad, miedo a errores o consecuencias", funcion: "Anticipar posibles problemas y prepararse", mensaje: "Hay algo importante que quiero cuidar o controlar", impulso: "Sobrepensar, revisar excesivamente, buscar certeza", respuesta: "Priorizar, distinguir lo real de lo imaginado, regresar al presente" },
    { nombre: "Felicidad", color: "#d1df6d", text: "#3f4400", siente: "Ligereza, bienestar, relajación, sensación de plenitud", dispara: "Conexión, logro, seguridad, momentos agradables", funcion: "Reforzar experiencias valiosas y conexión", mensaje: "Esto me hace bien y quiero conservarlo", impulso: "Aferrarse, evitar lo que la perturba", respuesta: "Permitirse disfrutar y registrar lo positivo" },
    { nombre: "Entusiasmo", color: "#b2db73", text: "#2e4200", siente: "Energía alta, motivación, emoción positiva, impulso de actuar", dispara: "Nuevos proyectos, interés, ilusión, conexión", funcion: "Movilizar acción y exploración", mensaje: "Hay algo que me inspira o importa mucho", impulso: "Hacer demasiado rápido, comprometerse impulsivamente", respuesta: "Mantener motivación con ritmo sostenible" },
    { nombre: "Placer", color: "#95daa7", text: "#01411e", siente: "Sensación agradable, comodidad, satisfacción corporal o emocional", dispara: "Descanso, disfrute, contacto, experiencias gratificantes", funcion: "Favorecer bienestar y recuperación", mensaje: "Esto se siente nutritivo o satisfactorio", impulso: "Buscar repetir inmediatamente", respuesta: "Disfrutar conscientemente y mantener equilibrio" },
    { nombre: "Angustia", color: "#f2a3c1", text: "#5a0633", siente: "Opresión, desesperación, sensación de no poder sostener algo", dispara: "Pérdida de control, miedo intenso, incertidumbre alta", funcion: "Señalar saturación emocional o amenaza percibida", mensaje: "Algo me está sobrepasando", impulso: "Escapar, aislarse, buscar alivio inmediato", respuesta: "Regular el cuerpo, pedir apoyo, reducir estímulos" },
    { nombre: "Irritabilidad", color: "#fbb08e", text: "#5b2100", siente: "Tensión, impaciencia, sensibilidad alta, facilidad para molestarse", dispara: "Cansancio, estrés, frustración acumulada, sobrecarga", funcion: "Señalar saturación o necesidad de pausa", mensaje: "Estoy agotado o algo me está sobrepasando", impulso: "Responder cortante, discutir, alejarse", respuesta: "Descansar, bajar exigencia, expresar necesidad antes de explotar" },
    { nombre: "Rechazo", color: "#ccb8f4", text: "#402168", siente: "Distancia, incomodidad, desagrado o exclusión", dispara: "Crítica, desaprobación, falta de aceptación o incompatibilidad", funcion: "Proteger identidad, límites o pertenencia", mensaje: "Esto no se siente seguro o compatible para mí", impulso: "Alejarse, cerrarse, atacar o evitar", respuesta: "Explorar si el rechazo viene de daño o inseguridad y responder con claridad" },
    { nombre: "Envidia", color: "#ffd0d7", text: "#6f303e", siente: "Amargura, tensión, comparación constante, sensación de injusticia", dispara: "Ver logros o bienes ajenos que se desean, comparación social", funcion: "Señalar lo que valoras y no tienes, motivar cambio", mensaje: "Hay algo que deseo y siento que no tengo acceso", impulso: "Denigrar al otro, sabotear, paralizarse", respuesta: "Úsala como brújula hacia tus propias metas, sin compararte" },
    { nombre: "Gratitud", color: "#8ae1cd", text: "#02453a", siente: "Calidez, apertura, ligereza, expansión en el pecho", dispara: "Recibir ayuda, conexión genuina, reconocer lo que tienes", funcion: "Fortalecer vínculos, ampliar perspectiva, reforzar bienestar", mensaje: "Algo o alguien me aportó algo valioso", impulso: "Dar por sentado, no expresarla", respuesta: "Exprésala, anótala, permítete recibirla plenamente" },
    { nombre: "Orgullo", color: "#bbefb0", text: "#195307", siente: "Expansión, energía alta, satisfacción profunda, confianza", dispara: "Logro propio, superar un reto, vivir conforme a tus valores", funcion: "Reforzar identidad y conductas de esfuerzo", mensaje: "Lo logré o confío en quién soy", impulso: "Presumir en exceso, volverse arrogante o despectivo", respuesta: "Celebra con humildad, compártelo genuinamente, deja que impulse el siguiente esfuerzo" },
    { nombre: "Nostalgia", color: "#dadaff", text: "#413d70", siente: "Calidez mezclada con melancolía, añoranza, sensación agridulce", dispara: "Recuerdos del pasado, lugares, personas o épocas que ya no están", funcion: "Reforzar identidad, valorar lo vivido, conectar pasado y presente", mensaje: "Algo de lo que fui o viví me importa mucho", impulso: "Vivir en el pasado, evitar o escapar el presente", respuesta: "Honra lo vivido, trae algo de ese pasado conscientemente al hoy" },
    { nombre: "Alivio", color: "#abf1eb", text: "#035350", siente: "Descarga, relajación, soltar tensión, respiración más libre", dispara: "Fin de una amenaza, resolución de problema, buenas noticias", funcion: "Señalar que el peligro pasó, permitir recuperación", mensaje: "Lo que temía no ocurrió o ya pasó", impulso: "Ignorar lo que causó el estrés, saltarse la reflexión", respuesta: "Descansa conscientemente, usa la calma para procesar y prepararte" },
    { nombre: "Aburrimiento", color: "#d8d1bb", text: "#463c23", siente: "Vacío, inquietud, falta de motivación, tiempo que no avanza", dispara: "Falta de estímulo, rutina excesiva, metas poco claras", funcion: "Señalar necesidad de estimulación, significado o un nuevo desafío", mensaje: "Necesito algo que me active o tenga sentido", impulso: "Buscar distracciones vacías, quejarse, desconectarse", respuesta: "Busca una actividad con propósito, crea algo, desafía tu mente" },
    { nombre: "Disgusto", color: "#e4c3b1", text: "#54301a", siente: "Náuseas, ganas de alejarse, contracción corporal, malestar físico o moral", dispara: "Algo percibido como repugnante, injusto, ofensivo o incompatible con valores profundos", funcion: "Proteger de lo dañino (físico o moral), mantener integridad de valores", mensaje: "Algo viola mis límites físicos o morales", impulso: "Expulsar, rechazar, alejarse bruscamente", respuesta: "Nombra lo que lo genera, pon un límite claro, aléjate si es necesario" },
    { nombre: "Decepción", color: "#b7e7f8", text: "#034d60", siente: "Pesadez tranquila, desánimo suave, vacío donde esperaba algo", dispara: "Expectativa no cumplida, promesa rota, resultado por debajo de lo esperado", funcion: "Señalar que algo esperado no llegó, invitar a reajustar expectativas", mensaje: "Esperaba algo que no se dio", impulso: "Resignarse, desconectarse, buscar culpables", respuesta: "Valida la expectativa, revisa si era realista, redirige tu energía" },
    { nombre: "Ternura", color: "#caf3e0", text: "#1d5641", siente: "Calidez suave, ganas de cuidar, apertura en el pecho, sensación de querer proteger", dispara: "Algo o alguien frágil, vulnerable o querido: hijos, mascotas, momentos íntimos", funcion: "Fortalecer vínculos, motivar el cuidado, profundizar la conexión", mensaje: "Hay algo que quiero proteger o acercar", impulso: "Contener la expresión, minimizarla como tontería o debilidad", respuesta: "Permítete expresarla, acércate, cuida sin perder tus propios límites" }
];

/** @type {EmotionRelation[]} */
export const EMOTION_RELATIONS = [
    // Coexisten frecuentemente
    { from: "Ansiedad",      to: "Miedo",         type: "coexiste"  },
    { from: "Ansiedad",      to: "Preocupación",  type: "coexiste"  },
    { from: "Angustia",      to: "Tristeza",      type: "coexiste"  },
    { from: "Tristeza",      to: "Soledad",       type: "coexiste"  },
    { from: "Tristeza",      to: "Culpa",         type: "coexiste"  },
    { from: "Decepción",     to: "Tristeza",      type: "coexiste"  },
    { from: "Nostalgia",     to: "Tristeza",      type: "coexiste"  },
    { from: "Vergüenza",     to: "Culpa",         type: "coexiste"  },
    { from: "Vergüenza",     to: "Rechazo",       type: "coexiste"  },
    { from: "Celos",         to: "Envidia",       type: "coexiste"  },
    { from: "Enojo",         to: "Frustración",   type: "coexiste"  },
    { from: "Enojo",         to: "Irritabilidad", type: "coexiste"  },
    { from: "Alegría",       to: "Entusiasmo",    type: "coexiste"  },
    { from: "Alegría",       to: "Gratitud",      type: "coexiste"  },
    { from: "Felicidad",     to: "Alegría",       type: "coexiste"  },
    { from: "Placer",        to: "Alegría",       type: "coexiste"  },
    { from: "Calma",         to: "Alivio",        type: "coexiste"  },
    { from: "Orgullo",       to: "Alegría",       type: "coexiste"  },
    { from: "Disgusto",      to: "Enojo",         type: "coexiste"  },
    { from: "Celos",         to: "Miedo",         type: "coexiste"  },
    { from: "Rechazo",       to: "Soledad",       type: "coexiste"  },
    { from: "Nostalgia",     to: "Alegría",       type: "coexiste"  },
    // Puede escalar a
    { from: "Irritabilidad", to: "Enojo",         type: "escala_a"  },
    { from: "Celos",         to: "Enojo",         type: "escala_a"  },
    { from: "Frustración",   to: "Enojo",         type: "escala_a"  },
    { from: "Preocupación",  to: "Ansiedad",      type: "escala_a"  },
    { from: "Ansiedad",      to: "Angustia",      type: "escala_a"  },
    { from: "Tristeza",      to: "Angustia",      type: "escala_a"  },
    // Puede enmascarar
    { from: "Enojo",         to: "Miedo",         type: "enmascara" },
    { from: "Enojo",         to: "Tristeza",      type: "enmascara" },
    { from: "Irritabilidad", to: "Tristeza",      type: "enmascara" },
    { from: "Confusión",     to: "Miedo",         type: "enmascara" },
    { from: "Aburrimiento",  to: "Tristeza",      type: "enmascara" },
    // Emoción opuesta
    { from: "Alegría",       to: "Tristeza",      type: "opuesta"   },
    { from: "Calma",         to: "Ansiedad",      type: "opuesta"   },
    { from: "Gratitud",      to: "Envidia",       type: "opuesta"   },
    { from: "Orgullo",       to: "Vergüenza",     type: "opuesta"   },
    { from: "Alivio",        to: "Angustia",      type: "opuesta"   },
    { from: "Entusiasmo",    to: "Aburrimiento",  type: "opuesta"   },
    { from: "Felicidad",     to: "Tristeza",      type: "opuesta"   },
];

/** @type {MoodCategory[]} */
export const MOOD_CATEGORIES = [
    { key: "agitado",    labelKey: "checkin.moodAgitado",    emoji: "😤", color: "#F5A5A0", ink: "#7A2E2E", emotions: ["Enojo", "Frustración", "Irritabilidad", "Ansiedad", "Miedo", "Preocupación", "Angustia", "Envidia", "Disgusto"] },
    { key: "triste",     labelKey: "checkin.moodTriste",     emoji: "😢", color: "#A4C3E3", ink: "#1F3F66", emotions: ["Tristeza", "Soledad", "Nostalgia", "Culpa", "Vergüenza", "Rechazo", "Decepción"] },
    { key: "confundido", labelKey: "checkin.moodConfundido", emoji: "🤔", color: "#F5D88A", ink: "#7A5A1A", emotions: ["Confusión", "Aburrimiento", "Celos"] },
    { key: "bien",       labelKey: "checkin.moodBien",       emoji: "😌", color: "#8FD4AE", ink: "#1E5237", emotions: ["Calma", "Alivio", "Gratitud", "Felicidad", "Alegría", "Orgullo", "Entusiasmo", "Placer", "Ternura"] }
];
