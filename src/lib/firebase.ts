import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  getDoc,
  setDoc, 
  addDoc, 
  deleteDoc, 
  query, 
  orderBy, 
  limit,
  serverTimestamp,
  writeBatch
} from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';
import { Project, SurveyResponse } from '../types';

// Initialize Firebase App
const app = initializeApp(firebaseConfig);

// Initialize Firestore specifying our databaseId
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId || '(default)');

// Initialize Auth
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// List of standard projects to seed if Firestore is empty
const defaultProjects: Omit<Project, 'createdAt'>[] = [
  {
    id: "sougou",
    name: "Sougou",
    slogan: "Le moteur de e-commerce africain",
    description: "Site de vente et d'achat en ligne, Shopify version africain.",
    fullDescription: "Sougou est une plateforme e-commerce adaptée au contexte africain. Elle permettra aux particuliers et aux entreprises de vendre et acheter facilement en ligne avec des moyens de paiement locaux (Orange Money, Wave, etc.) et des livraisons adaptées.",
    icon: "shopping-cart",
    color: "sougou",
    features: [
      "Boutique en ligne facile à créer",
      "Paiements via Orange Money, Wave, Moov Money...",
      "Gestion des commandes et des livraisons locales",
      "Tableau de bord simple et complet",
      "Adapté aux réalités africaines"
    ]
  },
  {
    id: "nexjob",
    name: "Nexjob",
    slogan: "Trouvez le travail qui vous correspond",
    description: "Une plateforme qui permet de trouver du travail en fonction de tes compétences.",
    fullDescription: "NexJob révolutionne la recherche d'emploi en Afrique grâce à un algorithme intelligent d'appariement des compétences. Les candidats peuvent mettre en valeur leurs projets réels et les recruteurs accèdent à un vivier qualifié et pré-évalué.",
    icon: "briefcase",
    color: "nexjob",
    features: [
      "Matching intelligent par compétences",
      "Profil candidat / portfolio dynamique",
      "Outils d'évaluation et de test intégrés",
      "Messagerie directe recruteurs-candidats",
      "Suivi de candidature en temps réel"
    ]
  },
  {
    id: "sujetbox",
    name: "SujetBox",
    slogan: "Tous les anciens sujets à portée de main",
    description: "Consultez et téléchargez tous les anciens sujets et solutions du bac, DEF ou autres concours.",
    fullDescription: "SujetBox est une bibliothèque numérique collaborative qui centralise les examens, exercices et corrigés officiels de divers examens scolaires et académiques nationaux. Idéal pour réviser à tout moment.",
    icon: "book-open",
    color: "sujetbox",
    features: [
      "Recherche par niveau et par matière",
      "Corrigés détaillés rédigés par des enseignants",
      "Téléchargement pour accès hors ligne",
      "Espace collaboratif pour poser des questions",
      "Examens blancs et quiz d'entraînement"
    ]
  },
  {
    id: "sonkolive",
    name: "SonkôLive",
    slogan: "Les prix du marché en temps réel",
    description: "Regardez les prix des différents éléments en temps réel.",
    fullDescription: "SonkôLive permet de suivre les cours réels des denrées alimentaires, des matériaux de construction et autres ressources quotidiennes sur les différents marchés locaux. Une arme puissante contre la spéculation.",
    icon: "trending-up",
    color: "sonkolive",
    features: [
      "Comparaison des prix par marché et par ville",
      "Évolution des prix sous forme de graphiques",
      "Alertes instantanées de baisse ou hausse de prix",
      "Signalement communautaire des prix constatés",
      "Suggestions de recettes économiques de saison"
    ]
  }
];

/**
 * Fetch all projects from Firestore. If collection is empty, seed standard ones.
 */
export async function getProjects(): Promise<Project[]> {
  try {
    const projCol = collection(db, 'projects');
    const q = query(projCol, orderBy('id'));
    const snapshot = await getDocs(q);
    
    if (snapshot.empty) {
      console.log("No projects found in Firestore. Seeding default projects...");
      const batch = writeBatch(db);
      for (const p of defaultProjects) {
        const ref = doc(db, 'projects', p.id);
        batch.set(ref, {
          ...p,
          createdAt: serverTimestamp()
        });
      }
      await batch.commit();
      
      // Fetch again after seeding
      const querySeeded = await getDocs(q);
      return querySeeded.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
    }
    
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
  } catch (error) {
    if (error instanceof Error && (error.message.includes("permission") || (error as any).code === 'permission-denied')) {
      handleFirestoreError(error, OperationType.LIST, 'projects');
    }
    console.error("Error fetching projects from Firebase, falling back to local defaults:", error);
    return defaultProjects as Project[];
  }
}

