import { useEffect, useRef, useState } from "react";
import { FileSpreadsheet, Mail, Send } from "lucide-react";
import { useAuth } from "../../auth/AuthContext";

function descargarCsv(csv) {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(csv);
  enlace.download = "informe-recursos.csv";
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

export default function AccionesInforme({ id }) {
  const { enviarInforme, exportarCsv } = useAuth();
  const [abierto, setAbierto] = useState(false);
  const [pendiente, setPendiente] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const actual = useRef(null);

  useEffect(() => () => actual.current?.abort(), []);

  function mostrarFormulario(valor) {
    setMensaje("");
    setError("");
    setAbierto(valor);
  }

  async function ejecutar(email) {
    if (actual.current) return;
    const controller = new AbortController();
    actual.current = controller;
    setPendiente(email ? "correo" : "csv");
    setMensaje("");
    setError("");
    try {
      if (email) {
        const resultado = await enviarInforme(id, email, controller.signal);
        if (controller.signal.aborted) return;
        setAbierto(false);
        setMensaje(resultado.pruebas
          ? "SMTP de pruebas: mensaje aceptado en local. No se ha enviado al exterior."
          : "El servidor de correo ha aceptado el mensaje con el PDF adjunto.");
      } else {
        const csv = await exportarCsv(id, controller.signal);
        if (!controller.signal.aborted) descargarCsv(csv);
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message);
    } finally {
      actual.current = null;
      if (!controller.signal.aborted) setPendiente("");
    }
  }

  function confirmar(event) {
    event.preventDefault();
    ejecutar(event.currentTarget.elements.email.value.trim());
  }

  return (
    <div className="informes__extras">
      <div className="informes__acciones">
        <button type="button" disabled={!!pendiente} onClick={() => ejecutar(null)}>
          <FileSpreadsheet />{pendiente === "csv" ? "Exportando…" : "Exportar CSV"}
        </button>
        <button type="button" aria-expanded={abierto} disabled={!!pendiente}
          onClick={() => mostrarFormulario(!abierto)}><Mail />Enviar por correo</button>
      </div>
      {abierto && (
        <form onSubmit={confirmar} aria-busy={!!pendiente}>
          <label>Correo del destinatario
            <input name="email" type="email" required maxLength={254} pattern=".+@.+[.].+"
              placeholder="nombre@ejemplo.com" disabled={!!pendiente} />
          </label>
          <div className="informes__acciones">
            <button type="button" disabled={!!pendiente} onClick={() => mostrarFormulario(false)}>Cancelar</button>
            <button className="informes__principal" disabled={!!pendiente}>
              <Send />{pendiente === "correo" ? "Enviando…" : "Confirmar envío"}
            </button>
          </div>
        </form>
      )}
      {mensaje && <p role="status">{mensaje}</p>}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}
