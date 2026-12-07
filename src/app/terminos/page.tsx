import Link from "next/link";

export const metadata = {
  title: "Términos y Condiciones — Tatuando La Mente",
};

export default function TerminosPage() {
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
          Términos y Condiciones de Uso
        </h1>

        <div className="space-y-8 text-base text-[var(--ink-light-muted)]">
          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              1. Alcance y Naturaleza del Sitio
            </h2>
            <p>
              <span className="text-[var(--ink-light)]">tatuandolamente.ink</span>{" "}
              es el espacio oficial de Javier Carrillo para el registro
              anticipado (Wishlist) a su Mentoría y Manuales de Implementación,
              así como para recibir solicitudes preliminares de valoración de
              tatuaje. Al navegar o enviar cualquiera de los formularios del
              sitio, aceptas estos Términos y Condiciones y nuestra{" "}
              <Link
                href="/privacidad"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                Política de Privacidad
              </Link>
              .
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              2. Wishlist de la Mentoría y Recursos Privados
            </h2>
            <p>
              El registro en el Wishlist de la Mentoría es gratuito y tiene como
              propósito enviarte el arsenal privado de herramientas y mantenerte
              informado sobre la apertura de plazas y Manuales de Implementación.
              La inscripción en esta lista no garantiza cupo automático ni
              constituye un contrato de prestación de servicios o compraventa. Los
              recursos compartidos son para uso personal y formativo, quedando
              prohibida su redistribución o comercialización.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              3. Solicitudes de Valoración de Tatuaje y Cancelaciones
            </h2>
            <p>
              Enviar una solicitud de valoración representa una propuesta inicial
              de idea y fecha tentativa (dentro de la ventana disponible de hasta
              7 días), sujeta a revisión artística, viabilidad técnica,
              disponibilidad de agenda y confirmación directa por parte de Javier
              Carrillo vía telefónica o WhatsApp. El envío del formulario no
              garantiza la reserva de una cita. Una vez confirmada una cita,
              aplican íntegramente nuestras{" "}
              <Link
                href="/cancelacion"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                Políticas de Cancelación de Citas
              </Link>
              .
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              4. Uso Aceptable y Lienzo Interactivo
            </h2>
            <p>
              Te comprometes a utilizar el sitio de forma lícita y con datos
              veraces. Queda prohibido el envío automatizado o masivo de
              formularios, el uso de herramientas de extracción de datos, los
              intentos de eludir controles de seguridad o acceder a áreas
              privadas de administración. Los trazos que realices en el mandala
              interactivo son efímeros dentro de tu navegador y no se almacenan
              ni se publican en el servidor.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              5. Propiedad Intelectual
            </h2>
            <p>
              Los videos, textos, logotipos, recursos de la Mentoría, Manuales de
              Implementación, diseños y la identidad visual de Tatuando La Mente
              pertenecen a Javier Carrillo. Queda prohibida su reproducción,
              modificación o uso comercial sin autorización previa y por escrito.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              6. Mayoría de Edad y Limitación de Responsabilidad
            </h2>
            <p>
              Los servicios de tatuaje y la participación en la Mentoría están
              dirigidos exclusivamente a personas mayores de 18 años. El sitio se
              ofrece según disponibilidad técnica y no garantizamos operación
              ininterrumpida frente a fallos de red o servicios externos de
              terceros (como YouTube, WhatsApp o proveedores de correo).
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              7. Contacto y Modificaciones
            </h2>
            <p>
              Podemos actualizar estos Términos y Condiciones cuando la plataforma
              evolucione hacia nuevas fases o requisitos operativos. Si tienes
              dudas sobre estos términos o deseas solicitar la eliminación de tu
              información, escribe a{" "}
              <a
                href="mailto:javiercarrillo90.2026@gmail.com"
                className="border-b border-[var(--accent-gold)] text-[var(--ink-light)]"
              >
                javiercarrillo90.2026@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
