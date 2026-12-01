import "./Ayuda.css";

export default function Ayuda() {
  const ayudaUrl = `${import.meta.env.BASE_URL}ayuda-helpndoc/index.html`;

  return (
    <main>
      <h1>Centro de ayuda</h1>
      <p><a href={ayudaUrl}>Abrir la documentación en página completa</a></p>
      <iframe className="ayuda-documentacion" src={ayudaUrl} title="Documentación de Isleta Ayuda" />
    </main>
  );
}
