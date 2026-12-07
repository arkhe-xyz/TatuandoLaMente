import Link from "next/link";

export const metadata = {
  title: "Política de Privacidad — Tatuando La Mente",
};

export default function PrivacidadPage() {
  return (
    <main id="contenido-principal" className="editorial-section surface-dark min-h-dvh">
      <div className="editorial-container max-w-[48rem]">
        <div className="mb-12 border-b border-[var(--hairline-gold)] pb-6">
          <Link href="/" className="cta-underline text-xs">
            Volver a tatuandolamente.ink
          </Link>
        </div>

        <p className="mb-4 text-xs tracking-[0.2em] text-[var(--accent-gold)]">
          MARCO LEGAL · ÚLTIMA ACTUALIZACIÓN: DICIEMBRE 2026
        </p>
        <h1 className="section-heading mb-10 text-[var(--ink-light)]">
          Política de Privacidad
        </h1>

        <div className="space-y-8 text-base text-[var(--ink-light-muted)]">
          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              1. Responsable del Tratamiento y Contacto
            </h2>
            <p>
              El responsable del tratamiento de los datos recabados a través de{" "}
              <span className="text-[var(--ink-light)]">tatuandolamente.ink</span>{" "}
              es Javier Carrillo (proyecto{" "}
              <span className="text-[var(--ink-light)]">Tatuando La Mente</span>).
              Para cualquier consulta, solicitud de acceso, rectificación o
              eliminación de tu información, puedes escribir directamente a{" "}
              <a
                href="mailto:javiercarrillo90.2026@gmail.com"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                javiercarrillo90.2026@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              2. Separación Estricta de Datos por Embudo
            </h2>
            <p className="mb-4">
              En Tatuando La Mente mantenemos separados los datos según la
              finalidad de cada formulario:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  Wishlist de la Mentoría:
                </span>{" "}
                únicamente solicita tu correo electrónico, junto con datos
                técnicos de atribución de origen (como canal de referencia o
                parámetros de campaña) para saber desde qué plataforma llegaste.
              </li>
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  Valoración de Tatuaje:
                </span>{" "}
                solicita únicamente nombre, teléfono, fecha tentativa, lugar del
                cuerpo y descripción de tu idea. No recabamos ni almacenamos
                correo electrónico en este flujo, y esta información no se mezcla
                con la lista de la Mentoría.
              </li>
            </ul>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              3. Finalidades del Tratamiento
            </h2>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                Enviar el correo de bienvenida con el arsenal privado de
                herramientas y recursos, así como comunicaciones educativas y
                avisos relacionados con la Mentoría y sus Manuales de
                Implementación.
              </li>
              <li>
                Evaluar la viabilidad artística y técnica de tu idea de tatuaje y
                contactarte vía telefónica o WhatsApp para dar seguimiento a tu
                valoración.
              </li>
              <li>
                Proteger la plataforma contra abuso o envíos automatizados
                mediante límites temporales de peticiones.
              </li>
            </ul>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              4. Medición Nativa y Almacenamiento en el Navegador
            </h2>
            <p>
              No utilizamos cookies publicitarias ni píxeles de rastreo de
              terceros. Para entender qué secciones resultan más útiles, usamos
              almacenamiento temporal de sesión del navegador (
              <code className="text-sm text-[var(--ink-light)]">sessionStorage</code>
              ) que genera un identificador anónimo de visita y registra de forma
              agregada el origen del tráfico, tipo de dispositivo, tiempo de
              atención por sección, interacción con el mandala y clics en
              videos. Esta información se descarta al cerrar la sesión del
              navegador y no permite identificarte personalmente.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              5. Proveedores de Infraestructura y Servicios Externos
            </h2>
            <p className="mb-4">
              No vendemos ni cedemos tus datos a terceros con fines comerciales.
              Para operar la plataforma utilizamos infraestructura técnica de:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  Firebase / Google Cloud:
                </span>{" "}
                almacenamiento seguro de registros y control de acceso al portal
                administrativo.
              </li>
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  Resend:
                </span>{" "}
                envío de correos electrónicos transaccionales y comunicaciones de
                la Mentoría.
              </li>
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  Vercel:
                </span>{" "}
                alojamiento y entrega del sitio web.
              </li>
              <li>
                <span className="font-medium text-[var(--ink-light)]">
                  YouTube (modo de privacidad mejorada) y WhatsApp:
                </span>{" "}
                reproducción del video pilar y canales externos de contacto o
                contenido, sujetos a sus propias políticas al interactuar con
                ellos.
              </li>
            </ul>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              6. Conservación, Derechos y Baja de Comunicaciones
            </h2>
            <p>
              Conservamos tus datos únicamente durante el tiempo necesario para
              cumplir con las finalidades descritas o mientras decidas permanecer
              en la lista de la Mentoría. Puedes solicitar en cualquier momento
              el acceso, actualización o eliminación definitiva de tu correo
              electrónico o de tu solicitud de valoración escribiendo a{" "}
              <a
                href="mailto:javiercarrillo90.2026@gmail.com"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                javiercarrillo90.2026@gmail.com
              </a>
              . Si en el futuro decides incorporarte como participante de la
              Mentoría, tu registro previo del Wishlist podrá vincularse a tu
              perfil dentro de la plataforma.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              7. Edad Mínima y Cambios en esta Política
            </h2>
            <p>
              Esta plataforma está dirigida a personas mayores de 18 años.
              Podemos actualizar esta Política de Privacidad para reflejar
              mejoras técnicas o nuevas fases de Tatuando La Mente; cualquier
              cambio se publicará en esta misma página indicando la fecha de
              actualización.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