/**
 * Upsert dynamic project (Create or Update)
 */
export async function saveProject(project: Project): Promise<void> {
  try {
    const ref = doc(db, 'projects', project.id);
    await setDoc(ref, {
      ...project,
      createdAt: project.createdAt || serverTimestamp()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `projects/${project.id}`);
  }
}

/**
 * Delete a project from Firestore
 */
export async function removeProject(projectId: string): Promise<void> {
  try {
    const ref = doc(db, 'projects', projectId);
    await deleteDoc(ref);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `projects/${projectId}`);
  }
}

/**
 * Add user survey response to Firestore
 */
export async function addSurveyResponse(survey: Omit<SurveyResponse, 'id' | 'createdAt'>): Promise<string> {
  try {
    const colRef = collection(db, 'responses');
    const res = await addDoc(colRef, {
      ...survey,
      createdAt: serverTimestamp()
    });
    return res.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'responses');
  }
}

/**
 * Fetch all survey responses (for Admin Dashboard)
 */
export async function getSurveyResponses(): Promise<SurveyResponse[]> {
  try {
    const colRef = collection(db, 'responses');
    const q = query(colRef, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(docSnap => {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      } as SurveyResponse;
    });
  } catch (error) {
    if (error instanceof Error && (error.message.includes("permission") || (error as any).code === 'permission-denied')) {
      handleFirestoreError(error, OperationType.LIST, 'responses');
    }
    console.error("Error fetching responses from Firebase:", error);
    return [];
  }
}

/**
 * Delete all survey responses (votes) in Firestore
 */
export async function clearAllSurveyResponses(): Promise<void> {
  try {
    const colRef = collection(db, 'responses');
    const snapshot = await getDocs(colRef);
    if (snapshot.empty) return;
    const batch = writeBatch(db);
    snapshot.docs.forEach((docSnap) => {
      batch.delete(docSnap.ref);
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, 'responses');
  }
}

/**
 * Check if an IP address is blocked in Firestore
 */
export async function checkIfIpBlocked(ip: string): Promise<boolean> {
  // Active IP banning has been disabled to prevent accidental developer lockouts
  return false;
}

/**
 * Block an IP address in Firestore and log the event via Express backend secure API
 */
export async function blockIpAddress(ip: string, emailTried: string, attempts: number): Promise<void> {
  try {
    const response = await fetch('/api/security/block-ip', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ emailTried, attempts })
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    console.log("IP successfully blocked server-side.");
  } catch (e) {
    console.error("Error calling blockIpAddress endpoint, falling back to client-side write:", e);
    try {
      const docRef = doc(db, 'blocked_ips', ip.replace(/\./g, '_').replace(/:/g, '_'));
      await setDoc(docRef, {
        ip,
        blocked: true,
        reason: `Exceeded max failed login attempts (${attempts} attempts tried with '${emailTried}')`,
        blockedAt: serverTimestamp()
      });
    } catch (fbErr) {
      if (fbErr instanceof Error && (fbErr.message.includes("permission") || (fbErr as any).code === 'permission-denied')) {
        handleFirestoreError(fbErr, OperationType.WRITE, `blocked_ips/${ip.replace(/\./g, '_').replace(/:/g, '_')}`);
      }
      console.error("Firebase direct block fallback failed too:", fbErr);
    }
  }
}

/**
 * Log a security alert in Firestore via Express backend API
 */
export async function reportSecurityAlert(ip: string, emailTried: string, reason: string): Promise<void> {
  try {
    const response = await fetch('/api/security/report-alert', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ emailTried, reason })
    });
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    console.log("Security alert reported server-side.");
  } catch (e) {
    console.error("Error calling reportSecurityAlert endpoint, falling back to client-side write:", e);
    try {
      const alertsCol = collection(db, 'security_alerts');
      await addDoc(alertsCol, {
        ip,
        emailTried,
        reason,
        createdAt: serverTimestamp()
      });
    } catch (fbErr) {
      if (fbErr instanceof Error && (fbErr.message.includes("permission") || (fbErr as any).code === 'permission-denied')) {
        handleFirestoreError(fbErr, OperationType.CREATE, 'security_alerts');
      }
      console.error("Firebase direct alert fallback failed too:", fbErr);
    }
  }
}

/**
 * Retrieve security alerts (logs) for the admin dashboard
 */
