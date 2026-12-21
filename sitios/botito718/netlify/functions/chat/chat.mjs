// ============================================================
//  Botito718 - Función de Netlify que consulta a Claude (Anthropic)
//  Prof. y Mg. Hugo D. Karlau
//
//  Recibe la conversación desde la página, busca en la base de
//  conocimiento los fragmentos relacionados, arma las instrucciones
//  y devuelve la respuesta de Claude en tiempo real (streaming).
//
//  La clave NUNCA llega al navegador: se lee de las variables de
//  entorno configuradas en Netlify.
//
//  Claves: si no se carga ninguna, usa la puerta de enlace de IA de Netlify
//  (AI Gateway), que pone ANTHROPIC_API_KEY y ANTHROPIC_BASE_URL sola y
//  descuenta los créditos del plan. Opcionales, en Netlify > Environment variables:
//    ANTHROPIC_API_KEY  clave propia de Anthropic (reemplaza a la de Netlify)
//    CODIGO_CURSO       si se carga, la página pide ese código para entrar
//    ANTHROPIC_MODEL    por defecto: claude-haiku-5-5
// ============================================================

import INSTRUCCIONES from "./instrucciones.mjs";
import { buscar } from "./buscador.mjs";
import { INDICE } from "./base_conocimiento.mjs";

const MAX_MENSAJES = 20;          // historial máximo que se envía
const MAX_CARACTERES = 3000;      // largo máximo de cada mensaje
const MAX_IMAGEN = 3_000_000;     // tamaño máximo de la imagen en base64 (unos 2,2 MB)
const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];

// Cursos de la escuela que usan Botito y el año al que corresponden
const CURSOS = { "1ro 1ra": "1", "3ro 1ra": "3", "3ro 2da": "3" };
const MATERIAS = { matematica: "Matemática", ingles: "Inglés" };

// Deja en las instrucciones solo los bloques del año y de la materia del estudiante
function instruccionesPara(anio, materia) {
  const quitar = materia === "matematica" ? "INGLES" : "MATEMATICA";
  return INSTRUCCIONES
    .replace(new RegExp(`\\[${quitar}\\][\\s\\S]*?\\[\\/${quitar}\\]\\n?`, "g"), "")
    .replace(/\[SOLO (\d)\]\n?([\s\S]*?)\[\/SOLO \1\]\n?/g, (_, n, bloque) => (n === anio ? bloque : ""))
    .replace(/\[\/?(?:MATEMATICA|INGLES)\]\n?/g, "")
    .replace(/\n{3,}/g, "\n\n");
}

