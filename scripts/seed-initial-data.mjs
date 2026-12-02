import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

function loadEnvLocal() {
  const envPath = resolve(process.cwd(), ".env.local");
  if (!existsSync(envPath)) return;

  const content = readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIdx = line.indexOf("=");
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const projectId =
  process.env.FIREBASE_PROJECT_ID ||
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
  "tatuandolamente-cfe06";
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL || "";
const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

if (!clientEmail || !privateKey) {
  console.error(
    "Faltan FIREBASE_CLIENT_EMAIL o FIREBASE_PRIVATE_KEY en .env.local."
  );
  process.exit(1);
}

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          projectId,
          clientEmail,
          privateKey,
        }),
      });

const auth = getAuth(app);
const db = getFirestore(app);

const INITIAL_ADMINS = [
  {
    displayName: "Javier Carrillo",
    email: "javiercarrillo90.2026@gmail.com",
  },
  {
    displayName: "Flor",
    email: "Floooorecer.fmp@gmail.com",
  },
  {
    displayName: "Airen",
    email: "kristhinaperezh@gmail.com",
  },
];

async function seedAdmins() {
  for (const admin of INITIAL_ADMINS) {
    let userRecord;
    try {
      userRecord = await auth.getUserByEmail(admin.email);
    } catch {
      userRecord = await auth.createUser({
        email: admin.email,
        displayName: admin.displayName,
        emailVerified: true,
      });
      console.log(`Usuario Auth creado: ${admin.displayName} (${userRecord.uid})`);
    }

    const userRef = db.collection("users").doc(userRecord.uid);
    const snap = await userRef.get();
    if (!snap.exists) {
      await userRef.set({
        uid: userRecord.uid,
        displayName: admin.displayName,
        email: admin.email,
        role: "admin",
        active: true,
        createdAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
      console.log(`Admin vinculado en Firestore: ${admin.displayName} (${userRecord.uid})`);
    } else {
      await userRef.update({
        role: "admin",
        active: true,
        updatedAt: FieldValue.serverTimestamp(),
      });
      console.log(`Admin verificado en Firestore: ${admin.displayName} (${userRecord.uid})`);
    }
  }
}

async function seedSiteConfig() {
  const ref = db.collection("site_config").doc("landing");
  const snap = await ref.get();

  if (snap.exists) {
    console.log("site_config/landing ya existe; se conservan los valores actuales.");
    return;
  }

  const now = FieldValue.serverTimestamp();
  await ref.set({
    logoVideoUrl: "",
    videoPilarUrl: "",
    videoPilarId: "",
    videoPilarTitle: "Qué encontrarás dentro de la Mentoría",
    youtubeChannelUrl: "https://www.youtube.com",
    videoMatrizUrl: "",
    videoMatrizTitle: "Video Matriz — Tatuando La Mente",
    thankYouHeadline: "Gracias por registrarte",
    thankYouMessage:
      "Gracias por registrarte, en unos minutos recibirás un correo electrónico con mi arsenal privado de herramientas y recursos.",
    socialLinks: {
      instagram: "https://www.instagram.com",
      youtube: "https://www.youtube.com",
      tiktok: "https://www.tiktok.com",
    },
    wishlistEmailTemplate: {
      subject: "Bienvenido al Wishlist de Tatuando La Mente",
      greeting: "Hola,",
      bodyParagraphs: [
        "Gracias por registrarte a la Mentoría de Tatuando La Mente.",
        "Aquí tienes acceso a mi arsenal privado de herramientas y recursos.",
      ],
      ctaLabel: "Ver Video Matriz",
      ctaUrl: "https://tatuandolamente.ink",
      updatedAt: now,
      updatedByUid: "seed-script",
    },
    cancellationPolicyMarkdown: [
      "Las citas de valoración y tatuaje confirmadas requieren aviso con al menos 48 horas de anticipación para reprogramar sin perder prioridad en agenda.",
      "La disponibilidad en línea está limitada a una ventana máxima de 7 días hacia adelante para mantener atención directa y personalizada.",
      "En caso de inasistencia sin previo aviso, será necesario iniciar una nueva solicitud de valoración.",
    ].join("\n\n"),
    privacyUpdatedAt: now,
    termsUpdatedAt: now,
    updatedAt: now,
  });

  console.log("site_config/landing creado con campos iniciales.");
}

async function main() {
  await seedAdmins();
  await seedSiteConfig();
  console.log("Semilla inicial completada en", projectId);
}

main().catch((err) => {
  console.error("Error al ejecutar semilla:", err);
  process.exit(1);
});
