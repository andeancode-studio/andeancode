// Lo que sabe el buscador: qué páginas le sirven a cada negocio y para qué. Las razones van por grupo y
// contestan «¿Qué quiere lograr?». Un negocio que no encaja en un grupo va en uno propio.
import type { IdTipo } from "../datos/servicios";

export interface Opcion {
  tipo: IdTipo;
  logra: string;
}

export interface Negocio {
  nombre: string;
  /** Otras maneras de decirlo. Solo sirven para buscar. */
  alias: string[];
  opciones: Opcion[];
}

type Logros = Partial<Record<IdTipo, string>>;

/** «Dentista|odontólogo»: lo primero es lo que se muestra. Las opciones salen en el orden escrito. */
const grupos: [Logros, string[]][] = [
  [
    {
      conozcan: "Que vean el menú, el horario y cómo llegar",
      catalogo: "Que escojan los platos y le manden el pedido",
      reservas: "Que le pidan mesa con día y hora",
    },
    ["Restaurante|comida|cevichería|comida china", "Asadero|pollos|parrilla", "Pizzería|pizzas"],
  ],
  [
    {
      conozcan: "Que vean la carta, el horario y cómo llegar",
      reservas: "Que le pidan mesa con día y hora",
    },
    ["Bar|cervecería", "Fonda|cantina|estadero"],
  ],
  [
    {
      conozcan: "Que sepan qué hay, dónde queda y a qué hora abre",
      catalogo: "Que escojan y le manden el pedido",
    },
    [
      "Cafetería|café|tintos",
      "Panadería|pan|pandebonos",
      "Heladería|helados",
      "Comidas rápidas|hamburguesas|perros calientes|salchipapas",
      "Arepas",
      "Empanadas|buñuelos|fritos",
      "Jugos|frutería|fruver",
    ],
  ],
  [
    {
      catalogo: "Que escojan sabor, tamaño y fecha de entrega",
      tienda: "Que paguen al hacer el pedido",
      conozcan: "Que vean lo que hace y le escriban",
    },
    ["Pastelería|tortas|repostería|postres|ponqués"],
  ],
  [
    {
      catalogo: "Que escojan y digan para cuándo lo necesitan",
      tienda: "Que paguen al hacer el pedido",
    },
    ["Desayunos sorpresa|desayunos a domicilio", "Anchetas|canastas"],
  ],
  [
    {
      catalogo: "Que digan la fecha y cuántas personas son",
      conozcan: "Que vean lo que prepara y le escriban",
    },
    ["Banquetes|catering|eventos", "Refrigerios|pasabocas", "Almuerzos por encargo|almuerzos"],
  ],
  [
    {
      catalogo: "Que escojan qué necesitan y cuántos",
      reservas: "Que aparten la fecha",
    },
    ["Alquiler de mesas y sillas|carpas|inflables|menaje"],
  ],
  [
    {
      conozcan: "Que lo encuentren y lo llamen cuando lo necesiten",
      reservas: "Que le pidan la visita con día y hora",
    },
    [
      "Electricista",
      "Plomero|fontanero|plomería|destapar cañerías",
      "Cerrajero|cerrajería|chapas",
      "Jardinero|jardinería|guadaña",
      "Pintor|pintura de casas",
      "Técnico de neveras y lavadoras|electrodomésticos|refrigeración",
      "Fumigación|control de plagas",
      "Acarreos|trasteos|mudanzas|transporte|fletes",
      "Aseo|limpieza|lavado de muebles",
      "Albañil|maestro de obra|remodelaciones|construcción",
      "Cámaras de seguridad|alarmas|internet",
    ],
  ],
  [
    {
      conozcan: "Que sepan qué arregla, dónde queda y a qué hora abre",
      reservas: "Que aparten turno antes de ir",
    },
    [
      "Taller de mecánica|mecánico|carros|latonería",
      "Taller de motos|motos",
      "Arreglo de celulares|celulares|computadores",
      "Taller de bicicletas|bicicletas",
    ],
  ],
  [
    {
      conozcan: "Que sepan dónde queda y a qué hora abre",
      reservas: "Que aparten turno antes de ir",
    },
    ["Lavadero de carros|lavado de carros|autolavado", "Montallantas|llantas"],
  ],
  [
    {
      conozcan: "Que vean en qué les puede ayudar y le escriban",
      reservas: "Que le pidan una cita con día y hora",
    },
    [
      "Abogado|abogada|derecho",
      "Contador|contadora|contabilidad|impuestos",
      "Asesorías|asesor|consultor|consultoría|seguros|trámites",
    ],
  ],
  [
    {
      conozcan: "Que vean sus trabajos y le escriban",
      reservas: "Que le pidan una visita con día y hora",
    },
    ["Arquitecto|arquitecta|diseño de interiores", "Ingeniero|ingeniera", "Topógrafo|topografía"],
  ],
  [
    {
      conozcan: "Que lo encuentren y le escriban",
      catalogo: "Que vean las propiedades con fotos y precio",
      reservas: "Que le pidan una visita",
    },
    ["Inmobiliaria|bienes raíces|finca raíz|arriendos|venta de lotes|apartamentos|casas"],
  ],
  [
    {
      conozcan: "Que vean sus obras y le escriban",
      catalogo: "Que vean los proyectos en venta, con fotos",
      reservas: "Que le pidan una visita",
    },
    ["Constructora|obras|proyectos de vivienda"],
  ],
  [
    {
      reservas: "Que le pidan la cita con día y hora",
      conozcan: "Que sepan qué atiende, dónde y en qué horario",
    },
    [
      "Dentista|odontólogo|odontología|ortodoncia",
      "Médico|médica|doctor|doctora|consultorio",
      "Psicólogo|psicóloga|terapeuta|terapias",
      "Fisioterapeuta|fisioterapia",
      "Nutricionista|dietas",
    ],
  ],
  [
    {
      reservas: "Que pidan el examen con día y hora",
      catalogo: "Que vean las monturas y escojan",
      conozcan: "Que sepan dónde queda y a qué hora abre",
    },
    ["Óptica|gafas|lentes|optómetra"],
  ],
  [
    {
      reservas: "Que le pidan la cita con día y hora",
      catalogo: "Que le pidan alimento y accesorios",
      conozcan: "Que sepan qué atiende y a dónde llevar la mascota",
    },
    ["Veterinaria|veterinario|animales"],
  ],
  [
    {
      reservas: "Que aparten el día y la hora",
      conozcan: "Que vean cómo trabaja y dónde queda",
    },
    ["Peluquería de mascotas|peluquería canina|baño de perros|guardería de perros"],
  ],
  [
    {
      reservas: "Que aparten su turno sin llamarlo",
      conozcan: "Que vean sus trabajos y dónde queda",
    },
    [
      "Barbería|barbero",
      "Peluquería|salón de belleza|estilista",
      "Uñas|manicurista|manicure",
      "Cejas y pestañas|maquilladora",
      "Spa|masajes|masajista",
      "Centro de estética|estética|depilación",
      "Tatuador|tatuajes|piercing",
    ],
  ],
  [
    {
      reservas: "Que escojan las fechas y se las manden",
      conozcan: "Que vean el lugar y sepan cómo llegar",
    },
    [
      "Finca de recreo|finca para alquilar|finca|casa de campo",
      "Cabaña|chalet",
      "Glamping|domos",
      "Hotel|ecohotel|posada",
      "Hostal|hospedaje|alojamiento|Airbnb",
      "Zona de camping|camping",
    ],
  ],
  [
    {
      reservas: "Que aparten la hora o la fecha",
      conozcan: "Que vean el lugar y sepan cómo llegar",
    },
    ["Cancha de fútbol|cancha sintética|canchas", "Salón de eventos|fiestas|sede campestre"],
  ],
  [
    {
      reservas: "Que escojan el día y digan cuántos van",
      conozcan: "Que vean los paseos y desde dónde salen",
    },
    [
      "Paseos en lancha|lancha|kayak|embalse",
      "Cabalgatas|caballos",
      "Caminatas con guía|guía turístico|turismo|tours",
      "Parapente|deportes extremos",
    ],
  ],
  [
    {
      conozcan: "Que vean sus trabajos y le escriban",
      reservas: "Que le pidan una fecha",
    },
    [
      "Fotógrafo|fotografía|fotos|videos",
      "Músico|serenatas|mariachis|DJ|orquesta",
      "Decoración de fiestas|decoración|recreación|globos",
    ],
  ],
  [
    {
      conozcan: "Que sepan qué enseña, los horarios y cómo matricularse",
      reservas: "Que le pidan una visita o una clase de prueba",
    },
    [
      "Colegio|escuela",
      "Jardín infantil|guardería|preescolar",
      "Academia de inglés|idiomas",
      "Academia de música|clases de guitarra|canto",
      "Academia de baile|baile|danza",
      "Escuela de fútbol|escuela deportiva|natación",
      "Escuela de conducción|pase|licencia",
    ],
  ],
  [
    {
      reservas: "Que aparten su clase con día y hora",
      conozcan: "Que vean los horarios y dónde queda",
    },
    ["Gimnasio|crossfit|entrenador", "Yoga|pilates", "Clases particulares|profesor|tareas"],
  ],
  [
    {
      catalogo: "Que escojan medida y material, y le pidan el precio",
      conozcan: "Que vean sus trabajos y le escriban",
      reservas: "Que le pidan una visita para medir",
    },
    [
      "Taller de muebles|muebles|carpintería|carpintero|ebanistería|ebanista|comedores",
      "Cocinas integrales|closets|cocinas",
      "Cortinas y persianas|cortinas|persianas",
      "Vidriería|vidrios|espejos|ventanas|aluminio",
      "Taller de forja|rejas|soldador|soldadura|metalmecánica|ornamentación",
      "Tapicería|tapizar|colchones",
    ],
  ],
  [
    {
      catalogo: "Que escojan medida y marco, y le pidan el precio",
      conozcan: "Que vean sus trabajos y dónde queda",
    },
    ["Marquetería|cuadros|marcos"],
  ],
  [
    {
      catalogo: "Que escojan modelo y cantidad, y le pidan el precio",
      conozcan: "Que vean lo que ha hecho y le escriban",
    },
    [
      "Uniformes|dotaciones",
      "Estampados|camisetas estampadas|sublimación|bordados",
      "Confecciones|confección|modista|costura|sastre",
      "Imprenta|litografía|tarjetas|impresiones",
      "Avisos y publicidad|publicidad|letreros|vallas",
      "Empaques|cajas|bolsas",
      "Detalles para empresas|regalos empresariales|agendas",
    ],
  ],
  [
    {
      catalogo: "Que vean lo que tiene y le manden el pedido",
      tienda: "Que paguen al hacer el pedido",
      conozcan: "Que sepan dónde queda y a qué hora abre",
    },
    [
      "Vivero|matas|plantas|suculentas|orquídeas",
      "Floristería|flores|ramos|arreglos florales",
      "Artesanías|artesano|recuerdos",
      "Tienda de mascotas|comida para perros|acuario",
    ],
  ],
  [
    {
      conozcan: "Que sepan qué vende, dónde queda y a qué hora abre",
      catalogo: "Que le pidan lo que más vende",
    },
    [
      "Ferretería|herramientas|tornillos",
      "Depósito de materiales|materiales de construcción|cemento|adobes",
      "Droguería|farmacia",
      "Supermercado|minimercado|mercado|tienda de barrio|abarrotes",
      "Papelería|fotocopias|miscelánea|cacharrería",
      "Carnicería|carnes|pescadería",
      "Repuestos|repuestos de moto|repuestos de carro|autopartes",
      "Agropecuaria|insumos agrícolas|concentrados|abonos",
    ],
  ],
  [
    {
      catalogo: "Que escojan cantidad y fecha de entrega",
      conozcan: "Que lo encuentren y le escriban",
    },
    ["Huevos|gallinas|granja", "Leña|carbón", "Frutas y verduras|legumbres|aguacates|cosecha"],
  ],
  [
    {
      tienda: "Que compren y paguen en línea",
      catalogo: "Que escojan y le manden el pedido",
      conozcan: "Que sepan dónde queda su local y a qué hora abre",
    },
    [
      "Tienda de ropa|ropa|boutique|almacén de ropa|blusas|jeans",
      "Zapatería|zapatos|tenis|calzado",
      "Joyería|joyas|relojería|bisutería|plata",
      "Bolsos y morrales|bolsos|marroquinería|cuero",
      "Accesorios|manillas",
      "Cosméticos|maquillaje|productos de belleza|cremas",
      "Perfumes|perfumería|lociones",
      "Ropa para bebé|bebés|ropa infantil",
      "Ropa de segunda|segunda",
      "Ropa de cama|sábanas|cobijas|lencería",
      "Juguetería|juguetes",
      "Librería|libros",
      "Regalos|detalles|peluches",
      "Artículos deportivos|deportes|camping y pesca",
      "Antigüedades|coleccionables",
    ],
  ],
  [
    {
      tienda: "Que compren y paguen en línea",
      catalogo: "Que escojan y le manden el pedido",
      conozcan: "Que conozcan su marca y le escriban",
    },
    [
      "Café tostado|café de la finca|café en grano|marca de café",
      "Miel|abejas|polen",
      "Chocolates|cacao|dulces|confitería",
      "Quesos|quesería|lácteos|yogur",
      "Cerveza artesanal|cerveza",
      "Vinos|licores|licorera",
      "Mermeladas|salsas|conservas",
      "Cerámica|vajillas|loza",
      "Velas|aromas|jabones",
      "Tejidos|crochet|lanas|amigurumis",
    ],
  ],
  [
    {
      conozcan: "Que sepan qué lava, los precios y dónde queda",
      reservas: "Que le pidan la recogida con día y hora",
    },
    ["Lavandería|lavado de ropa|planchado"],
  ],
  [
    {
      conozcan: "Que lo encuentren y sepan cómo llegar",
      reservas: "Que aparten un puesto",
    },
    ["Parqueadero|garaje|bodegas"],
  ],
  [
    {
      conozcan: "Que lo encuentren y lo llamen a cualquier hora",
      catalogo: "Que comparen los planes",
    },
    ["Funeraria|exequias"],
  ],
];

