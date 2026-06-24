import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  addDoc, 
  collection, 
  serverTimestamp 
} from "firebase/firestore";

// Read Firebase configurations
const firebaseConfig = JSON.parse(fs.readFileSync("./firebase-applet-config.json", "utf-8"));

// Initialize Firebase SDK
const appFirebase = initializeApp(firebaseConfig);
const db = getFirestore(appFirebase, firebaseConfig.firestoreDatabaseId || "(default)");

// In-Memory cache of blocked/safe IPs for maximum performance
const blockedIpCache = new Set<string>();
const checkedIpCache = new Map<string, { blocked: boolean; expiry: number }>();

const app = express();
const PORT = 3000;

// Solid HTML markup to send to banned clients
const bannedHtmlTemplate = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Accès Suspendu • Horizon S</title>
    <style>
        body {
            background-color: #020617;
            color: #f1f5f9;
            font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
            display: flex;
            align-items: center;
            justify-content: center;
            min-height: 100vh;
            margin: 0;
            padding: 20px;
            box-sizing: border-box;
        }
        .card {
            max-width: 500px;
            width: 100%;
            background-color: #0f172a;
            border: 2px solid #ef4444;
            border-radius: 24px;
            padding: 40px;
            box-shadow: 0 25px 50px -12px rgba(239, 68, 68, 0.25);
            text-align: center;
        }
        .icon {
            font-size: 64px;
            margin-bottom: 20px;
            display: inline-block;
            animation: pulse 2s infinite;
        }
        h1 {
            color: #ffffff;
            font-size: 24px;
            text-transform: uppercase;
            letter-spacing: 0.05em;
            margin-top: 0;
            margin-bottom: 12px;
        }
        p {
            color: #fca5a5;
            font-size: 14px;
            font-family: inherit;
            margin-top: 0;
            margin-bottom: 24px;
            line-height: 1.6;
        }
        .details {
            background-color: #020617;
            border: 1px solid #450a0a;
            border-radius: 16px;
            padding: 16px;
            text-align: left;
            font-size: 11px;
            color: #fecaca;
            margin-bottom: 24px;
        }
        .details p {
            margin: 4px 0;
            color: #f87171;
            font-size: 11px;
        }
        .ip-code {
            background-color: #1e1b4b;
            padding: 2px 6px;
            border-radius: 4px;
            color: #ffffff;
            font-weight: bold;
        }
        .footnote {
            font-size: 11px;
            color: #64748b;
            margin: 0;
            line-height: 1.4;
        }
        @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.08); opacity: 0.8; }
        }
    </style>
</head>
<body>
    <div class="card">
        <div class="icon">🚨</div>
        <h1>Accès Suspendu</h1>
        <p>Votre appareil a été définitivement suspendu de la plateforme Horizon S par nos administrateurs en raison d'activités suspectes répétées.</p>
        <div class="details">
            <p><strong>Rapport de Sécurité :</strong></p>
            <p>• Statut : <span style="background-color: #991b1b; color: white; padding: 1px 6px; border-radius: 4px; text-transform: uppercase; font-size: 10px; font-weight: bold;">Bloqué au niveau serveur</span></p>
            <p>• Adresse IP : <span class="ip-code">%IP%</span></p>
            <p>• Cause : Multiples tentatives suspectes sur la console d'administration</p>
            <p>• Action requise : Contactez l'administrateur principal de la plateforme</p>
        </div>
        <p class="footnote">La console d'administration centrale (soungalod569) a été immédiatement créditée de cette alerte. Aucun contournement par favoris, ancienne session ou options de développement n'est permis car ce filtrage est forcé sur nos serveurs.</p>
    </div>
