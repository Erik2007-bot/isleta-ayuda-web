import { normalizar } from "./filtros";

const ilustraciones = [
  ["alimentacion", "Cuenco de comida caliente", /\b(alimentacion|alimentos?|comedor|comida)\b/],
  ["formacion", "Libro abierto", /\b(formacion|educacion|cursos?|talleres?|estudios)\b/],
  ["salud", "Corazón con una línea de pulso", /\b(salud|sanidad|medic[ao]|psicologia)\b/],
  ["vivienda", "Casa con tejado y puerta", /\b(vivienda|alojamiento|albergue|alquiler)\b/],
  ["empleo", "Maletín de trabajo", /\b(empleo|trabajo|laboral)\b/],
  ["apoyo", "Manos que sostienen un corazón", /\b(apoyo|asesoramiento|social|cuidados)\b/],
];

const ruta = `${import.meta.env.BASE_URL}images/recursos/`;
export const imagenGeneral = { src: `${ruta}general.webp`, alt: "Marcador de ubicación de un recurso" };

export function imagenDelRecurso(recurso) {
  const categorias = Array.isArray(recurso.categorias) ? recurso.categorias : [];
  const datos = categorias.flatMap((categoria) => [categoria?.slug, categoria?.nombre, categoria]);
  datos.push(recurso.nombre, recurso.descripcion);

  for (const dato of datos) {
    const texto = normalizar(dato);
    const imagen = ilustraciones.find(([, , patron]) => patron.test(texto));
    if (imagen) {
      const [archivo, alt] = imagen;
      return { src: `${ruta}${archivo}.webp`, alt };
    }
  }
  return imagenGeneral;
}