export const negocios: Negocio[] = grupos.flatMap(([logros, nombres]) => {
  const opciones = Object.entries(logros).map(([tipo, logra]) => ({
    tipo: tipo as IdTipo,
    logra,
  }));
  return nombres.map((texto) => {
    const [nombre = "", ...alias] = texto.split("|");
    return { nombre, alias, opciones };
  });
});

/** Los que se pueden tocar sin escribir. Uno de cada clase, para que se entienda la idea. */
export const comunes = [
  "Restaurante",
  "Inmobiliaria",
  "Barbería",
  "Vivero",
  "Finca de recreo",
  "Tienda de ropa",
];

/* ---------- Buscar ---------- */

/**
 * Como suena y sin tildes: «inmoviliaria», «varbería» y «sapatería» también encuentran lo suyo. Los plurales
 * quedan en singular.
 */
const sonido = (palabra: string) =>
  palabra
    .toLowerCase()
    .normalize("NFD")
    .replace(/\u0303/g, "h") // La ñ no es una n con tilde.
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]/g, "")
    .replace(/nh/g, "ñ")
    .replace(/ch/g, "x")
    .replace(/h/g, "")
    .replace(/v/g, "b")
    .replace(/qu?/g, "k")
    .replace(/c(?=[ei])|z/g, "s")
    .replace(/c/g, "k")
    .replace(/g(?=[ei])/g, "j")
    .replace(/ll/g, "y")
    .replace(/(.)\1+/g, "$1")
    .replace(/(?<=.{3}[^aeiou])es$|(?<=.{2}[aeiou])s$/, "");

