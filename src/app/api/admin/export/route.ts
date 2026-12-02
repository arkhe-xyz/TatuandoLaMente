import { NextResponse } from "next/server";
import { listValoracionEntries } from "@/lib/db/valoracionRepo";
import { listWishlistEntries } from "@/lib/db/wishlistRepo";
import { verifyAdminRequest } from "@/lib/firebase/authServer";
import { buildCsvWithBom } from "@/lib/security/csv";

export async function GET(request: Request) {
  const auth = await verifyAdminRequest(request);
  if (!auth.ok) {
    return NextResponse.json(
      { ok: false, error: auth.error },
      { status: auth.status }
    );
  }

  const { searchParams } = new URL(request.url);
  const exportType =
    searchParams.get("type") === "valoraciones" ? "valoraciones" : "wishlist";
  const today = new Date().toISOString().slice(0, 10);

  let csvContent = "";

  if (exportType === "wishlist") {
    const entries = await listWishlistEntries(2000);
    csvContent = buildCsvWithBom(
      [
        "ID",
        "Correo",
        "Origen",
        "Video Pilar al Registro",
        "Estado Correo",
        "Fecha Registro",
      ],
      entries.map((entry) => [
        entry.id,
        entry.email,
        entry.source,
        entry.videoPilarIdAtSignup,
        entry.welcomeEmailStatus,
        entry.createdAt,
      ])
    );
  } else {
    const entries = await listValoracionEntries(2000);
    csvContent = buildCsvWithBom(
      [
        "ID",
        "Nombre",
        "Teléfono",
        "Fecha Tentativa",
        "Lugar del Cuerpo",
        "Descripción de la Idea",
        "Origen",
        "Estatus",
        "Notas",
        "Fecha Solicitud",
      ],
      entries.map((entry) => [
        entry.id,
        entry.nombre,
        entry.telefono,
        entry.fechaTentativa,
        entry.lugarCuerpo,
        entry.descripcionIdea,
        entry.source,
        entry.status,
        entry.adminNotes ?? "",
        entry.createdAt,
      ])
    );
  }

  return new Response(csvContent, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="tatuando-la-mente-${exportType}-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
