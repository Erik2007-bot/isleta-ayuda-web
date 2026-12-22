import { useEffect, useRef, useState } from "react";
import { Download, ExternalLink, FileChartColumn, RotateCcw, Search } from "lucide-react";
import { useAuth } from "../auth/AuthContext";
import { getRecursos } from "../services/recursos";
import { opcionesInforme } from "../services/informes";
import AccionesInforme from "../components/ui/AccionesInforme";
import "../styles/Informes.css";

const inicial = { idCategoria: null, idOrganizacion: null, busqueda: "" };

export default function Informes() {
  const { puedeInformar } = useAuth();
  return puedeInformar ? <InformeRecursos /> : <main role="alert">No tienes permiso para consultar informes.</main>;
}

function InformeRecursos() {
  const { generarInforme } = useAuth();
  const [filtros, setFiltros] = useState(inicial);
  const [opciones, setOpciones] = useState(null);
  const [intento, setIntento] = useState(0);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);
  const [url, setUrl] = useState("");
  const [id, setId] = useState(null);
  const [visible, setVisible] = useState(false);
  const visorDisponible = navigator.pdfViewerEnabled !== false;
  const peticion = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    getRecursos(controller.signal).then(recursos => {
      if (!controller.signal.aborted) setOpciones(opcionesInforme(recursos));
    }).catch(err => {
      if (!controller.signal.aborted) setError(err.message);
    });
    return () => controller.abort();
  }, [intento]);

  useEffect(() => () => peticion.current?.abort(), []);
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url);
  }, [url]);

  function cambiar(valores) {
    peticion.current?.abort();
    setCargando(false);
    setError("");
    setUrl("");
    setId(null);
    setVisible(false);
    setFiltros(valores);
  }

  async function generar(event) {
    event.preventDefault();
    cambiar(filtros);
    if (!navigator.onLine) return setError("Sin conexión. Conéctate para generar el informe.");
    const controller = new AbortController();
    peticion.current = controller;
    setCargando(true);
    try {
      const resultado = await generarInforme({ ...filtros, busqueda: filtros.busqueda.trim() }, controller.signal);
      if (!controller.signal.aborted) {
        setUrl(URL.createObjectURL(resultado.pdf));
        setId(resultado.id);
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message || "No se pudo abrir el documento.");
    } finally {
      if (!controller.signal.aborted) setCargando(false);
    }
  }

  function selector(label, campo, items) {
    return (
      <label>{label}
        <select value={filtros[campo] ?? ""} onChange={event =>
          cambiar({ ...filtros, [campo]: Number(event.target.value) || null })}>
          <option value="">Todas</option>
          {items?.map(item => <option key={item.id} value={item.id}>{item.nombre}</option>)}
        </select>
      </label>
    );
  }

  return (
    <main className="informes" aria-labelledby="informes-titulo">
      <h1 id="informes-titulo">Informes</h1>
      <p>Consulta los recursos activos y su distribución por categoría.</p>
      <form onSubmit={generar}>
        <fieldset disabled={!opciones}>
          <legend>Filtros del informe</legend>
          <div className="informes__campos">
            {selector("Categoría", "idCategoria", opciones?.categorias)}
            {selector("Organización", "idOrganizacion", opciones?.organizaciones)}
            <label>Buscar recursos
              <span className="informes__buscar">
                <Search size={18} aria-hidden="true" />
                <input type="search" placeholder="Nombre o descripción" maxLength={150}
                  value={filtros.busqueda} onChange={e => cambiar({ ...filtros, busqueda: e.target.value })} />
              </span>
            </label>
          </div>
          <div className="informes__acciones">
            <button type="button" onClick={() => cambiar(inicial)}><RotateCcw />Limpiar filtros</button>
            <button className="informes__principal" disabled={cargando}>
              <FileChartColumn />{cargando ? "Generando…" : "Generar informe"}
            </button>
          </div>
        </fieldset>
        {error && <p role="alert">{error}</p>}
        {!opciones && error && <button type="button" onClick={() => {
          setError("");
          setIntento(intento + 1);
        }}>Reintentar</button>}
      </form>
      <section aria-labelledby="vista-titulo" aria-busy={cargando}>
        <div className="informes__cabecera">
          <h2 id="vista-titulo">Vista previa</h2>
          {url && <div className="informes__acciones">
            <a href={url} target="_blank" rel="noopener noreferrer"
              onClick={() => setVisible(true)}><ExternalLink />Abrir PDF</a>
            {visible && <a className="informes__principal" href={url} download="informe-recursos.pdf"
              onClick={e => {
                if (!("download" in e.currentTarget)) {
                  e.preventDefault();
                  setError("Abre el PDF y guárdalo desde el visor del navegador.");
                }
              }}><Download />Descargar PDF</a>}
          </div>}
        </div>
        {visible && id && <AccionesInforme key={id} id={id} />}
        {visible && !id && <p role="alert">Solo está disponible el PDF. Genera otro informe para exportar o enviar.</p>}
        {url && !visorDisponible && <p>Usa «Abrir PDF» para ver el informe en el visor de tu dispositivo.</p>}
        {url && visorDisponible && (
          <iframe title="Informe de recursos en PDF" src={url + "#toolbar=0&view=FitH"}
            onLoad={() => setVisible(true)} onError={() => setError("Usa «Abrir PDF» para verlo en otra pestaña.")} />
        )}
        {!url && (
          <div className="informes__vacio" role="status">
            <FileChartColumn size={38} aria-hidden="true" />
            {cargando ? "Preparando el PDF…" : !opciones && !error ? "Cargando filtros…" :
              "Pulsa «Generar informe» para ver aquí el PDF."}
          </div>
        )}
      </section>
    </main>
  );
}
