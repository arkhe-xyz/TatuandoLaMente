import { getFirebaseClientAuth } from "@/lib/firebase/client";

async function getAdminBearerToken(): Promise<string> {
  const auth = getFirebaseClientAuth();
  const user = auth?.currentUser;
  if (!user) {
    throw new Error("Tu sesión ha expirado. Inicia sesión nuevamente.");
  }
  return user.getIdToken();
}

export async function adminFetch<T>(
  url: string,
  init: RequestInit = {}
): Promise<T> {
  const token = await getAdminBearerToken();
  const headers = new Headers(init.headers);
  headers.set("Authorization", `Bearer ${token}`);
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, { ...init, headers });
  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
  } & T;

  if (!response.ok || data.ok === false) {
    throw new Error(
      data.error ?? "No se pudo completar la operación solicitada."
    );
  }

  return data;
}

export async function adminDownloadCsv(
  type: "wishlist" | "valoraciones"
): Promise<void> {
  const token = await getAdminBearerToken();
  const response = await fetch(`/api/admin/export?type=${type}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new Error("No se pudo exportar el archivo CSV.");
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const today = new Date().toISOString().slice(0, 10);
  link.href = objectUrl;
  link.download = `tatuando-la-mente-${type}-${today}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}
