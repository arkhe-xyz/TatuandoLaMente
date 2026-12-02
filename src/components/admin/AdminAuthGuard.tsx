"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { adminFetch } from "@/lib/firebase/adminClientApi";
import {
  getFirebaseClientAuth,
  isFirebaseClientConfigured,
} from "@/lib/firebase/client";

export interface AuthenticatedAdminUser {
  uid: string;
  displayName: string;
  email: string;
  role: "admin";
}

interface AdminAuthGuardProps {
  children: (props: {
    adminUser: AuthenticatedAdminUser;
    onSignOut: () => Promise<void>;
    onEmailUpdated: (nextEmail: string) => void;
  }) => ReactNode;
}

export function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter();
  const [status, setStatus] = useState<
    "checking" | "unconfigured" | "unauthorized" | "ready"
  >("checking");
  const [adminUser, setAdminUser] = useState<AuthenticatedAdminUser | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!isFirebaseClientConfigured()) {
      setStatus("unconfigured");
      return;
    }

    const auth = getFirebaseClientAuth();
    if (!auth) {
      setStatus("unconfigured");
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        router.replace("/admin/login");
        return;
      }

      try {
        const res = await adminFetch<{ user: AuthenticatedAdminUser }>(
          "/api/admin/me"
        );
        setAdminUser(res.user);
        setStatus("ready");
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Esta cuenta no tiene acceso administrativo."
        );
        setStatus("unauthorized");
      }
    });

    return () => unsubscribe();
  }, [router]);

  const handleSignOut = async () => {
    const auth = getFirebaseClientAuth();
    if (auth) {
      await signOut(auth);
    }
    router.replace("/admin/login");
  };

  if (status === "checking") {
    return (
      <main className="editorial-section surface-dark min-h-dvh">
        <div className="editorial-container py-16">
          <p className="text-xs tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            VERIFICANDO ACCESO
          </p>
          <p className="mt-4 text-base text-[var(--ink-light-muted)]">
            Validando sesión privada en Tatuando La Mente...
          </p>
        </div>
      </main>
    );
  }

  if (status === "unconfigured") {
    return (
      <main className="editorial-section surface-dark min-h-dvh">
        <div className="editorial-container max-w-[44rem] py-16">
          <p className="mb-3 text-xs tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            CONFIGURACIÓN PENDIENTE
          </p>
          <h1 className="section-heading mb-6 text-[var(--ink-light)]">
            Faltan variables de Firebase en el entorno
          </h1>
          <p className="mb-8 text-base text-[var(--ink-light-muted)]">
            Agrega las llaves de Firebase Client SDK y Admin SDK en .env.local para habilitar el acceso privado.
          </p>
          <Link href="/" className="cta-underline">
            Volver a tatuandolamente.ink
          </Link>
        </div>
      </main>
    );
  }

  if (status === "unauthorized" || !adminUser) {
    return (
      <main className="editorial-section surface-dark min-h-dvh">
        <div className="editorial-container max-w-[44rem] py-16">
          <p className="mb-3 text-xs tracking-[0.2em] text-[var(--accent-gold)] uppercase">
            ACCESO RESTRINGIDO
          </p>
          <h1 className="section-heading mb-6 text-[var(--ink-light)]">
            Cuenta sin permisos administrativos
          </h1>
          <p className="mb-8 text-base text-[var(--ink-light-muted)]">
            {errorMessage ||
              "Solo las cuentas autorizadas por UID pueden operar el portal privado."}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <button type="button" onClick={handleSignOut} className="cta-gold">
              Cambiar de cuenta
            </button>
            <Link href="/" className="cta-underline">
              Volver al inicio
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <>
      {children({
        adminUser,
        onSignOut: handleSignOut,
        onEmailUpdated: (nextEmail) =>
          setAdminUser((prev) =>
            prev ? { ...prev, email: nextEmail } : prev
          ),
      })}
    </>
  );
}