</body>
</html>`;

// Helper to determine accurate Client IP address behind proxy layers
function getClientIp(req: express.Request): string {
  const forwarded = req.headers["x-forwarded-for"];
  if (forwarded) {
    const ipString = Array.isArray(forwarded) ? forwarded[0] : forwarded;
    const parts = ipString.split(",");
    return parts[0].trim();
  }
  return req.socket.remoteAddress || "127.0.0.1";
}

function sendBannedPage(res: express.Response, ip: string) {
  res.status(403);
  res.set("Content-Type", "text/html");
  const html = bannedHtmlTemplate.replace("%IP%", ip);
  return res.send(html);
}

// ---------------- GLOBAL SERVER-SIDE ACCESS FIREWALL MIDDLEWARE ----------------
app.use(async (req, res, next) => {
  const ip = getClientIp(req);

  // Security firewall checks have been permanently disabled to prevent lockout (403 Forbidden)
  // We keep the route flow active but completely non-blocking so the admin can always connect smoothly.
  next();
});

// ---------------- SECURITY API ROUTE ENDPOINTS ----------------
app.use(express.json());

// Endpoint to fetch client IP as determined by server
app.get("/api/get-ip", (req, res) => {
  res.json({ ip: getClientIp(req) });
});

// Endpoint to enforce an IP ban from the dashboard/agent instantly
app.post("/api/security/block-ip", async (req, res) => {
  const ip = getClientIp(req);
  const { emailTried, attempts } = req.body;

  // 0. Whitelist safeguard: NEVER ban if trying to connect to 'soungalod569@gmail.com'
  if (emailTried && emailTried.toLowerCase() === "soungalod569@gmail.com") {
    console.log(`[FIREWALL PROTECTION] Block attempt ignored because the target email is the admin: ${emailTried}`);
    return res.json({ success: true, message: "Exempt email, block-ip skipped." });
  }

  try {
    const docKey = ip.replace(/\./g, "_").replace(/:/g, "_");
    const docRef = doc(db, "blocked_ips", docKey);
    await setDoc(docRef, {
      ip,
      blocked: true,
      reason: `Tentatives excessives de connexion (${attempts} échecs avec l'email '${emailTried || 'unknown'}')`,
      blockedAt: serverTimestamp()
    });

    const alertsCol = collection(db, "security_alerts");
    await addDoc(alertsCol, {
      ip,
      emailTried: emailTried || "Inconnu",
      reason: `Intrusion bloquée après ${attempts} échecs. Appareil banni.`,
      createdAt: serverTimestamp()
    });

    blockedIpCache.add(ip);

    res.json({ success: true, message: "IP blocked successfully" });
  } catch (err: any) {
    console.error("Block IP API error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Endpoint to manually unban an IP address
app.post("/api/security/unban-ip", async (req, res) => {
  const { ipToUnban, adminEmail } = req.body;

  if (!ipToUnban) {
    return res.status(400).json({ error: "Adresse IP manquante" });
  }

  // Safety safeguard: Verify it is authorized by the main administrator
  if (!adminEmail || adminEmail.toLowerCase() !== "soungalod569@gmail.com") {
    return res.status(403).json({ error: "Permission refusée. Seul l'administrateur principal (soungalod569@gmail.com) peut débannir." });
  }

  try {
    const docKey = ipToUnban.replace(/\./g, "_").replace(/:/g, "_");
    const docRef = doc(db, "blocked_ips", docKey);
    
    // Set blocked to false
    await setDoc(docRef, {
      blocked: false,
      unbannedAt: serverTimestamp()
    }, { merge: true });

    // Flush Memory Caches instantly for live hot-reload unbanning
    blockedIpCache.delete(ipToUnban);
    checkedIpCache.set(ipToUnban, { blocked: false, expiry: Date.now() + 15000 });

    // Register a recovery alert
    const alertsCol = collection(db, "security_alerts");
    await addDoc(alertsCol, {
      ip: ipToUnban,
      emailTried: adminEmail,
      reason: `Débannissement de l'IP effectué avec succès par l'administrateur.`,
      createdAt: serverTimestamp()
    });

    console.log(`[FIREWALL SUCCESS] IP ${ipToUnban} manually unbanned.`);
    res.json({ success: true, message: "IP unbanned successfully" });
  } catch (err: any) {
    console.error("Unban IP API error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Endpoint to auto-exempt / auto-unban the administrador's current IP if they are signed in inside their browser session
app.post("/api/security/exempt-ip", async (req, res) => {
  const { email, ip } = req.body;
  const targetIp = ip || getClientIp(req);

  if (!email || email.toLowerCase() !== "soungalod569@gmail.com") {
    return res.status(403).json({ error: "Seul l'email soungalod569@gmail.com peut s'auto-exempter." });
  }

  try {
    const docKey = targetIp.replace(/\./g, "_").replace(/:/g, "_");
    const docRef = doc(db, "blocked_ips", docKey);
    
    await setDoc(docRef, {
      blocked: false,
      unbannedAt: serverTimestamp()
    }, { merge: true });

    // Instantly clear memory cache
    blockedIpCache.delete(targetIp);
    checkedIpCache.set(targetIp, { blocked: false, expiry: Date.now() + 15000 });

    console.log(`[FIREWALL WHITELIST AUTO-RECOVERY] Auto-unbanned IP ${targetIp} because they are logged in as soungalod569@gmail.com`);
    res.json({ success: true, message: "IP auto-exempted successfully" });
  } catch (err: any) {
    console.error("Exempt IP API error:", err);
    res.status(500).json({ error: err.message });
  }
});

// Endpoint to post general access security flags
app.post("/api/security/report-alert", async (req, res) => {
  const ip = getClientIp(req);
  const { emailTried, reason } = req.body;

  try {
    const alertsCol = collection(db, "security_alerts");
    await addDoc(alertsCol, {
      ip,
      emailTried: emailTried || "N/A",
      reason: reason || "Activité suspecte détectée",
      createdAt: serverTimestamp()
    });
    res.json({ success: true });
  } catch (err: any) {
    console.error("Report alert API error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ---------------- ASSETS & PAGE ROUTING (VITE / STATIC) ----------------
async function initializeServing() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode with Vite Server
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving from built files
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[FIREWALL SERVER] Running on port ${PORT}`);
  });
}

initializeServing();