const VACIAS = new Set(
  "a al con de del el en la las lo los mi mis para por que se su un una unas unos y yo soy tengo tenemos vendo vendemos hago hacemos arreglo arreglamos hacer vender negocio empresa local venta"
    .split(" ")
    .map(sonido),
);

const palabras = (texto: string) =>
  texto
    .split(/\s+/)
    .map(sonido)
    .filter((palabra) => palabra && !VACIAS.has(palabra));

/** Palabras largas con una sola letra de más, de menos o cambiada: «resturante», «floristetia». */
function casi(una: string, otra: string) {
  const [corta, larga] = una.length < otra.length ? [una, otra] : [otra, una];
  if (corta.length < 6 || larga.length - corta.length > 1) return false;
  let i = 0;
  while (i < corta.length && corta[i] === larga[i]) i++;
  const resto = corta.length === larga.length ? i + 1 : i;
  return corta.slice(resto) === larga.slice(i + 1);
}

/** Cuánto se parece: 0 es nada. Entre menos palabras queden sin decir, más. */
function parecido(busca: string[], nombre: string) {
  const tiene = palabras(nombre);
  let suma = 0;
  for (const [i, palabra] of busca.entries()) {
    const ultima = i === busca.length - 1;
    if (tiene.includes(palabra)) suma += 3;
    // La última palabra puede estar a medio escribir.
    else if (ultima && tiene.some((otra) => otra.startsWith(palabra))) suma += 2;
    else if (tiene.some((otra) => casi(palabra, otra))) suma += 1.5;
  }
  return suma && suma + busca.length / tiene.length;
}

/** Los negocios que más se parecen a lo escrito, del más al menos parecido. Nunca la lista completa. */
export function buscar(texto: string, cuantos = 5) {
  const busca = palabras(texto);
  if (!busca.length) return [];
  return negocios
    .map((negocio) => {
      const directo = parecido(busca, negocio.nombre) * 1.1;
      const otros = negocio.alias.map((alias) => parecido(busca, alias));
      return { negocio, puntos: Math.max(directo, ...otros) };
    })
    .filter(({ puntos }) => puntos > 0)
    .sort((a, b) => b.puntos - a.puntos)
    .slice(0, cuantos)
    .map(({ negocio }) => negocio);
}
