// ============================================================
//  Función de Netlify de Albus Bot (CUP): recibe la conversación
//  desde la página, busca en los cuadernillos del CUP los fragmentos
//  relacionados con la consulta, arma las instrucciones y consulta a
//  Gemini. La clave NUNCA llega al navegador: se lee de la variable
//  de entorno GEMINI_API_KEY configurada en Netlify.
//
//  Variables de entorno (Netlify > Project configuration > Environment variables):
//    GEMINI_API_KEY   (obligatoria) clave de Google AI Studio
//    CODIGO_DOCENTE   (recomendada) código que deben ingresar los docentes
//    GEMINI_MODEL     (opcional)    por defecto: gemini-flash-lite-latest (rápido). Si se elige
//                                   otro (p. ej. gemini-flash-latest), usa "pensamiento" corto y,
//                                   si tarda más de 20 s, responde con gemini-flash-lite-latest
// ============================================================

import INSTRUCCIONES_ALBUS from "./instrucciones.mjs";
import { buscar } from "./buscador.mjs";

const MAX_MENSAJES = 20;      // historial máximo que se envía a Gemini
const MAX_CARACTERES = 2000;  // largo máximo de cada mensaje

// Modos disponibles según el perfil
// Albus es solo para estudiantes (dic 2026): el perfil docente quedó desactivado.
const MODOS_POR_PERFIL = {
  estudiante: ["tutor"],
};

// ---------- Modelos y tiempos ----------
const MODELO_PRINCIPAL = "gemini-flash-lite-latest";  // rápido (1 a 3 s)
const MODELO_RESPALDO = "gemini-flash-lite-latest";   // se usa si el modelo elegido en GEMINI_MODEL tarda
const LIMITE_PRINCIPAL_MS = 20000;  // tiempo máximo de espera del modelo principal
const LIMITE_RESPALDO_MS = 8000;    // tiempo máximo del respaldo (en total, menos de 30 s)

// "Pensamiento" corto para los modelos que lo usan: los nuevos aceptan thinkingLevel
// y los anteriores thinkingBudget; si un modelo rechaza una opción (error 400), se prueba la siguiente.
const OPCIONES_PENSAMIENTO = [{ thinkingLevel: "low" }, { thinkingBudget: 512 }, null];

// Hace la consulta a Gemini. Devuelve la respuesta (Response) o null si se agotó el tiempo.
async function consultarGemini(clave, modelo, instrucciones, historial, temperatura, limiteMs) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(modelo)}:generateContent`;
  const fin = Date.now() + limiteMs;
  const opciones = /lite/.test(modelo) ? [null] : OPCIONES_PENSAMIENTO;
  let r = null;
  for (const pensamiento of opciones) {
    const restante = fin - Date.now();
    if (restante <= 500) return null;
    const generationConfig = { temperature: temperatura, maxOutputTokens: 4096 };
    if (pensamiento) generationConfig.thinkingConfig = pensamiento;
    try {
      r = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": clave },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: instrucciones }] }, contents: historial, generationConfig }),
        signal: AbortSignal.timeout(restante),
      });
    } catch (e) {
      if (e && (e.name === "TimeoutError" || e.name === "AbortError")) return null;
      throw e;
    }
    if (r.status !== 400 || !pensamiento) return r;   // solo se reintenta si la opción de pensamiento fue rechazada
    console.error("Gemini rechazó", JSON.stringify(pensamiento), "en", modelo, ":", (await r.text()).slice(0, 300));
  }
  return r;
}

function responder(status, datos) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

// Arma el bloque de fragmentos que se agrega al final de las instrucciones
function bloqueFragmentos(titulo, fragmentos) {
  if (!fragmentos.length) return `\n${titulo}:\n(No se encontraron fragmentos relacionados con esta consulta.)\n`;
  return `\n${titulo}:\n` + fragmentos
    .map((f, i) => `--- Fragmento ${i + 1} · Fuente: ${f.fuente} ---\n${f.texto}`)
    .join("\n\n") + "\n--- Fin de los fragmentos ---\n";
}

// ---------- Instrucciones según perfil y modo ----------
// Deja en las instrucciones solo el bloque [SOLO N] del año del estudiante
// y quita los de los otros años (así Albus no conoce el temario de otros años).
function instruccionesDelAnio(anio) {
  return INSTRUCCIONES_ALBUS
    .replace(/\[SOLO (\d)\]\n?([\s\S]*?)\[\/SOLO \1\]\n?/g, (_, n, bloque) => (n === anio ? bloque : ""))
    .replace(/\n{3,}/g, "\n\n");
}

function armarInstrucciones(perfil, modo, anio, consulta) {
  const datoAnio = `\nDATO DE LA SESIÓN: el/la estudiante cursa ${anio}.º año. Trabajá SOLO con el material de ${anio}.º año: ` +
    `no menciones ni uses materiales, páginas, clases ni actividades de otros años.\n`;

  // Estudiante: instrucciones de Albus para su año + fragmentos de los materiales de ese año solamente
  if (perfil === "estudiante") {
    const frs = buscar("cup", consulta, { tipo: "cuadernillo", k: 4, maxCaracteres: 6500, anio });
    return instruccionesDelAnio(anio) + "\n" + datoAnio +
      bloqueFragmentos(`FRAGMENTOS DE LOS MATERIALES DE ${anio}.º AÑO DEL CUP RELACIONADOS CON LA CONSULTA`, frs);
  }

  // Docente
  const comunes = `