function responderJSON(status, datos) {
  return new Response(JSON.stringify(datos), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
}

function bloqueFragmentos(fragmentos) {
  if (!fragmentos.length) return "\nFRAGMENTOS DE LOS MATERIALES: no se encontraron fragmentos relacionados con esta consulta.\n";
  return "\nFRAGMENTOS DE LOS MATERIALES DE LA ESCUELA RELACIONADOS CON LA CONSULTA:\n" + fragmentos
    .map((f, i) => `--- Fragmento ${i + 1} - Fuente: ${f.fuente} ---\n${f.texto}`)
    .join("\n\n") + "\n--- Fin de los fragmentos ---\n";
}

// Convierte un mensaje de la página al formato de la API de Claude
function convertir(m, conImagen) {
  const rol = m && m.rol === "asistente" ? "assistant" : "user";
  const texto = String((m && m.texto) || "").slice(0, MAX_CARACTERES).trim();
  if (rol === "user" && conImagen && m.imagen && m.imagen.datos) {
    const bloques = [{
      type: "image",
      source: { type: "base64", media_type: m.imagen.tipo, data: m.imagen.datos },
    }];
    bloques.push({ type: "text", text: texto || "Te envío una foto del ejercicio." });
    return { role: rol, content: bloques };
  }
  const aviso = rol === "user" && m && m.imagen ? " [El estudiante había adjuntado una imagen en este mensaje.]" : "";
  return { role: rol, content: (texto || "(mensaje vacío)") + aviso };
}

// Lee una variable de entorno (las de la puerta de enlace de IA las pone Netlify)
function variable(nombre) {
  return Netlify.env.get(nombre) || process.env[nombre] || "";
}

// Busca fragmentos. Si el mensaje trae varias preguntas, busca cada una por separado
// para que un tema no tape al otro.
function buscarFragmentos(ultimo, anterior, filtro) {
  const partes = ultimo.split(/[?\n]+|\.\s/).map((t) => t.trim()).filter((t) => t.length > 14).slice(0, 4);
  const listas = [buscar(`${ultimo} ${ultimo} ${anterior}`, { k: 4, maxCaracteres: 6500, ...filtro })];
  if (partes.length > 1) for (const t of partes) listas.unshift(buscar(t, { k: 2, maxCaracteres: 3500, ...filtro }));
  const elegidos = new Set();
  let total = 0;
  for (const f of listas.flat()) {
    if (elegidos.size >= 7 || elegidos.has(f) || total + f.texto.length > 10000) continue;
    elegidos.add(f); total += f.texto.length;
  }
  return [...elegidos];
}

// ---------- Manejador principal ----------
export default async (req) => {
  if (req.method !== "POST") return responderJSON(405, { error: "Método no permitido." });

  const claveApi = variable("ANTHROPIC_API_KEY");
  if (!claveApi) {
    // A veces una copia de la función arranca sin las credenciales de Netlify y queda así.
    // Se cierra esa copia para que el próximo intento (la página reintenta sola) use una nueva.
    console.error("Sin credenciales de IA en esta copia de la función: se reinicia.");
    if (process.env.AWS_LAMBDA_FUNCTION_NAME) process.exit(1);
    return responderJSON(503, { error: "Botito no pudo conectarse con la IA. Probá de nuevo en un minuto." });
  }

  let datos;
  try { datos = await req.json(); } catch { return responderJSON(400, { error: "Solicitud inválida." }); }
  const { codigo, curso, materia, mensajes } = datos || {};
  const anio = Object.hasOwn(CURSOS, String(curso)) ? CURSOS[curso] : "";
  if (!anio) return responderJSON(400, { error: "Elegí tu curso para empezar." });
  if (!Object.hasOwn(MATERIAS, String(materia))) return responderJSON(400, { error: "Elegí la materia: Matemática o Inglés." });

  // Código del curso: limita el acceso a los estudiantes de la escuela
  const codigoReal = Netlify.env.get("CODIGO_CURSO");
  if (codigoReal && String(codigo || "").trim().toLowerCase() !== codigoReal.trim().toLowerCase()) {
    return responderJSON(403, { error: "El código del curso no es correcto. Pedíselo a tu docente." });
  }

  if (!Array.isArray(mensajes) || mensajes.length === 0) {
    return responderJSON(400, { error: "No llegó ningún mensaje." });
  }

  // Validación de la imagen (solo se envía la del último mensaje)
  const ultimoMsj = mensajes[mensajes.length - 1];
  if (ultimoMsj && ultimoMsj.imagen) {
    const img = ultimoMsj.imagen;
    if (!TIPOS_IMAGEN.includes(img.tipo) || typeof img.datos !== "string" || img.datos.length > MAX_IMAGEN) {
      return responderJSON(400, { error: "La imagen no es válida o es demasiado grande. Probá con otra foto." });
    }
  }

  const recientes = mensajes.slice(-MAX_MENSAJES);
  const historial = recientes.map((m, i) => convertir(m, i === recientes.length - 1));
  while (historial.length && historial[0].role !== "user") historial.shift();   // debe empezar el usuario
  if (!historial.length || historial[historial.length - 1].role !== "user") {
    return responderJSON(400, { error: "El último mensaje debe ser del estudiante." });
  }

  // Consulta para el buscador: último mensaje (con más peso) + el anterior del estudiante
  const delUsuario = recientes.filter((m) => m.rol !== "asistente").map((m) => String(m.texto || ""));
  const ultimo = delUsuario[delUsuario.length - 1] || "";
  const fragmentos = buscarFragmentos(ultimo, delUsuario[delUsuario.length - 2] || "", { anio, materia });

  const modelo = Netlify.env.get("ANTHROPIC_MODEL") || "claude-haiku-5-5";

  const base = (variable("ANTHROPIC_BASE_URL") || "https://api.anthropic.com").replace(/\/+$/, "");
  const sesion = `\nDATO DE LA SESIÓN: el/la estudiante cursa ${curso} (${anio}° año) y está trabajando ${MATERIAS[materia]}. ` +
    `Usá SOLO material de ${anio}° año.\n` +
    `ÍNDICE DE CUADERNILLOS CARGADOS PARA ESTE AÑO Y MATERIA:\n${(INDICE[anio + materia] || ["(todavía no hay)"]).map((t) => "- " + t).join("\n")}\n`;

  let r;
  try {
    r = await fetch(`${base}/v1/messages`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": claveApi,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: modelo,
        max_tokens: 4096,
        stream: true,
        system: [
          // Parte fija: se guarda en caché para abaratar las consultas
          { type: "text", text: instruccionesPara(anio, materia), cache_control: { type: "ephemeral" } },
          // Parte variable: fragmentos de la base de conocimiento
          { type: "text", text: sesion + bloqueFragmentos(fragmentos) },
        ],
        messages: historial,
      }),
    });
  } catch (e) {
    console.error("Error de conexión con Anthropic:", e);
    return responderJSON(502, { error: "Ocurrió un error de conexión. Probá de nuevo." });
  }

  if (r.status === 429 || r.status === 529) {
    return responderJSON(429, { error: "Botito718 está recibiendo muchas consultas. Probá de nuevo en un minuto." });
  }
  if (!r.ok || !r.body) {
    console.error("Error de Anthropic:", r.status, await r.text().catch(() => ""));
    return responderJSON(502, { error: "No se pudo obtener respuesta. Probá de nuevo en un rato." });
  }

  // Se transforma el flujo de eventos de la API en texto simple para la página
  const lector = r.body.getReader();
  const decodificador = new TextDecoder();
  const codificador = new TextEncoder();
  let resto = "";

  const flujo = new ReadableStream({
    async start(controlador) {
      try {
        while (true) {
          const { done, value } = await lector.read();
          if (done) break;
          resto += decodificador.decode(value, { stream: true });
          const lineas = resto.split("\n");
          resto = lineas.pop();                    // la última puede estar incompleta
          for (const linea of lineas) {
            if (!linea.startsWith("data:")) continue;
            let ev;
            try { ev = JSON.parse(linea.slice(5).trim()); } catch { continue; }
            if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") {
              controlador.enqueue(codificador.encode(ev.delta.text));
            } else if (ev.type === "error") {
              console.error("Error durante la respuesta:", JSON.stringify(ev.error));
              controlador.enqueue(codificador.encode("\n\n(Se cortó la respuesta. Probá de nuevo.)"));
            }
          }
        }
      } catch (e) {
        console.error(e);
      }
      controlador.close();
    },
    cancel() { lector.cancel().catch(() => {}); },
  });

  return new Response(flujo, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });
};

export const config = {
  path: "/api/chat",
  method: "POST",
  // Límite por dispositivo para evitar abusos: 20 consultas por minuto
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
