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
          MARCO LEGAL
        </p>
        <h1 className="section-heading mb-10 text-[var(--ink-light)]">
          Política de Privacidad
        </h1>

        <div className="space-y-8 text-base text-[var(--ink-light-muted)]">
          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              1. Separación de Datos (Mentoría y Valoraciones de Tatuaje)
            </h2>
            <p>
              En Tatuando La Mente respetamos la finalidad de cada registro. Quienes se unen al Wishlist de la Mentoría proporcionan únicamente su correo electrónico para recibir herramientas, recursos e invitaciones educativas. Quienes solicitan una valoración de tatuaje proporcionan únicamente nombre, teléfono, fecha tentativa, lugar del cuerpo y descripción de su idea, sin recabar correo electrónico.
            </p>
          </section>

          <section className="border-b border-[var(--hairline-light)] pb-8">
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              2. Uso de la Información y Medición Anónima
            </h2>
            <p>
              Registramos métricas agregadas de navegación (origen del tráfico y tiempo de atención por sección) con el único fin de mejorar la experiencia de la plataforma y la relevancia de nuestros contenidos. No vendemos ni compartimos tus datos con terceros con fines publicitarios.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--ink-light)]">
              3. Derechos de Acceso y Eliminación
            </h2>
            <p>
              Puedes solicitar la actualización o eliminación definitiva de tu correo electrónico del Wishlist o de tu solicitud de valoración en cualquier momento escribiendo directamente a través de los canales oficiales de Javier Carrillo.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