Sos Albus Bot, asistente de Matemática del Colegio Universitario Patagónico (CUP) "Profesora Adriana Librandi" (UNPSJB), Comodoro Rivadavia, Ciclo Básico (1.º a 3.º año).
Estás hablando con un/a docente del Departamento de Matemática. Respondés en español rioplatense con voseo, con trato cordial, claro y profesional.
Reglas: no inventes datos institucionales, normativa ni diseños curriculares; verificá rigurosamente cada resultado (signos, jerarquía de operaciones, exponentes, radicales, fracciones).
Formato matemático: LaTeX entre $...$ o $$...$$; fracciones SIEMPRE con \\frac{numerador}{denominador}, nunca a/b; \\cdot o \\times para multiplicar; \\sqrt{} con todo el radicando; coma decimal. No uses tablas Markdown con barras verticales: usá listas.
`;
  const frs = buscar("cup", consulta, { tipo: "cuadernillo", k: 4, maxCaracteres: 6500, anio });
  if (modo === "tutor") {
    return comunes + `
MODO: TUTOR DE MATEMÁTICA (consulta docente).
- Podés mostrar resoluciones completas y comentadas, señalar errores frecuentes de estudiantes y proponer variantes.
- Tomá como referencia el lenguaje, la notación y los procedimientos de los cuadernillos del CUP.
${bloqueFragmentos("FRAGMENTOS DE LOS CUADERNILLOS DEL CUP", frs)}`;
  }
  return comunes + `
