const API_URL = (import.meta.env?.VITE_API_URL || "/api").replace(/\/+$/, "");

export function opcionesInforme(recursos) {
  function ordenar(items) {
    const unicos = new Map(items.filter(item => Number.isInteger(item?.id) && item.id > 0 && item.nombre)
      .map(item => [item.id, item]));
    return [...unicos.values()].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  }
  return {
    categorias: ordenar(recursos.flatMap(r => r.categorias ?? [])),
    organizaciones: ordenar(recursos.map(r => r.organizacion)),
  };
}

export async function solicitarInforme(token, filtros, signal) {
  let response;
  try {
    response = await fetch(`${API_URL}/informes/recursos`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/pdf" },
      credentials: "omit",
      cache: "no-store",
      body: JSON.stringify(filtros),
      signal: AbortSignal.any([signal, AbortSignal.timeout(75000)]),
    });
  } catch (error) {
    if (signal.aborted) throw signal.reason;
    if (error.name === "TimeoutError") throw new Error("El informe ha tardado demasiado. Vuelve a intentarlo.", { cause: error });
    throw new Error("No se pudo conectar con el servidor. Comprueba tu conexión.", { cause: error });
  }
  if (!response.ok) {
    const mensajes = {
      400: "Revisa los filtros seleccionados.",
      401: "La sesión ha caducado.",
      403: "No tienes permiso para generar informes.",
      502: "El servidor no pudo preparar el PDF.",
      503: "El servicio de informes no está disponible. Inténtalo más tarde.",
    };
    const error = new Error(mensajes[response.status] || "No se pudo generar el informe. Inténtalo de nuevo.");
    error.status = response.status;
    throw error;
  }
  let pdf;
  try {
    pdf = await response.blob();
  } catch (error) {
    if (signal.aborted) throw signal.reason;
    throw new Error("Se interrumpió la descarga del PDF. Vuelve a generarlo.", { cause: error });
  }
  if (pdf.type.split(";")[0] !== "application/pdf" || await pdf.slice(0, 5).text() !== "%PDF-") {
    throw new Error("El servidor no ha devuelto un PDF válido.");
  }
  return pdf;
}
