"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const configured = isFirebaseClientConfigured();

  useEffect(() => {
    const auth = getFirebaseClientAuth();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        router.replace("/admin");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const handleGoogleSignIn = async () => {
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setErrorMessage("Firebase Authentication no está configurado en .env.local.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      router.replace("/admin");
    } catch {
      setErrorMessage(
        "No se pudo completar el inicio de sesión con Google. Verifica que tu cuenta esté autorizada."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const auth = getFirebaseClientAuth();
    if (!auth) {
      setErrorMessage("Firebase Authentication no está configurado en .env.local.");
      return;
    }

    setSubmitting(true);
    setErrorMessage("");
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      router.replace("/admin");
    } catch {
      setErrorMessage("Correo o contraseña incorrectos.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main
      id="contenido-principal"
      className="editorial-section surface-dark min-h-dvh"
    >
      <div className="editorial-container max-w-[34rem]">
        <div className="mb-12 flex items-center justify-between border-b border-[var(--hairline-gold)] pb-5">
          <span className="text-xs font-medium tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            PORTAL PRIVADO
          </span>
          <Link href="/" className="cta-underline text-xs">
            Volver al sitio
          </Link>
        </div>

        <h1 className="section-heading mb-4 text-[var(--ink-light)]">
          Tatuando La Mente
        </h1>
        <p className="mb-10 text-sm text-[var(--ink-light-muted)]">
          Acceso exclusivo para Javier Carrillo, Flor y Arkhé.
        </p>

        {!configured ? (
          <p className="border-y border-[var(--hairline-gold)] py-5 text-sm text-[var(--accent-gold)]">
            Completa las llaves del Web SDK de Firebase en .env.local para habilitar el inicio de sesión.
          </p>
        ) : (
          <div className="space-y-10">
            <div>
              <button
                type="button"
                disabled={submitting}
                onClick={handleGoogleSignIn}
                className="cta-gold w-full sm:w-auto"
              >
                {submitting ? "Conectando..." : "Iniciar sesión con Google"}
              </button>
            </div>

            <form
              onSubmit={handleEmailSignIn}
              className="border-t border-[var(--hairline-light)] pt-8"
            >
              <p className="mb-6 text-xs tracking-[0.16em] text-[var(--ink-light-muted)] uppercase">
                O ingresa con correo y contraseña
              </p>

              <div className="field-group">
                <label htmlFor={emailId} className="field-label">
                  Correo electrónico
                </label>
                <input
                  id={emailId}
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field-input"
                />
              </div>

              <div className="field-group">
                <label htmlFor={passwordId} className="field-label">
                  Contraseña
                </label>
                <input
                  id={passwordId}
                  type="password"
                  required
                  minLength={6}
                  maxLength={128}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field-input"
                />
              </div>

              {errorMessage ? (
                <p role="status" aria-live="polite" className="field-error mb-4">
                  {errorMessage}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={submitting}
                className="cta-underline"
              >
                {submitting ? "Ingresando..." : "Entrar con correo"}
              </button>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
