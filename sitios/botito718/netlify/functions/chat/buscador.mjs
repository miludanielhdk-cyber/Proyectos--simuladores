// ============================================================
//  Botito718 - Buscador de fragmentos (BM25 simple, sin dependencias)
//  Elige los fragmentos de la base de conocimiento más parecidos a la
//  consulta, para enviar al modelo solo lo necesario.
// ============================================================
import BASE from "./base_conocimiento.mjs";

// Palabras muy comunes que no ayudan a buscar
const VACIAS = new Set(("que como para por con una uno unos unas los las del al de la el en y o u a se su sus es son " +
  "tengo tiene tener puedo puede hay cual cuales cuando donde quien esta este esto estos estas ese esa eso " +
  "me mi mis te tu tus le les lo nos hola gracias porfa favor necesito quiero saber sobre algo muy mas pero " +
  "sin hace hacer ser fue era ayuda ayudame explicame dame podes the and you are").split(" "));

// Sinónimos frecuentes en las consultas de los estudiantes
const SINONIMOS = {
  mcm: "minimo comun multiplo multiplos", mcd: "maximo comun divisor divisores",
  divisibilidad: "divisores multiplos criterios", primos: "primo compuesto factorizacion",
  combinadas: "operaciones jerarquia parentesis", fracciones: "fraccion numerador denominador",
  ecuaciones: "ecuacion incognita miembros", angulos: "angulo grados sexagesimal",
  area: "superficie perimetro", perimetro: "contorno area",
  potencias: "potenciacion exponente base", raices: "radicacion raiz",
  "to": "verb be", be: "am is are verb", verbo: "verb",
};

export function normalizar(texto) {
  return String(texto || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ]+/g, " ").trim();
}

// Palabras normalizadas, sin vacías, recortadas a 7 letras (raíz aproximada)
export function tokens(texto) {
  return normalizar(texto)
    .split(" ")
    .filter((t) => (t.length >= 3 || /^\d+$/.test(t)) && !VACIAS.has(t))
    .map((t) => t.slice(0, 7));
}

function expandir(consulta) {
  const extra = normalizar(consulta).split(" ").map((t) => SINONIMOS[t] || "").join(" ");
  return consulta + " " + extra;
}

// ---- Índice (se arma una sola vez por instancia de la función) ----
const DOCS = BASE.map((f) => {
  const lista = tokens(f.texto + " " + (f.etiquetas || "") + " " + f.fuente);
  const tf = new Map();
  for (const t of lista) tf.set(t, (tf.get(t) || 0) + 1);
  return { f, tf, largo: lista.length || 1 };
});
const DF = new Map();
for (const d of DOCS) for (const t of d.tf.keys()) DF.set(t, (DF.get(t) || 0) + 1);
const N = DOCS.length || 1;
const PROM = DOCS.reduce((s, d) => s + d.largo, 0) / N;

/**
 * Devuelve los fragmentos más relevantes para la consulta.
 * @param {string} consulta
 * @param {{k?: number, maxCaracteres?: number, minimo?: number, anio: string, materia: string}} op
 *   Solo se buscan fragmentos del año y de la materia elegidos: un estudiante
 *   de 1° nunca recibe material de 3°, y viceversa.
 */
export function buscar(consulta, { k = 4, maxCaracteres = 6000, minimo = 2.5, anio, materia } = {}) {
  const q = tokens(expandir(consulta));
  if (!q.length) return [];
  const k1 = 1.4, b = 0.75;
  const puntajes = [];
  for (const d of DOCS) {
    if (d.f.anio !== anio || d.f.materia !== materia) continue;
    let s = 0;
    for (const t of q) {
      const n = d.tf.get(t);
      if (!n) continue;
      const df = DF.get(t);
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      s += idf * (n * (k1 + 1)) / (n + k1 * (1 - b + b * d.largo / PROM));
    }
    if (s >= minimo) puntajes.push([s, d.f]);   // se descartan coincidencias muy débiles
  }
  puntajes.sort((a, c) => c[0] - a[0]);
  const elegidos = [];
  let total = 0;
  for (const [, f] of puntajes) {
    if (elegidos.length >= k) break;
    if (total + f.texto.length > maxCaracteres) continue;
    elegidos.push(f);
    total += f.texto.length;
  }
  return elegidos;
}