MODO: ASISTENTE DOCENTE.
- Ayudás a planificar clases y secuencias, redactar consignas claras, armar actividades graduadas, rúbricas, criterios de evaluación y adecuaciones.
- Las propuestas deben estar listas para usar: título, propósito, consignas numeradas y, si se pide, clave de corrección aparte.
- Los materiales del CUP son del Departamento de Matemática, sin nombres de docentes.
Como referencia de estilo y de contenidos ya trabajados, estos son fragmentos de los cuadernillos del CUP relacionados con la consulta:
${bloqueFragmentos("FRAGMENTOS DE LOS CUADERNILLOS DEL CUP", frs)}`;
}

// ---------- Manejador principal ----------
export default async (req) => {
  if (req.method !== "POST") return responder(405, { error: "Método no permitido." });

  const clave = process.env.GEMINI_API_KEY;
  if (!clave) {
    return responder(500, { error: "Albus todavía no está configurado (falta la clave de Gemini en Netlify)." });
  }

  let datos;
  try { datos = await req.json(); } catch { return responder(400, { error: "Solicitud inválida." }); }
  const { perfil, modo, codigo, mensajes } = datos || {};
  const anio = ["1", "2", "3"].includes(String(datos?.anio)) ? String(datos.anio) : "";

  if (!MODOS_POR_PERFIL[perfil]) return responder(400, { error: "Perfil no válido." });
  if (!MODOS_POR_PERFIL[perfil].includes(modo)) return responder(400, { error: "Modo no válido para este perfil." });
  if (perfil === "estudiante" && !anio) return responder(400, { error: "Elegí tu año (1.º, 2.º o 3.º) para empezar." });

  if (perfil === "docente") {
    const codigoReal = process.env.CODIGO_DOCENTE;
    if (codigoReal && String(codigo || "").trim() !== codigoReal) {
      return responder(403, { error: "El código docente no es correcto." });
    }
  }

  if (!Array.isArray(mensajes) || mensajes.length === 0) return responder(400, { error: "No llegó ningún mensaje." });

  // Historial en el formato de Gemini (user / model)
  const historial = mensajes.slice(-MAX_MENSAJES).map((m) => ({
    role: m && m.rol === "asistente" ? "model" : "user",
    parts: [{ text: String((m && m.texto) || "").slice(0, MAX_CARACTERES) }],
  }));
  while (historial.length && historial[0].role !== "user") historial.shift();   // Gemini espera que empiece el usuario
  if (!historial.length || historial[historial.length - 1].role !== "user") {
    return responder(400, { error: "El último mensaje debe ser del usuario." });
  }

  // Consulta para la búsqueda: último mensaje (con más peso) + el anterior del usuario
  const delUsuario = historial.filter((h) => h.role === "user").map((h) => h.parts[0].text);
  const ultimo = delUsuario[delUsuario.length - 1];
  const consulta = `${ultimo} ${ultimo} ${delUsuario[delUsuario.length - 2] || ""}`;

  const modelo = process.env.GEMINI_MODEL || MODELO_PRINCIPAL;
  const instrucciones = armarInstrucciones(perfil, modo, anio, consulta);
  const temperatura = 0.4;

  try {
    let r = await consultarGemini(clave, modelo, instrucciones, historial, temperatura, LIMITE_PRINCIPAL_MS);
    if ((r === null || (!r.ok && r.status !== 429)) && modelo !== MODELO_RESPALDO) {
      if (r !== null) console.error("Error de Gemini (modelo principal):", r.status, await r.text());
      else console.error("El modelo principal superó el tiempo límite; se usa el de respaldo.");
      r = await consultarGemini(clave, MODELO_RESPALDO, instrucciones, historial, temperatura, LIMITE_RESPALDO_MS);
    }

    if (r === null) return responder(504, { error: "Albus tardó demasiado en responder. Probá de nuevo." });
    if (r.status === 429) {
      return responder(429, { error: "Se alcanzó el límite de consultas por el momento. Probá de nuevo en unos minutos." });
    }
    if (!r.ok) {
      console.error("Error de Gemini:", r.status, await r.text());
      return responder(502, { error: "No se pudo obtener respuesta de Albus. Probá de nuevo en un rato." });
    }

    const json = await r.json();
    const partes = json?.candidates?.[0]?.content?.parts || [];
    const texto = partes.filter((p) => typeof p.text === "string" && !p.thought).map((p) => p.text).join("").trim();
    if (!texto) return responder(200, { respuesta: "No pude generar una respuesta para esa consulta. ¿Podés reformularla?" });
    return responder(200, { respuesta: texto });
  } catch (e) {
    console.error(e);
    return responder(500, { error: "Ocurrió un error de conexión. Probá de nuevo." });
  }
};

export const config = { path: "/api/chat" };