export async function getSecurityAlerts(): Promise<any[]> {
  try {
    const alertsCol = collection(db, 'security_alerts');
    const q = query(alertsCol, orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map(d => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt ? data.createdAt.toDate() : new Date()
      };
    });
  } catch (e) {
    if (e instanceof Error && (e.message.includes("permission") || (e as any).code === 'permission-denied')) {
      handleFirestoreError(e, OperationType.LIST, 'security_alerts');
    }
    console.error("Error loading security alerts:", e);
    return [];
  }
}

/**
 * Retrieve all currently blocked IP addresses
 */
export async function getBlockedIps(): Promise<any[]> {
  try {
    const colRef = collection(db, 'blocked_ips');
    const snap = await getDocs(colRef);
    return snap.docs
      .map(d => {
        const data = d.data();
        if (data.blocked === true) {
          return {
            id: d.id,
            ip: data.ip || d.id.replace(/_/g, '.'),
            blocked: data.blocked,
            reason: data.reason || "N/A",
            blockedAt: data.blockedAt ? data.blockedAt.toDate() : new Date()
          };
        }
        return null;
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  } catch (e) {
    if (e instanceof Error && (e.message.includes("permission") || (e as any).code === 'permission-denied')) {
      handleFirestoreError(e, OperationType.LIST, 'blocked_ips');
    }
    console.error("Error loading blocked IPs:", e);
    return [];
  }
}

/**
 * Unban a blocked IP address via the secure backend API
 */
export async function unbanIpAddress(ipToUnban: string): Promise<boolean> {
  try {
    // Attempt unban via Server API
    const response = await fetch('/api/security/unban-ip', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ 
        ipToUnban, 
        adminEmail: auth.currentUser?.email || 'soungalod569@gmail.com' 
      })
    });
    if (response.ok) {
      console.log(`IP ${ipToUnban} unbanned server-side successfully.`);
      return true;
    }
    throw new Error(`Server returned status ${response.status}`);
  } catch (err) {
    console.error("Error unbanning IP via secure API, attempting direct fallback:", err);
    try {
      const docKey = ipToUnban.replace(/\./g, "_").replace(/:/g, "_");
      const docRef = doc(db, 'blocked_ips', docKey);
      await setDoc(docRef, { blocked: false, unbannedAt: serverTimestamp() }, { merge: true });
      return true;
    } catch (fbErr) {
      if (fbErr instanceof Error && (fbErr.message.includes("permission") || (fbErr as any).code === 'permission-denied')) {
        handleFirestoreError(fbErr, OperationType.WRITE, `blocked_ips/${ipToUnban.replace(/\./g, '_').replace(/:/g, '_')}`);
      }
      console.error("Firebase fallback unban also failed:", fbErr);
      return false;
    }
  }
}

/**
 * Fetch dynamic logo config from Firestore (backed by localStorage cache)
 */
export async function getLogoConfig(): Promise<{ logoImage: string; logoText: string }> {
  try {
    const docRef = doc(db, 'app_settings', 'branding');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const config = {
        logoImage: data.logoImage || '',
        logoText: data.logoText || 'Horizon S'
      };
      // Backup to localStorage for high-performance offline baseline
      localStorage.setItem('hs_branding_logo_image', config.logoImage);
      localStorage.setItem('hs_branding_logo_text', config.logoText);
      return config;
    }
  } catch (e) {
    if (e instanceof Error && (e.message.includes("permission") || (e as any).code === 'permission-denied')) {
      console.warn("Firestore config read denied, falling back to cached local storage branding.");
    } else {
      console.error("Error reading logo config from Firestore:", e);
    }
  }
  // Try fallback to local cache
  const cachedImg = localStorage.getItem('hs_branding_logo_image') || '';
  const cachedText = localStorage.getItem('hs_branding_logo_text') || 'Horizon S';
  return { logoImage: cachedImg, logoText: cachedText };
}

/**
 * Save dynamic logo config to Firestore and update cache
 */
export async function saveLogoConfig(logoImage: string, logoText: string): Promise<void> {
  // Always update local cache first so user changes are applied instantly in the UI
  localStorage.setItem('hs_branding_logo_image', logoImage);
  localStorage.setItem('hs_branding_logo_text', logoText);

  try {
    const docRef = doc(db, 'app_settings', 'branding');
    await setDoc(docRef, {
      logoImage,
      logoText,
      updatedAt: serverTimestamp()
    }, { merge: true });
  } catch (error) {
    if (error instanceof Error && (error.message.includes("permission") || (error as any).code === 'permission-denied')) {
      console.warn("Firestore permission rules prevented branding cloud sync. Saved locally successfully.");
      return; // Graceful degradation: local persistence is fully active.
    }
    handleFirestoreError(error, OperationType.WRITE, 'app_settings/branding');
  }
}

export { app, db, auth, googleProvider };
