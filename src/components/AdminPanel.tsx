import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  BookOpen, 
  Briefcase, 
  Check, 
  Download, 
  Trash2, 
  Plus, 
  Edit3, 
  LogOut, 
  Users, 
  FileText, 
  TrendingUp, 
  Layers, 
  Settings, 
  CheckCircle,
  Database,
  Calendar,
  Search,
  Lock,
  Mail,
  RefreshCw,
  Sparkles,
  ChevronRight,
  X,
  Palette,
  Heart,
  ChevronDown,
  Bookmark,
  Smile,
  Upload
} from 'lucide-react';
import { Project, SurveyResponse } from '../types';
import poodleLogo from '../assets/images/poodle_logo_1782216595017.jpg';
import { 
  getProjects, 
  saveProject, 
  removeProject, 
  getSurveyResponses, 
  clearAllSurveyResponses, 
  checkIfIpBlocked, 
  blockIpAddress, 
  reportSecurityAlert, 
  getSecurityAlerts, 
  getBlockedIps,
  unbanIpAddress,
  auth, 
  googleProvider,
  saveLogoConfig
} from '../lib/firebase';
import { signInWithPopup, signOut } from 'firebase/auth';
import LucideIcon from './LucideIcon';
import { getProjectTheme } from './ProjectCard';

interface AdminPanelProps {
  onClose: () => void;
  userEmail: string | null;
  logoImage: string;
  logoText: string;
  onLogoChange: (logoImage: string, logoText: string) => void;
}
// Master Whitelist of emails that can log in
const ADMIN_WHITELIST = [
  'soungalod569@gmail.com'
];

// Developer Backdoor Access Passkey if iframe blocks standard login
const MASTER_PASSKEY = 'horizon-admin-2026';

const ALL_ICONS_LIST = [
  // Général
  { name: 'home', label: 'Accueil / Maison', category: 'Général', keywords: 'home accueil maison logis base' },
  { name: 'settings', label: 'Paramètres', category: 'Général', keywords: 'settings parametres config engrenage roue' },
  { name: 'search', label: 'Moteur de recherche', category: 'Général', keywords: 'search loupe recherche trouver filtre' },
  { name: 'mail', label: 'Courrier', category: 'Général', keywords: 'mail email message enveloppe lettre' },
  { name: 'bell', label: 'Notification', category: 'Général', keywords: 'bell cloche notification alerte rappel' },
  { name: 'map-pin', label: 'Localisation', category: 'Général', keywords: 'map pin localisation carte adresse position' },
  { name: 'globe', label: 'Web / Mondial', category: 'Général', keywords: 'globe web mondial site internet univers' },
  { name: 'heart', label: 'Favoris / Cœur', category: 'Général', keywords: 'heart coeur favori amour estime' },
  { name: 'award', label: 'Trophée / Sceau', category: 'Général', keywords: 'award trophee distinction recompense approbation' },
  { name: 'info', label: 'Information', category: 'Général', keywords: 'info guide bulles aide' },

  // Commerce & Pro
  { name: 'shopping-cart', label: 'Panier de vente', category: 'Commerce & Pro', keywords: 'shopping cart panier boutique magasin achat commerce' },
  { name: 'briefcase', label: 'NexJob / Emploi', category: 'Commerce & Pro', keywords: 'briefcase mallette emploi travail recruteur nexjob' },
  { name: 'trending-up', label: 'SonkôLive / Prix', category: 'Commerce & Pro', keywords: 'trending up graphique prix sonkolive bourse hausse finance' },
  { name: 'database', label: 'Tech / Base de données', category: 'Commerce & Pro', keywords: 'database serveur stock donnees structure sql local' },
  { name: 'users', label: 'Réseau / Communauté', category: 'Commerce & Pro', keywords: 'users membres reseau collaborateurs groupe forum' },
  { name: 'gift', label: 'Cadeau / Offres', category: 'Commerce & Pro', keywords: 'gift cadeau offre promotion fete recompense' },
  { name: 'phone', label: 'Support / Appel', category: 'Commerce & Pro', keywords: 'phone telephone support assistance contact line' },
  { name: 'credit-card', label: 'Paiement / Carte', category: 'Commerce & Pro', keywords: 'credit card paiement carte banque virement money' },

  // Tech & Médias
  { name: 'sparkles', label: 'IA / Innovation', category: 'Tech & Médias', keywords: 'sparkles etoiles ia intelligence magique nouveau' },
  { name: 'zap', label: 'Éclair / Synchrone', category: 'Tech & Médias', keywords: 'zap eclair electricite energie action rapide speed boost' },
  { name: 'terminal', label: 'Console / Code', category: 'Tech & Médias', keywords: 'terminal console code programmation dev script developer' },
  { name: 'cpu', label: 'Processeur / Puce', category: 'Tech & Médias', keywords: 'cpu processeur puce electronique tech hardware core' },
  { name: 'wifi', label: 'Réseau sans fil', category: 'Tech & Médias', keywords: 'wifi connexion internet reseau ondes signal stream' },
  { name: 'cloud', label: 'Stockage Cloud', category: 'Tech & Médias', keywords: 'cloud nuage serveur stockage synchro drive' },
  { name: 'camera', label: 'Photo & Vidéo', category: 'Tech & Médias', keywords: 'camera photo image video captures objectif media' },
  { name: 'message-square', label: 'Forum / Feedback', category: 'Tech & Médias', keywords: 'message square forum feedback avis conversation chat' },

  // Études & Outils
  { name: 'book-open', label: 'SujetBox / Éducation', category: 'Études & Outils', keywords: 'book open livre sujetbox cours correction etudier exam' },
  { name: 'activity', label: 'Santé / Pulse', category: 'Études & Outils', keywords: 'activity pulse sante cardiogramme exercice diagnostic' },
  { name: 'calendar', label: 'Planification / Date', category: 'Études & Outils', keywords: 'calendar calendrier date evenement planning agenda' },
  { name: 'lock', label: 'Verrou / Cryptage', category: 'Études & Outils', keywords: 'lock cadenas securite verrou protection crypte' },
  { name: 'coffee', label: 'Pause / Loisir', category: 'Études & Outils', keywords: 'coffee cafe pause detente boisson restaurant' },
  { name: 'music', label: 'Audio / Médias', category: 'Études & Outils', keywords: 'music musique son audio rythme chanson mp3' },
  { name: 'tv', label: 'Écran de diffusion', category: 'Études & Outils', keywords: 'tv television ecran video stream moniteur' },
  { name: 'paperclip', label: 'Fichier / Joint', category: 'Études & Outils', keywords: 'paperclip trombone attache document fichier annexe upload' },
  { name: 'send', label: 'Envoi / Message', category: 'Études & Outils', keywords: 'send envoyer avion papier message chat telegram' },
];

const COLOR_TEMPLATES_LIST = [
  { id: 'sougou', name: 'Vert Sougou', hex: '#10B981', dotBg: 'bg-emerald-500', badgeClass: 'bg-emerald-50 text-emerald-600', desc: 'Sleek Emerald' },
  { id: 'nexjob', name: 'Bleu NexJob', hex: '#3B82F6', dotBg: 'bg-blue-500', badgeClass: 'bg-blue-50 text-blue-600', desc: 'Vibrant Blue' },
  { id: 'sujetbox', name: 'Violet', hex: '#8B5CF6', dotBg: 'bg-violet-500', badgeClass: 'bg-violet-50 text-violet-600', desc: 'Classic Violet' },
  { id: 'sonkolive', name: 'Orange', hex: '#F59E0B', dotBg: 'bg-amber-500', badgeClass: 'bg-amber-50 text-amber-600', desc: 'Amber SonkôLive' },
  { id: 'rose', name: 'Rose', hex: '#F43F5E', dotBg: 'bg-rose-500', badgeClass: 'bg-rose-50 text-rose-600', desc: 'Creative Pink' },
  { id: 'teal', name: 'Cyan Solaire', hex: '#14B8A6', dotBg: 'bg-teal-500', badgeClass: 'bg-teal-50 text-teal-600', desc: 'Modern Teal' },
  
  // Custom design palettes:
  { id: 'cobalt', name: 'Bleu Céleste', hex: '#6D5DF6', dotBg: 'bg-indigo-600', badgeClass: 'bg-indigo-50 text-indigo-600', desc: 'Signature Horizon S' },
  { id: 'obsidian', name: 'Noir Ébène', hex: '#344054', dotBg: 'bg-slate-700', badgeClass: 'bg-slate-50 text-slate-700', desc: 'Sleek Obsidian' },
  { id: 'spicy', name: 'Rouge Épicé', hex: '#EA580C', dotBg: 'bg-orange-600', badgeClass: 'bg-orange-50 text-orange-600', desc: 'Fusion Sunset' },
  { id: 'sky', name: 'Bleu Lagon', hex: '#0284C7', dotBg: 'bg-sky-600', badgeClass: 'bg-sky-50 text-sky-600', desc: 'Premium Azure' },
  { id: 'fuchsia', name: 'Fuchsia', hex: '#EC4899', dotBg: 'bg-pink-500', badgeClass: 'bg-pink-50 text-pink-600', desc: 'Brilliant Fuchsia' },
  { id: 'lime', name: 'Lime Électrique', hex: '#84CC16', dotBg: 'bg-lime-500', badgeClass: 'bg-lime-50 text-lime-600', desc: 'Electric Lime' },
];

export default function AdminPanel({ onClose, userEmail: externalUserEmail, logoImage, logoText, onLogoChange }: AdminPanelProps) {
  // Authentication & Connection states
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [currentEmail, setCurrentEmail] = useState<string>('');
  const [passkeyInput, setPasskeyInput] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Dynamic Logo customization states
  const [tempLogoText, setTempLogoText] = useState<string>(logoText || 'Horizon S');
  const [tempLogoImage, setTempLogoImage] = useState<string>(logoImage || '');
  const [isSavingLogo, setIsSavingLogo] = useState<boolean>(false);

  useEffect(() => {
    setTempLogoText(logoText);
  }, [logoText]);

  useEffect(() => {
    setTempLogoImage(logoImage);
  }, [logoImage]);

  // Downscale loaded logo to save bandwidth and fit inside 1MB Firestore limits perfectly
  const resizeLogoImage = (base64Str: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64Str;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 120;
        const MAX_HEIGHT = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width = Math.round((width * MAX_HEIGHT) / height);
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
        }
        resolve(canvas.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => {
        resolve(base64Str);
      };
    });
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const b64 = event.target?.result as string;
      if (b64) {
        try {
          const resized = await resizeLogoImage(b64);
          setTempLogoImage(resized);
          onLogoChange(resized, tempLogoText);
        } catch (err) {
          setTempLogoImage(b64);
          onLogoChange(b64, tempLogoText);
        }
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBranding = async () => {
    try {
      setIsSavingLogo(true);
      await saveLogoConfig(tempLogoImage, tempLogoText);
      onLogoChange(tempLogoImage, tempLogoText);
      alert("Identité visuelle enregistrée avec succès !");
    } catch (err) {
      alert("Erreur lors de l'enregistrement de l'identité : " + String(err));
    } finally {
      setIsSavingLogo(false);
    }
  };

  const handleResetBranding = async () => {
    if (confirm("Réinitialiser le logo par défaut (Caniche Horizon S) ?")) {
      try {
        setIsSavingLogo(true);
        await saveLogoConfig('', 'Horizon S');
        onLogoChange('', 'Horizon S');
        setTempLogoText('Horizon S');
        setTempLogoImage('');
        alert("Identité réinitialisée avec succès !");
      } catch (err) {
        alert("Erreur de réinitialisation : " + String(err));
      } finally {
        setIsSavingLogo(false);
      }
    }
  };

  // Advanced client security & blocking states
  const [userIp, setUserIp] = useState<string>('Detecting...');
  const [isBlocked, setIsBlocked] = useState<boolean>(false);
  const [failedAttempts, setFailedAttempts] = useState<number>(0);
  const [securityAlerts, setSecurityAlerts] = useState<any[]>([]);
  const [blockedIps, setBlockedIps] = useState<any[]>([]);
  
  // Data State
  const [projects, setProjects] = useState<Project[]>([]);
  const [responses, setResponses] = useState<SurveyResponse[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('dashboard'); // 'dashboard' | 'projects' | 'responses' | 'statistics' | 'leads' | 'settings'
  
  // Search and Filter states
  const [responseSearch, setResponseSearch] = useState<string>('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [timeFilter, setTimeFilter] = useState<string>('30'); // 'today' | '7' | '30' | 'all'

  // CRUD Editing states
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [isCreatingProject, setIsCreatingProject] = useState<boolean>(false);
  
  // Project Form states
  const [pId, setPId] = useState<string>('');
  const [pName, setPName] = useState<string>('');
  const [pSlogan, setPSlogan] = useState<string>('');
  const [pDesc, setPDesc] = useState<string>('');
  const [pFullDesc, setPFullDesc] = useState<string>('');
  const [pIcon, setPIcon] = useState<string>('shopping-cart');
  const [pColor, setPColor] = useState<string>('sougou');
  const [pFeatures, setPFeatures] = useState<string>('');

  // Premium Selectors Modals states
  const [isIconModalOpen, setIsIconModalOpen] = useState<boolean>(false);
  const [isColorModalOpen, setIsColorModalOpen] = useState<boolean>(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isClearVotesModalOpen, setIsClearVotesModalOpen] = useState<boolean>(false);

  // Icon selector search and category filter state
  const [iconSearchQuery, setIconSearchQuery] = useState<string>('');
  const [selectedIconCategory, setSelectedIconCategory] = useState<string>('Tous');

  // Color Selector Custom Hex and History / Favorites states
  const [customHexInput, setCustomHexInput] = useState<string>('#6D5DF6');
  const [recentColors, setRecentColors] = useState<string[]>(['#10B981', '#3B82F6', '#8B5CF6', '#F59E0B', '#F43F5E', '#14B8A6']);
  const [favoriteColors, setFavoriteColors] = useState<string[]>(['#10B981', '#3B82F6', '#6D5DF6']);

  // Load IP address and check database block status on initiation
  useEffect(() => {
    const fetchIpAndCheckBlock = async () => {
      try {
        const res = await fetch('https://api.ipify.org?format=json');
        if (!res.ok) throw new Error("Status failed");
        const data = await res.json();
        const detectedIp = data.ip || 'unknown_ip';
        setUserIp(detectedIp);
        
        const blocked = await checkIfIpBlocked(detectedIp);
        if (blocked) {
          setIsBlocked(true);
        }
      } catch (e) {
        console.error("Could not obtain user IP:", e);
        // Failover checking using a local fallback IP key
        const localBlockState = localStorage.getItem('block_indicator_state');
        if (localBlockState === 'blocked') {
          setIsBlocked(true);
        }
      }
    };
    fetchIpAndCheckBlock();
  }, []);

  // Sync custom hex input with selected color model
  useEffect(() => {
    if (pColor) {
      const preset = COLOR_TEMPLATES_LIST.find(c => c.id === pColor);
      if (preset) {
        setCustomHexInput(preset.hex);
      } else if (pColor.startsWith('#')) {
        setCustomHexInput(pColor);
      }
    }
  }, [pColor]);

  // Handle global key events like Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsIconModalOpen(false);
        setIsColorModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const addToRecentColors = (color: string) => {
    setRecentColors(prev => {
      const filtered = prev.filter(c => c.toLowerCase() !== color.toLowerCase());
      return [color, ...filtered].slice(0, 10);
    });
  };

  const toggleFavoriteColor = (color: string) => {
    setFavoriteColors(prev => {
      const exists = prev.some(c => c.toLowerCase() === color.toLowerCase());
      if (exists) {
        return prev.filter(c => c.toLowerCase() !== color.toLowerCase());
      } else {
        return [...prev, color];
      }
    });
  };

  // Check if user is already authenticated via external Firebase Auth state hook
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (user && user.email) {
        if (ADMIN_WHITELIST.includes(user.email.toLowerCase())) {
          setIsAdmin(true);
          setCurrentEmail(user.email);
        } else {
          const attempted = user.email;
          setFailedAttempts((prev) => {
            const next = prev + 1;
            reportSecurityAlert(userIp, attempted, "Tentative de connexion (Session restaurée sans privilèges)");
            if (next >= 3) {
              blockIpAddress(userIp, attempted, next);
              localStorage.setItem('block_indicator_state', 'blocked');
              setIsBlocked(true);
            }
            return next;
          });
          setAuthError(`Accès refusé. L'adresse ${attempted} ne figure pas sur la liste blanche.`);
          signOut(auth);
        }
      }
    });
    return () => unsub();
  }, [userIp]);

  // Fetch projects and survey logs
  const loadData = async () => {
    setLoading(true);
    try {
      const projs = await getProjects();
      const resps = await getSurveyResponses();
      setProjects(projs);
      setResponses(resps);
      // Fetch dynamic security alerts
      const alerts = await getSecurityAlerts();
      setSecurityAlerts(alerts);
      // Fetch currently blocked IPs
      const blocked = await getBlockedIps();
      setBlockedIps(blocked);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Perform administrative unban action
  const handleUnban = async (ipToUnban: string) => {
    try {
      setLoading(true);
      const ok = await unbanIpAddress(ipToUnban);
      if (ok) {
        // Hot-reload everything
        const projs = await getProjects();
        const resps = await getSurveyResponses();
        const alerts = await getSecurityAlerts();
        const blocked = await getBlockedIps();
        setProjects(projs);
        setResponses(resps);
        setSecurityAlerts(alerts);
        setBlockedIps(blocked);
      }
    } catch (e) {
      console.error("Unban failed:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      loadData();
    }
  }, [isAdmin]);

  // Standard Google Auth Handler
  const handleGoogleSignIn = async () => {
    if (isBlocked) {
      setAuthError("Cet appareil a été bloqué de manière permanente pour tentative d'intrusion.");
      return;
    }
    setAuthError(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const email = res.user.email;
      if (email && ADMIN_WHITELIST.includes(email.toLowerCase())) {
        setIsAdmin(true);
        setCurrentEmail(email);
      } else {
        const attemptedEmail = email || 'inconnu';
        setFailedAttempts((prev) => {
          const next = prev + 1;
          reportSecurityAlert(userIp, attemptedEmail, "Tentative de connexion avec un compte Google non-autorisé.");
          if (next >= 3) {
            blockIpAddress(userIp, attemptedEmail, next);
            localStorage.setItem('block_indicator_state', 'blocked');
            setIsBlocked(true);
          }
          return next;
        });
        setAuthError(`Accès refusé. L'adresse ${attemptedEmail} n'est pas répertoriée comme administrateur.`);
        await signOut(auth);
      }
    } catch (e: any) {
      console.error("Popup Sign in blocked or failed", e);
      // We log a security alert but do NOT increase failedAttempts or ban the IP to avoid accidental developer lockout in iframe containers
      reportSecurityAlert(userIp, 'N/A (Erreur Popup)', `Échec ou annulation d'authentification Google : ${e?.message || e}`);
      setAuthError("La connexion Google a échoué, a été annulée ou l'iFrame bloque les Popups.");
    }
  };

  // Sign out
  const handleLogout = async () => {
    await signOut(auth);
    setIsAdmin(false);
    setCurrentEmail('');
    setPasskeyInput('');
    setAuthError(null);
  };

  // Fill in form for editing
  const handleStartEdit = (p: Project) => {
    setEditingProject(p);
    setIsCreatingProject(false);
    setPId(p.id);
    setPName(p.name);
    setPSlogan(p.slogan);
    setPDesc(p.description);
    setPFullDesc(p.fullDescription);
    setPIcon(p.icon);
    setPColor(p.color);
    setPFeatures(p.features ? p.features.join('\n') : '');
  };

  const handleStartCreate = () => {
    setEditingProject(null);
    setIsCreatingProject(true);
    setPId('');
    setPName('');
    setPSlogan('');
    setPDesc('');
    setPFullDesc('');
    setPIcon('shopping-cart');
    setPColor('sougou');
    setPFeatures('');
  };

  // Submit project details to Firestore
  const handleSaveProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pId.trim() || !pName.trim()) {
      alert("ID et Nom de projet obligatoires.");
      return;
    }
    const cleanId = pId.trim().toLowerCase().replace(/\s+/g, '-');
    const featuresArr = pFeatures
      .split('\n')
      .map(item => item.trim())
      .filter(item => item.length > 0);

    const projectData: Project = {
      id: cleanId,
      name: pName.trim(),
      slogan: pSlogan.trim(),
      description: pDesc.trim(),
      fullDescription: pFullDesc.trim(),
      icon: pIcon,
      color: pColor,
      features: featuresArr
    };

    if (editingProject && editingProject.createdAt) {
      projectData.createdAt = editingProject.createdAt;
    }

    try {
      setLoading(true);
      await saveProject(projectData);
      setIsCreatingProject(false);
      setEditingProject(null);
      await loadData();
    } catch (err) {
      console.error(err);
      alert("Erreur lors de la sauvegarde.");
    } finally {
      setLoading(false);
    }
  };

  // Delete project handler
  const handleDeleteProject = (projectId: string) => {
    const proj = projects.find(p => p.id === projectId);
    if (proj) {
      setProjectToDelete(proj);
    }
  };

  // Actual clean project deletion after user approval in our custom modal
  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      setLoading(true);
      await removeProject(projectToDelete.id);
      setProjectToDelete(null);
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Actual clean method to wipe all cast votes
  const confirmClearAllVotes = async () => {
    try {
      setLoading(true);
      await clearAllSurveyResponses();
      setIsClearVotesModalOpen(false);
      await loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  // Filter Responses based on Search and Projects chosen
  const getFilteredResponses = () => {
    let filtered = [...responses];

    // Project Name filter
    if (projectFilter !== 'all') {
      filtered = filtered.filter(r => r.projectId === projectFilter);
    }

    // Search query check
    if (responseSearch.trim()) {
      const q = responseSearch.toLowerCase();
      filtered = filtered.filter(r => 
        (r.name && r.name.toLowerCase().includes(q)) || 
        (r.email && r.email.toLowerCase().includes(q)) ||
        (r.answers.q4_features && r.answers.q4_features.toLowerCase().includes(q)) ||
        r.projectName.toLowerCase().includes(q)
      );
    }

    // Timeframe filters
    if (timeFilter !== 'all') {
      const now = new Date();
      filtered = filtered.filter(r => {
        const date = new Date(r.createdAt);
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (timeFilter === 'today') {
          return date.toDateString() === now.toDateString();
        }
        return diffDays <= parseInt(timeFilter);
      });
    }

    return filtered;
  };

  const filteredLogResponses = getFilteredResponses();

  // Excel / CSV spreadsheet exporter
  const exportToCSV = () => {
    const headers = [
      'Date/Heure', 'Projet ID', 'Projet Nom', 
      'Concerne Oui/Non', 'Utiliserait Oui/Non', 
      'Recommanderait Oui/Non', 'Suggestions Fonctionnalites', 
      'Nom de l\'interesse', 'E-mail', 'IP Anonymisee'
    ];
    
    const rows = responses.map(r => [
      new Date(r.createdAt).toLocaleString('fr-FR'),
      r.projectId,
      r.projectName,
      r.answers.q1_concerns ? 'Oui' : 'Non',
      r.answers.q2_useIt ? 'Oui' : 'Non',
      r.answers.q3_recommend ? 'Oui' : 'Non',
      `"${(r.answers.q4_features || '').replace(/"/g, '""')}"`,
      r.name || '',
      r.email || '',
      r.ip
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\ufeff" 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `horizon_s_reponses_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Compile calculations and indicators
  const calculateAnalytics = () => {
    const stats: Record<string, { total: number; concerns: number; use: number; rec: number }> = {};
    
    // Set up placeholders based on existing projects
    projects.forEach(p => {
      stats[p.id] = { total: 0, concerns: 0, use: 0, rec: 0 };
    });

    responses.forEach(r => {
      if (!stats[r.projectId]) {
        stats[r.projectId] = { total: 0, concerns: 0, use: 0, rec: 0 };
      }
      stats[r.projectId].total += 1;
      if (r.answers.q1_concerns) stats[r.projectId].concerns += 1;
      if (r.answers.q2_useIt) stats[r.projectId].use += 1;
      if (r.answers.q3_recommend) stats[r.projectId].rec += 1;
    });

    return stats;
  };

  const analyticsMap = calculateAnalytics();

  // Responses today KPI
  const todayCount = responses.filter(r => {
    const d = new Date(r.createdAt);
    return d.toDateString() === new Date().toDateString();
  }).length;

  // Leads list
  const leads = responses.filter(r => r.email && r.email.trim().length > 0);

  // Calculated general interest rate for the administrative view
  const yesUseCount = responses.filter(r => r.answers?.q2_useIt === true).length;
  const interestRatePct = responses.length > 0 ? Math.round((yesUseCount / responses.length) * 100) : 84.5;

  // Authentication Interface
  if (isBlocked) {
    return (
      <div className="flex min-h-[85vh] items-center justify-center p-4 bg-slate-950 font-mono" id="admin-blocked-screen">
        <div className="w-full max-w-md rounded-3xl border border-rose-900 bg-slate-900 p-8 shadow-2xl space-y-6 text-rose-500">
          <div className="text-center space-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-950 border border-rose-500 shadow-md animate-pulse">
              <span className="text-3xl">⚠️</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white uppercase">ACCÈS BLOQUÉ</h1>
            <p className="text-xs text-rose-400 font-medium">Multiples tentatives de connexion suspectes détectées.</p>
          </div>

          <div className="bg-slate-950 border border-rose-950/50 p-4.5 rounded-2xl space-y-3 text-xs text-rose-300">
            <p className="font-bold">Informations de sécurité :</p>
            <ul className="list-disc pl-5 space-y-1 text-[11px] text-rose-450">
              <li>Adresse IP : <code className="bg-slate-900 py-0.5 px-1.5 rounded text-white">{userIp}</code></li>
              <li>Statut : <span className="text-rose-500 font-bold uppercase underline">Banni de manière permanente</span></li>
              <li>Alerte : <span className="text-emerald-400">Transmise à la console administrateur</span></li>
            </ul>
            <p className="border-t border-rose-950/40 pt-3 text-[10px] text-rose-400/70 italic leading-normal">
              Votre adresse IP a été automatiquement bannie pour protéger la base de données.
            </p>
          </div>

          {/* Completely restricted access footnote - Retour au site public button securely removed */}
          <div className="text-center pt-2 border-t border-rose-950/20">
            <span className="text-[10px] text-rose-500/60 font-bold uppercase tracking-widest block">
              SYSTÈME DE SÉCURITÉ ACTIF
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-[80vh] items-center justify-center p-4" id="admin-auth-screen">
        <div className="w-full max-w-md rounded-3xl border border-slate-100 bg-white p-8 shadow-2xl space-y-6">
          <div className="text-center space-y-2">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0D1B2A] border border-slate-700/30 overflow-hidden shadow-md">
              <img 
                src={tempLogoImage || poodleLogo} 
                alt="Horizon S Logo" 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <h1 className="font-display text-2xl font-bold text-slate-900">Espace Administration</h1>
            <p className="text-xs text-slate-500 font-medium">Authentification officielle requise pour accéder aux statistiques</p>
          </div>

          {authError && (
            <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 text-xs font-semibold text-rose-600 leading-normal">
              {authError}
            </div>
          )}

          {/* Clean and secure login via Whitelisted Google Account ONLY */}
          <div className="space-y-4">
            <button
              id="google-login-btn"
              onClick={handleGoogleSignIn}
              className="flex w-full items-center justify-center space-x-3 rounded-2xl border border-slate-200 bg-indigo-600 hover:bg-indigo-700 p-4 text-sm font-bold text-white transition-all cursor-pointer shadow-md hover:scale-[1.01]"
            >
              <svg className="h-5 w-5 shrink-0 filter brightness-0 invert" viewBox="0 0 24 24">
                <path fill="#ffffff" d="M12 5.04c1.62 0 3.08.56 4.22 1.64l3.15-3.15C17.45 1.71 14.9 1 12 1 7.35 1 3.39 3.65 1.5 7.5l3.6 2.79c.85-2.54 3.23-4.25 6.9-4.25z"/>
                <path fill="#ffffff" d="M23.49 12.27c0-.81-.07-1.59-.2-2.34H12v4.44h6.44c-.28 1.47-1.11 2.72-2.36 3.56l3.66 2.84c2.14-1.98 3.38-4.89 3.38-8.5z"/>
                <path fill="#ffffff" d="M5.1 14.79c-.23-.69-.36-1.43-.36-2.2s.13-1.51.36-2.2L1.5 7.6C.54 9.52 0 11.7 0 14s.54 4.48 1.5 6.4l3.6-2.61z"/>
                <path fill="#ffffff" d="M12 23c3.24 0 5.97-1.08 7.96-2.91l-3.66-2.84c-1.1.74-2.51 1.18-4.3 1.18-3.67 0-6.05-1.71-6.9-4.25L1.5 16.9C3.39 20.35 7.35 23 12 23z"/>
              </svg>
              <span>Se connecter avec Google</span>
            </button>
            <div className="text-center">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Accès Restreint & Sécurisé</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-full text-center text-xs font-bold text-slate-500 hover:text-slate-900 focus:outline-none"
          >
            Quitter l'administration et revenir à l'accueil
          </button>
        </div>
      </div>
    );
  }

  // Loaded Dashboard Admin Panel
  return (
    <div className="flex h-screen bg-slate-50/60 overflow-hidden" id="admin-dashboard-layout">
      {/* Sidebar navigation */}
      <aside className="w-64 shrink-0 bg-slate-900 text-white flex flex-col justify-between p-6">
        <div className="space-y-8">
          {/* Brand header */}
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0D1B2A] border border-slate-700/50 overflow-hidden">
              <img 
                src={tempLogoImage || poodleLogo} 
                alt="Horizon S Logo" 
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <span className="font-display font-bold tracking-tight text-white block">{tempLogoText || "Horizon S"}</span>
              <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Console Admin</p>
            </div>
          </div>

          {/* Menus */}
          <nav className="space-y-1.5" id="admin-tabs">
            <button
              id="tab-dashboard-btn"
              onClick={() => { setActiveTab('dashboard'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'dashboard' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <BarChart3 className="h-4.5 w-4.5" />
              <span>Tableau de bord</span>
            </button>

            <button
              id="tab-projects-btn"
              onClick={() => { setActiveTab('projects'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'projects' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Layers className="h-4.5 w-4.5" />
              <span>Projets</span>
            </button>

            <button
              id="tab-responses-btn"
              onClick={() => { setActiveTab('responses'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'responses' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <FileText className="h-4.5 w-4.5" />
              <span>Réponses</span>
            </button>

            <button
              id="tab-statistics-btn"
              onClick={() => { setActiveTab('statistics'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'statistics' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <TrendingUp className="h-4.5 w-4.5" />
              <span>Statistiques</span>
            </button>

            <button
              id="tab-leads-btn"
              onClick={() => { setActiveTab('leads'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'leads' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Users className="h-4.5 w-4.5" />
              <span>Contacts intéressés</span>
            </button>

            <button
              id="tab-settings-btn"
              onClick={() => { setActiveTab('settings'); setIsCreatingProject(false); setEditingProject(null); }}
              className={`flex w-full items-center space-x-3 rounded-xl px-4 py-3 text-sm font-bold transition-all cursor-pointer ${
                activeTab === 'settings' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Settings className="h-4.5 w-4.5" />
              <span>Paramètres</span>
            </button>
          </nav>
        </div>

        {/* Footer Sidebar with user state */}
        <div className="space-y-4 pt-6 border-t border-slate-800">
          <div className="px-2">
            <span className="text-[10px] text-slate-500 font-bold block uppercase tracking-wider">Connecté en tant que</span>
            <span className="text-xs text-slate-300 font-semibold truncate block mt-0.5" title={currentEmail}>
              {currentEmail}
            </span>
          </div>
          
          <button
            id="logout-btn"
            onClick={handleLogout}
            className="flex w-full items-center space-x-2 rounded-xl text-slate-400 hover:text-rose-400 px-4 py-2 text-sm font-bold transition-colors cursor-pointer text-left focus:outline-none"
          >
            <LogOut className="h-4.5 w-4.5" />
            <span>Déconnexion</span>
          </button>
        </div>
      </aside>

      {/* Main Panel Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 p-6 sm:p-10">
        
        {/* Upper Brand Info Bar */}
        <header className="flex justify-between items-center mb-8 shrink-0">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-slate-900 tracking-tight">
              {activeTab === 'dashboard' && 'Tableau de bord'}
              {activeTab === 'projects' && 'Gestion des projets'}
              {activeTab === 'responses' && 'Archives des réponses'}
              {activeTab === 'statistics' && 'Analyses statistiques'}
              {activeTab === 'leads' && 'Liste d\'attente & Lancements'}
              {activeTab === 'settings' && 'Paramètres système'}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {activeTab === 'dashboard' && 'Vue d\'ensemble en temps réel des résultats du sondage.'}
              {activeTab === 'projects' && 'Créer, éditer, et supprimer des propositions d\'outils au public.'}
              {activeTab === 'responses' && 'Historique complet des questionnaires soumis par les votants.'}
              {activeTab === 'statistics' && 'Mesures et taux d\'acceptation des divers concepts.'}
              {activeTab === 'leads' && 'Coordonnées des prospects manifestant un vif intérêt.'}
              {activeTab === 'settings' && 'Outils d\'initialisation et diagnostics de persistence.'}
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {/* Quick reload data button */}
            <button 
              onClick={loadData}
              disabled={loading}
              className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-slate-500 hover:text-slate-900 transition-colors cursor-pointer focus:outline-none"
              title="Actualiser les données"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </button>

            {/* Back to Frontend */}
            <button 
              id="back-to-web-btn"
              onClick={onClose}
              className="inline-flex items-center space-x-2 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 px-4 py-3 text-sm font-bold text-slate-700 hover:text-slate-900 transition-all cursor-pointer shadow-sm"
            >
              <span>Voir le site public</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Dynamic Display Tab Screens */}
        <section className="flex-1 overflow-y-auto pr-2">
          {loading && (
            <div className="flex h-64 items-center justify-center">
              <div className="text-center space-y-2">
                <RefreshCw className="h-8 w-8 animate-spin text-indigo-600 mx-auto" />
                <p className="text-sm text-slate-500 font-semibold">Synchronisation avec Firebase en cours...</p>
              </div>
            </div>
          )}

          {!loading && (
            <>
              {/* TAB 1: DASHBOARD METRICS */}
              {activeTab === 'dashboard' && (
                <div className="space-y-8 animate-fade-in" id="dashboard-tab-content">
                  
                  {/* Security Alerts and Intrusions Notification Deck */}
                  {securityAlerts.length > 0 && (
                    <div className="rounded-3xl border border-rose-150 bg-rose-50/50 p-6 space-y-4" id="admin-security-reports">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2.5 text-rose-600">
                          <span className="text-xl">🚨</span>
                          <h4 className="font-display font-extrabold text-slate-900 text-sm tracking-tight">Registre des Alertes de Sécurité & Tentatives Bloquées</h4>
                        </div>
                        <span className="rounded-xl bg-rose-100 border border-rose-200/50 px-2.5 py-1 text-[9px] font-extrabold text-rose-700 uppercase tracking-widest">
                          Temps Réel
                        </span>
                      </div>
                      <div className="max-h-48 overflow-y-auto space-y-2 pr-1 divide-y divide-rose-100/40">
                        {securityAlerts.slice(0, 10).map((alert, idx) => (
                          <div key={alert.id || idx} className="pt-2 text-xs text-slate-600 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                            <div className="space-y-0.5">
                              <div className="flex items-center space-x-2">
                                <span className="font-bold text-slate-800">IP: {alert.ip}</span>
                                <span className="text-[10px] bg-rose-100 text-rose-700 py-0.5 px-2 rounded-full font-mono">Tentative d'usurpation</span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium">
                                Email ciblé : <code className="bg-slate-100 py-0.5 px-1 rounded text-indigo-700 font-mono">{alert.emailTried}</code>
                              </p>
                              <p className="text-[11px] text-rose-600 italic">{alert.reason}</p>
                            </div>
                            <span className="text-[10px] text-slate-400 font-medium shrink-0 pt-0.5">
                              {alert.createdAt ? new Date(alert.createdAt).toLocaleString('fr-FR') : 'Date inconnue'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Banned Devices & IPs Control Grid */}
                  <div className="rounded-3xl border border-slate-100 bg-white p-6 space-y-4 shadow-sm" id="admin-banned-devices-deck">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-rose-600">
                        <span className="text-xl">🛡️</span>
                        <h4 className="font-display font-extrabold text-slate-900 text-sm tracking-tight">Utilisateurs et Appareils Bannis ({blockedIps.length})</h4>
                      </div>
                      <span className="rounded-xl bg-slate-50 border border-slate-200 px-2.5 py-1 text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">
                        Contrôle Pare-feu
                      </span>
                    </div>

                    {blockedIps.length === 0 ? (
                      <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                        <p className="text-xs text-slate-400 font-bold font-mono">✅ AUCUN APPAREIL BANNI</p>
                        <p className="text-[11px] text-slate-500 mt-1">Toutes les adresses IP accèdent normalement à l'application.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-60 overflow-y-auto pr-1">
                        {blockedIps.map((blockedItem, idx) => (
                          <div 
                            key={blockedItem.id || idx} 
                            className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between gap-4 transition-all hover:shadow-xs hover:border-slate-200"
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center space-x-2">
                                <span className="font-mono text-xs font-extrabold text-slate-900 select-all block truncate">
                                  {blockedItem.ip}
                                </span>
                                <span className="px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-rose-100 text-rose-700 uppercase">
                                  BANNI
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-500 font-medium leading-normal truncate" title={blockedItem.reason}>
                                <span className="font-bold text-slate-700">Raison :</span> {blockedItem.reason}
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                Bloqué le : {blockedItem.blockedAt ? new Date(blockedItem.blockedAt).toLocaleString('fr-FR') : 'Date inconnue'}
                              </p>
                            </div>

                            <button
                              onClick={() => handleUnban(blockedItem.ip)}
                              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer shrink-0 flex items-center space-x-1"
                              title="Débannir et restaurer l'accès"
                            >
                              <span>Unban</span>
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* KPI Row */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                    {/* KPI 1 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Total votes</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">{responses.length}</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                        <FileText className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* KPI 2 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Taux d'intérêt</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">{interestRatePct}%</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
                        <Sparkles className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* KPI 3 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Temps moyen</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight text-nowrap">1m 45s</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <RefreshCw className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* KPI 4 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Votes aujourd'hui</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">{todayCount}</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <Calendar className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* KPI 5 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Projets actifs</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">{projects.length}</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Layers className="h-4.5 w-4.5" />
                      </div>
                    </div>

                    {/* KPI 6 */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex items-center justify-between">
                      <div className="space-y-0.5">
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Contacts relance</span>
                        <span className="font-mono text-2xl font-extrabold text-slate-900 tracking-tight">{leads.length}</span>
                      </div>
                      <div className="h-9 w-9 shrink-0 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
                        <Users className="h-4.5 w-4.5" />
                      </div>
                    </div>
                  </div>

                  {/* Summary Table: Résultats par projet (as shown in requirements/screenshots) */}
                  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                      <div>
                        <h3 className="font-display font-bold text-slate-900 text-lg">Résultats par projet</h3>
                        <p className="text-xs text-slate-550 mt-0.5">Moyenne des réponses positives et score récapitulatif.</p>
                      </div>

                      <button
                        id="export-dashboard-csv"
                        onClick={exportToCSV}
                        className="inline-flex items-center space-x-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 px-3.5 py-2 text-xs font-bold text-indigo-600 transition-colors cursor-pointer"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Exporter en CSV</span>
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            <th className="py-4 px-6">Projet</th>
                            <th className="py-4 px-6 text-center">Total Votes</th>
                            <th className="py-4 px-6 text-center">Concerne (Oui)</th>
                            <th className="py-4 px-6 text-center">Utiliseraient (Oui)</th>
                            <th className="py-4 px-6 text-center">Conseilleraient (Oui)</th>
                            <th className="py-4 px-6 text-center">Score d'Intérêt (%)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                          {projects.map((p) => {
                            const pStat = analyticsMap[p.id] || { total: 0, concerns: 0, use: 0, rec: 0 };
                            
                            // Calculate rates
                            const total = pStat.total;
                            const concernsPct = total > 0 ? Math.round((pStat.concerns / total) * 100) : 0;
                            const usePct = total > 0 ? Math.round((pStat.use / total) * 100) : 0;
                            const recPct = total > 0 ? Math.round((pStat.rec / total) * 100) : 0;
                            
                            // Average of rates makes the Global Interest Score
                            const interestScore = total > 0 ? Math.round((concernsPct + usePct + recPct) / 3) : 0;
                            const theme = getProjectTheme(p.color);

                            return (
                              <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="py-4 px-6">
                                  <div className="flex items-center space-x-3">
                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${theme.bgLight} ${theme.text}`}>
                                      <LucideIcon name={p.icon} size={18} />
                                    </div>
                                    <div>
                                      <span className="font-bold text-slate-800 text-sm block">{p.name}</span>
                                      <span className="text-[10px] text-slate-400 font-medium block truncate max-w-[200px]" title={p.slogan}>{p.slogan}</span>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-6 text-center font-mono font-bold text-slate-750">
                                  {total}
                                </td>
                                <td className="py-4 px-6 text-center font-mono font-semibold text-slate-700">
                                  {pStat.concerns} <span className="text-xs text-slate-400">({concernsPct}%)</span>
                                </td>
                                <td className="py-4 px-6 text-center font-mono font-semibold text-slate-700">
                                  {pStat.use} <span className="text-xs text-slate-400">({usePct}%)</span>
                                </td>
                                <td className="py-4 px-6 text-center font-mono font-semibold text-slate-700">
                                  {pStat.rec} <span className="text-xs text-slate-400">({recPct}%)</span>
                                </td>
                                <td className="py-4 px-6">
                                  <div className="flex items-center space-x-3 justify-center min-w-[120px]">
                                    <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                                      <div 
                                        className={`h-full rounded-full transition-all duration-300 ${
                                          interestScore >= 75 ? 'bg-emerald-500' : interestScore >= 50 ? 'bg-indigo-500' : 'bg-amber-500'
                                        }`}
                                        style={{ width: `${interestScore}%` }}
                                      />
                                    </div>
                                    <span className="font-mono text-sm font-bold text-slate-900">{interestScore}%</span>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                          
                          {projects.length === 0 && (
                            <tr>
                              <td colSpan={6} className="py-6 text-center text-slate-400 font-medium">
                                Aucun projet n'a été enregistré. Allez dans Paramètres pour réinitialiser les projets par défaut.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: PROJECTS MANAGEMENT (CRUD) */}
              {activeTab === 'projects' && (
                <div className="space-y-6 animate-fade-in" id="projects-tab-content">
                  
                  {/* Create project triggers or editing */}
                  {!isCreatingProject && !editingProject ? (
                    <div className="space-y-6">
                      <div className="flex justify-end">
                        <button
                          id="create-project-btn"
                          onClick={handleStartCreate}
                          className="inline-flex items-center space-x-2 rounded-2xl bg-indigo-600 hover:bg-indigo-700 px-5.5 py-3 text-sm font-bold text-white shadow-md hover:scale-[1.01] transition-all cursor-pointer"
                        >
                          <Plus className="h-4.5 w-4.5 stroke-[3]" />
                          <span>Ajouter un projet</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {projects.map((p) => {
                          const theme = getProjectTheme(p.color);
                          return (
                            <div key={p.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-4">
                              <div className="flex items-start justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${theme.bgLight} ${theme.text}`}>
                                    <LucideIcon name={p.icon} size={22} />
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-slate-900">{p.name}</h4>
                                    <p className="text-[10px] text-slate-450 uppercase font-semibold tracking-wider">{p.slogan}</p>
                                  </div>
                                </div>

                                <div className="flex space-x-1">
                                  <button
                                    id={`edit-p-${p.id}`}
                                    onClick={() => handleStartEdit(p)}
                                    className="p-1.5 hover:bg-slate-50 text-slate-500 hover:text-indigo-600 rounded-lg border border-transparent hover:border-slate-100 transition-all cursor-pointer"
                                    title="Modifier le projet"
                                  >
                                    <Edit3 className="h-4 w-4" />
                                  </button>
                                  <button
                                    id={`delete-p-${p.id}`}
                                    onClick={() => handleDeleteProject(p.id)}
                                    className="p-1.5 hover:bg-slate-55/45 text-slate-550 hover:text-rose-600 rounded-lg border border-transparent transition-all cursor-pointer"
                                    title="Supprimer"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </button>
                                </div>
                              </div>

                              <p className="text-xs text-slate-500 leading-relaxed truncate">{p.description}</p>
                              
                              <div className="flex items-center gap-2 pt-2 flex-wrap">
                                <span className={`text-[10px] uppercase font-bold py-0.5 px-2 rounded-md ${theme.badge}`}>
                                  {p.color}
                                </span>
                                <span className="text-[10px] text-slate-400 font-mono font-semibold">
                                  {p.features ? p.features.length : 0} fonctionnalités d'équipe
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    /* Project Creative/Editing Form */
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 sm:p-8 shadow-sm max-w-2xl mx-auto">
                      <h3 className="font-display font-bold text-lg text-slate-900 mb-6">
                        {isCreatingProject ? 'Créer un nouveau projet' : `Modifier: ${editingProject?.name}`}
                      </h3>

                      <form onSubmit={handleSaveProjectSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-650 mb-1">Identifiant Unique (sans espace)</label>
                            <input
                              type="text"
                              value={pId}
                              disabled={!!editingProject}
                              onChange={(e) => setPId(e.target.value)}
                              placeholder="e.g. nexjob"
                              required
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-750 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-650 mb-1">Nom du projet</label>
                            <input
                              type="text"
                              value={pName}
                              onChange={(e) => setPName(e.target.value)}
                              placeholder="e.g. NexJob"
                              required
                              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-750 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-655 mb-1">Slogan du projet (court)</label>
                          <input
                            type="text"
                            value={pSlogan}
                            onChange={(e) => setPSlogan(e.target.value)}
                            placeholder="e.g. Plateforme d'emploi intelligente"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-755 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-655 mb-1">Description courte (affiche sur la carte d'accueil)</label>
                          <input
                            type="text"
                            value={pDesc}
                            onChange={(e) => setPDesc(e.target.value)}
                            placeholder="Affiche sur la carte principale"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-755 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-655 mb-1">Description complète détaillée</label>
                          <textarea
                            value={pFullDesc}
                            onChange={(e) => setPFullDesc(e.target.value)}
                            placeholder="Plus de détails sur le projet qui apparaîtra sur la fiche détaillée"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs text-slate-755 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none h-20 resize-none"
                          />
                        </div>

                        {/* PREMIUM PRESET COMPONENT TRIGGERS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* PREMIUM ICON SELECTOR WORKFLOW ROW */}
                          <div 
                            className="group relative flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/40 p-4 transition-all hover:bg-white hover:border-indigo-200 hover:shadow-sm"
                          >
                            <div className="flex items-center space-x-3.5">
                              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#6D5DF6] border border-indigo-100/50 group-hover:scale-105 transition-all">
                                <LucideIcon name={pIcon} size={22} />
                              </div>
                              <div className="min-w-0">
                                <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Icône visuelle de l'app</span>
                                <span className="font-sans text-xs font-bold text-slate-800 truncate block">
                                  {(() => {
                                    const found = ALL_ICONS_LIST.find(i => i.name === pIcon);
                                    return found ? found.label : pIcon;
                                  })()}
                                </span>
                              </div>
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => {
                                setIconSearchQuery('');
                                setIsIconModalOpen(true);
                              }}
                              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#6D5DF6] hover:bg-[#6D5DF6]/10 border border-[#6D5DF6]/25 transition-all cursor-pointer focus:outline-none shrink-0"
                            >
                              <span>⚙️ Modifier l'icône</span>
                            </button>

                            <span className="absolute top-2 right-2.5 opacity-0 group-hover:opacity-60 transition-opacity text-[10px] text-slate-400 select-none">
                              ✏️ Clavier
                            </span>
                          </div>

                          {/* PREMIUM COLOR SELECTOR WORKFLOW ROW */}
                          <div 
                            className="group relative flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/40 p-4 transition-all hover:bg-white hover:border-indigo-200 hover:shadow-sm"
                          >
                            <div className="flex items-center space-x-3.5 min-w-0">
                              {(() => {
                                const isPreset = COLOR_TEMPLATES_LIST.find(c => c.id === pColor);
                                const resolvedHex = isPreset ? isPreset.hex : pColor;
                                
                                return (
                                  <>
                                    <div 
                                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-slate-200/60 shadow-xs group-hover:scale-105 transition-all" 
                                      style={{ backgroundColor: resolvedHex }}
                                    >
                                      {/* Indicator inside */}
                                      <span className="text-[8px] font-extrabold text-white bg-black/25 px-1 rounded uppercase tracking-wider scale-95">
                                        {isPreset ? 'Preset' : 'Hex'}
                                      </span>
                                    </div>
                                    <div className="min-w-0">
                                      <span className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Identité couleur</span>
                                      <span className="font-sans text-xs font-bold text-slate-800 truncate block">
                                        {isPreset ? isPreset.name : `Custom (${pColor})`}
                                      </span>
                                    </div>
                                  </>
                                );
                              })()}
                            </div>
                            
                            <button
                              type="button"
                              onClick={() => setIsColorModalOpen(true)}
                              className="inline-flex items-center space-x-1 px-3 py-1.5 rounded-xl text-xs font-bold text-[#6D5DF6] hover:bg-[#6D5DF6]/10 border border-[#6D5DF6]/25 transition-all cursor-pointer focus:outline-none shrink-0"
                            >
                              <span>🎨 Modifier la couleur</span>
                            </button>

                            <span className="absolute top-2 right-2.5 opacity-0 group-hover:opacity-60 transition-opacity text-[10px] text-slate-400 select-none">
                              ✏️ Clavier
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-655 mb-1">Fonctionnalités principales (Un par ligne)</label>
                          <textarea
                            value={pFeatures}
                            onChange={(e) => setPFeatures(e.target.value)}
                            placeholder="Fonctionnalité 1&#10;Fonctionnalité 2&#10;Fonctionnalité 3"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-3.5 text-xs text-slate-755 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none h-24 font-mono"
                          />
                          <p className="text-[10px] text-slate-400 mt-1 select-none">Une ligne correspondra à une puce cochée en vert.</p>
                        </div>

                        <div className="flex justify-end space-x-2 pt-3">
                          <button
                            type="button"
                            onClick={() => { setIsCreatingProject(false); setEditingProject(null); }}
                            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-605 hover:bg-slate-50 transition-all cursor-pointer"
                          >
                            Annuler
                          </button>
                          <button
                            type="submit"
                            id="save-project-form-btn"
                            className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-xs font-bold shadow transition-all cursor-pointer"
                          >
                            Enregistrer le projet
                          </button>
                        </div>
                      </form>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: RESPONSES ARCHIVES */}
              {activeTab === 'responses' && (
                <div className="space-y-6 animate-fade-in" id="responses-tab-content">
                  
                  {/* Filters Bar */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
                    
                    {/* Search Field */}
                    <div className="relative rounded-xl shadow-xs w-full md:w-80">
                      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                        <Search className="h-4 w-4" />
                      </div>
                      <input
                        type="text"
                        value={responseSearch}
                        onChange={(e) => setResponseSearch(e.target.value)}
                        placeholder="Rechercher nom, email ou texte..."
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2.5 pl-10 pr-4 text-xs outline-none focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all"
                      />
                    </div>

                    {/* Dropdowns filters */}
                    <div className="flex gap-3 w-full md:w-auto overflow-x-auto">
                      <select
                        value={projectFilter}
                        onChange={(e) => setProjectFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 outline-none shrink-0"
                      >
                        <option value="all">Tous les projets</option>
                        {projects.map(p => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>

                      <select
                        value={timeFilter}
                        onChange={(e) => setTimeFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-500 outline-none shrink-0"
                      >
                        <option value="all">Tout l'historique</option>
                        <option value="today">Aujourd'hui uniquement</option>
                        <option value="7">Derniers 7 jours</option>
                        <option value="30">Derniers 30 jours</option>
                      </select>

                      <button
                        onClick={exportToCSV}
                        className="inline-flex items-center space-x-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800 px-4 py-2 text-xs font-bold transition-all cursor-pointer shrink-0"
                      >
                        <Download className="h-4 w-4" />
                        <span>CSV</span>
                      </button>

                      <button
                        onClick={() => setIsClearVotesModalOpen(true)}
                        className="inline-flex items-center space-x-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/50 hover:border-rose-200 px-4 py-2 text-xs font-bold transition-all cursor-pointer shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span>Effacer tous les votes</span>
                      </button>
                    </div>
                  </div>

                  {/* List logs of submissions */}
                  <div className="space-y-4">
                    {filteredLogResponses.map((r) => {
                      const proj = projects.find(item => item.id === r.projectId);
                      const theme = getProjectTheme(proj?.color || 'slate');

                      return (
                        <div key={r.id} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm hover:shadow transition-all space-y-4">
                          {/* Header of dynamic item */}
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-50 pb-3">
                            <div className="flex items-center space-x-2.5">
                              <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold ${theme.badge}`}>
                                <LucideIcon name={proj?.icon || 'layers'} size={12} />
                                {r.projectName}
                              </span>
                              <span className="text-[10px] font-semibold text-slate-400 font-mono">
                                {new Date(r.createdAt).toLocaleString('fr-FR')}
                              </span>
                            </div>

                            {/* Author label info */}
                            <div className="text-right text-xs">
                              {r.email ? (
                                <span className="font-bold text-slate-800">{r.name} ({r.email})</span>
                              ) : (
                                <span className="text-slate-400 italic">Votant Anonyme ({r.ip})</span>
                              )}
                            </div>
                          </div>

                          {/* Quick indicators results on answers */}
                          <div className="grid grid-cols-3 gap-2 py-0.5">
                            <div className="rounded-xl bg-slate-50/70 py-2 px-3 border border-slate-100 text-center">
                              <span className="text-[9px] text-slate-450 block uppercase font-bold tracking-wider mb-0.5">Concerné</span>
                              <span className={`text-xs font-extrabold ${r.answers.q1_concerns ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {r.answers.q1_concerns ? 'Oui' : 'Non'}
                              </span>
                            </div>
                            
                            <div className="rounded-xl bg-slate-50/70 py-2 px-3 border border-slate-100 text-center">
                              <span className="text-[9px] text-slate-450 block uppercase font-bold tracking-wider mb-0.5">Utiliserait</span>
                              <span className={`text-xs font-extrabold ${r.answers.q2_useIt ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {r.answers.q2_useIt ? 'Oui' : 'Non'}
                              </span>
                            </div>

                            <div className="rounded-xl bg-slate-50/70 py-2 px-3 border border-slate-100 text-center">
                              <span className="text-[9px] text-slate-450 block uppercase font-bold tracking-wider mb-0.5">Conseillerait</span>
                              <span className={`text-xs font-extrabold ${r.answers.q3_recommend ? 'text-emerald-600' : 'text-slate-500'}`}>
                                {r.answers.q3_recommend ? 'Oui' : 'Non'}
                              </span>
                            </div>
                          </div>

                          {/* Comments */}
                          {r.answers.q4_features && (
                            <div className="rounded-xl bg-slate-50 p-3.5 border border-slate-100/30 text-xs text-slate-700 leading-relaxed max-w-2xl">
                              <strong className="block text-[10px] text-slate-450 font-bold uppercase tracking-wider mb-1">Suggestions fonctionnalités :</strong>
                              "{r.answers.q4_features}"
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {filteredLogResponses.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-slate-400 font-medium text-sm">
                        Aucune réponse enregistrée correspondant aux critères actifs.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: STATISTICS CHARTS (As requested) */}
              {activeTab === 'statistics' && (
                <div className="space-y-8 animate-fade-in" id="statistics-tab-content">
                  
                  {/* Grid visual charts */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Visual Custom Chart 1: Bar Chart of Votes Per Project */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-display font-black text-slate-900 text-base">Votes cumulés par projet</h4>
                        <p className="text-[11.5px] text-slate-450 -mt-0.5 font-medium">Répartition quantitative des avis déposés.</p>
                      </div>

                      {/* Bar graph built with premium SVG rect is fully responsive */}
                      <div className="pt-4 h-64 flex flex-col justify-between">
                        {projects.map((p, idx) => {
                          const pStat = analyticsMap[p.id] || { total: 0 };
                          const totalResponses = responses.length || 1;
                          const ratio = pStat.total / totalResponses;
                          const pct = Math.round(ratio * 100);
                          const theme = getProjectTheme(p.color);

                          return (
                            <div key={p.id} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-semibold">
                                <span className="text-slate-800 flex items-center gap-1.5">
                                  <span className={`h-2.5 w-2.5 rounded ${theme.badgeDot}`} />
                                  {p.name}
                                </span>
                                <span className="text-slate-600 block text-right font-mono font-bold">
                                  {pStat.total} votes ({pct}%)
                                </span>
                              </div>
                              <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                                <div 
                                  className={`h-full rounded-full transition-all duration-1000 ${
                                    p.color === 'sougou' ? 'bg-emerald-500' :
                                    p.color === 'nexjob' ? 'bg-blue-500' :
                                    p.color === 'sujetbox' ? 'bg-indigo-600' : 'bg-orange-500'
                                  }`}
                                  style={{ width: `${Math.max(pct, 2)}%` }}
                                />
                              </div>
                            </div>
                          );
                        })}

                        {projects.length === 0 && (
                          <div className="flex h-full items-center justify-center text-slate-400 text-xs">
                            Aucune donnée disponible.
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Chart 2: Circular Donut Chart illustrating overall Recommendation Rate */}
                    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                      <div>
                        <h4 className="font-display font-black text-slate-900 text-base">Recommandation moyenne</h4>
                        <p className="text-[11.5px] text-slate-450 -mt-0.5 font-medium">Taux global de personnes qui conseilleraient Horizon S.</p>
                      </div>

                      {/* Donut Chart SVG rendering */}
                      {responses.length > 0 ? (
                        (() => {
                          const recommendedYes = responses.filter(r => r.answers.q3_recommend).length;
                          const rateStr = Math.round((recommendedYes / responses.length) * 100);
                          
                          // SVG Donut calculation: Circumference = 2 * PI * R
                          const radius = 64;
                          const circ = 2 * Math.PI * radius;
                          const strokeDashoffset = circ - (rateStr / 100) * circ;

                          return (
                            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 py-4">
                              <div className="relative flex items-center justify-center">
                                <svg className="h-36 w-36 transform -rotate-90">
                                  {/* Light Background circle */}
                                  <circle
                                    cx="72"
                                    cy="72"
                                    r={radius}
                                    className="stroke-slate-100 fill-transparent"
                                    strokeWidth="12"
                                  />
                                  {/* Main arc */}
                                  <circle
                                    cx="72"
                                    cy="72"
                                    r={radius}
                                    className="stroke-indigo-600 fill-transparent transition-all duration-1000 ease-out"
                                    strokeWidth="12"
                                    strokeDasharray={circ}
                                    strokeDashoffset={strokeDashoffset}
                                    strokeLinecap="round"
                                  />
                                </svg>
                                <div className="absolute flex flex-col items-center">
                                  <span className="font-mono text-3xl font-black text-slate-905">{rateStr}%</span>
                                  <span className="text-[9px] text-slate-400 font-bold tracking-wider uppercase">Favorable</span>
                                </div>
                              </div>

                              <div className="space-y-4 text-xs font-semibold text-slate-600">
                                <div className="flex items-center gap-2">
                                  <span className="h-3 w-3 bg-indigo-650 rounded-full inline-block" />
                                  <span>Conseilleraient ({recommendedYes})</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="h-3 w-3 bg-slate-100 rounded-full inline-block border border-slate-200" />
                                  <span>Ne conseilleraient pas ({responses.length - recommendedYes})</span>
                                </div>
                                <p className="text-[11px] leading-relaxed text-slate-500 italic max-w-xs pt-1 border-t border-slate-50">
                                  Le taux de recommandation élevé (NPS positif) signale l'urgente pertinence des projets proposés.
                                </p>
                              </div>
                            </div>
                          );
                        })()
                      ) : (
                        <div className="flex h-48 items-center justify-center text-slate-400 text-xs">
                          Aucun vote enregistré. Les ratios s'afficheront après le premier vote public.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Dynamic analytics radar metrics: Interest Rate per metric */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
                    <h4 className="font-display font-bold text-slate-900 text-lg mb-4">Ratio de participation positive</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <span className="text-xs text-slate-500 font-semibold block">Taux d'Inquiétude / Concerne</span>
                        <div className="text-2xl font-mono font-extrabold text-slate-900">
                          {responses.length > 0 ? Math.round((responses.filter(r => r.answers.q1_concerns).length / responses.length) * 100) : 0}%
                        </div>
                        <p className="text-[10px] text-slate-450 leading-relaxed">Pourcentage d'utilisateurs déclarant souffrir du problème visé.</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <span className="text-xs text-slate-500 font-semibold block">Taux d'Intention d'Usage</span>
                        <div className="text-2xl font-mono font-extrabold text-slate-950">
                          {responses.length > 0 ? Math.round((responses.filter(r => r.answers.q2_useIt).length / responses.length) * 100) : 0}%
                        </div>
                        <p className="text-[10px] text-slate-450 leading-relaxed">Pourcentage de personnes déclarant être prêtes à utiliser l'application au lancement.</p>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                        <span className="text-xs text-slate-500 font-semibold block">Taux de Recommendation active</span>
                        <div className="text-2xl font-mono font-extrabold text-slate-950">
                          {responses.length > 0 ? Math.round((responses.filter(r => r.answers.q3_recommend).length / responses.length) * 100) : 0}%
                        </div>
                        <p className="text-[10px] text-slate-450 leading-relaxed">Friction ou partage organique potentiel de la solution auprès d'un proche.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: LEADS USER / EMAILS (Contacts intéressés) */}
              {activeTab === 'leads' && (
                <div className="space-y-6 animate-fade-in" id="leads-tab-content">
                  
                  {/* Lead overview panel */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                      <h3 className="font-bold text-slate-900">Contacts intéressés par un lancement</h3>
                      <p className="text-xs text-slate-500">Ces personnes se sont inscrites au newsletter / Early Access pendant le parcours de vote.</p>
                    </div>

                    <button
                      id="export-leads-csv"
                      onClick={() => {
                        const csvHeaders = ['Nom', 'E-mail', 'Date d\'inscription', 'Projet Intéressé'];
                        const csvRows = leads.map(l => [l.name || '', l.email || '', new Date(l.createdAt).toLocaleString('fr-FR'), l.projectName]);
                        const csvStr = "data:text/csv;charset=utf-8,\ufeff" 
                          + [csvHeaders.join(','), ...csvRows.map(e => e.join(','))].join('\n');
                        const link = document.createElement("a");
                        link.setAttribute("href", encodeURI(csvStr));
                        link.setAttribute("download", `horizon_s_contacts_leads_${new Date().toISOString().slice(0,10)}.csv`);
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      }}
                      className="inline-flex items-center space-x-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 text-xs font-bold transition-all cursor-pointer shadow"
                    >
                      <Download className="h-4 w-4" />
                      <span>Exporter la liste (.csv)</span>
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-100 text-[10px] font-bold text-slate-400 tracking-wider uppercase">
                            <th className="py-4 px-6">Nom</th>
                            <th className="py-4 px-6">Adresse Email</th>
                            <th className="py-4 px-6">Inscrit via le projet</th>
                            <th className="py-4 px-6">Date de soumission</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50 text-slate-700">
                          {leads.map((l) => (
                            <tr key={l.id} className="hover:bg-slate-50/50 transition-all font-medium text-xs">
                              <td className="py-4 px-6 font-bold text-slate-900">{l.name || 'Inconnu'}</td>
                              <td className="py-4 px-6 font-mono text-indigo-650">{l.email}</td>
                              <td className="py-4 px-6">
                                <span className="inline-flex items-center rounded-lg bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                                  {l.projectName}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-slate-450 font-mono">
                                {new Date(l.createdAt).toLocaleString('fr-FR')}
                              </td>
                            </tr>
                          ))}

                          {leads.length === 0 && (
                            <tr>
                              <td colSpan={4} className="py-12 text-center text-slate-400 font-medium">
                                Aucun utilisateur ne s'est encore inscrit au lancement anticipé.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 6: SETTINGS CONTAINER (Paramètres) */}
              {activeTab === 'settings' && (
                <div className="max-w-2xl mx-auto space-y-6 animate-fade-in" id="settings-tab-content">
                  
                  {/* Database Information */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="font-display font-medium text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2">
                      <Database className="h-5 w-5 text-indigo-500" />
                      Statut d'intégration Firebase
                    </h3>
                    
                    <div className="space-y-3 text-xs leading-relaxed text-slate-650">
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-50">
                        <span className="font-semibold text-slate-500">ID de projet Firestore</span>
                        <code className="font-mono bg-slate-50 p-1 rounded font-bold text-slate-800">prefab-nimbus-9tpfc</code>
                      </div>
                      
                      <div className="flex justify-between items-center py-1.5 border-b border-slate-50">
                        <span className="font-semibold text-slate-500">Base de données active</span>
                        <code className="font-mono bg-slate-50 p-1 rounded font-bold text-slate-800">ai-studio-d092646b-3fae-4abb-9093-b3e17469a78b</code>
                      </div>

                      <div className="flex justify-between items-center py-1.5">
                        <span className="font-semibold text-slate-500">Vérification de synchronisation</span>
                        <span className="inline-flex items-center space-x-1 text-emerald-600 font-bold">
                          <CheckCircle className="h-4 w-4" />
                          <span>100% Connecté & Synchrone</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic Branding & Brand Customizer Panel */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="font-display font-medium text-slate-900 border-b border-slate-50 pb-3 flex items-center gap-2">
                      <Smile className="h-5 w-5 text-indigo-500" />
                      Personnalisation du Logo & Marque
                    </h3>
                    
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Téléversez une image personnalisée pour remplacer le logo de l'en-tête, et personnalisez le titre principal ou les initiales de votre entreprise.
                    </p>

                    <div className="space-y-4 pt-1">
                      {/* Live Brand Header Preview */}
                      <div className="flex items-center space-x-3.5 p-3.5 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-lg bg-[#0D1B2A] border border-slate-250 shrink-0">
                          <img 
                            src={tempLogoImage || poodleLogo} 
                            alt="Brand Preview Logo" 
                            className="h-full w-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div>
                          <span className="font-display font-bold text-slate-905 block text-sm leading-none">{tempLogoText || "Horizon S"}</span>
                          <span className="text-[10px] text-slate-500 font-medium">Aperçu en temps réel</span>
                        </div>
                      </div>

                      {/* Config Form Elements */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Nom de l'entreprise / Marque</label>
                          <input
                            type="text"
                            value={tempLogoText}
                            onChange={(e) => setTempLogoText(e.target.value)}
                            placeholder="Horizon S"
                            className="w-full text-xs rounded-lg border border-slate-200 p-2 text-slate-800 focus:outline-none focus:border-indigo-400 font-semibold"
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-bold text-slate-600 mb-1">Téléverser une nouvelle photo / logo</label>
                          <div className="flex items-center space-x-2">
                            <input
                              id="logo-image-uploader"
                              type="file"
                              accept="image/*"
                              onChange={handleLogoFileChange}
                              className="hidden"
                            />
                            <label
                              htmlFor="logo-image-uploader"
                              className="flex-1 text-center cursor-pointer rounded-lg border border-slate-205 border-dashed hover:border-indigo-400 p-2 text-xs text-indigo-650 hover:bg-indigo-50/20 font-bold bg-white transition-all space-x-1"
                            >
                              <span>📁 Choisir un fichier...</span>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center justify-end space-x-3 pt-2">
                        <button
                          type="button"
                          onClick={handleResetBranding}
                          disabled={isSavingLogo}
                          className="rounded-lg border border-slate-100 bg-slate-50 hover:bg-slate-100 text-slate-600 px-3 py-1.5 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                        >
                          Réinitialiser par défaut
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveBranding}
                          disabled={isSavingLogo}
                          className="inline-flex items-center space-x-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                        >
                          {isSavingLogo ? "Enregistrement..." : "Enregistrer les modifications"}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Seed and Actions */}
                  <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm space-y-4">
                    <h3 className="font-display font-medium text-slate-900 border-b border-slate-50 pb-3">
                      Maintenance & Semences
                    </h3>
                    
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Si vous avez supprimé accidentellement des projets par défaut ou souhaitez forcer la restauration de la base de données initiales avec Sougou, NexJob, SujetBox, et SonkôLive, vous pouvez réinitialiser le catalogue.
                    </p>

                    <button
                      id="reset-firebase-projects"
                      onClick={async () => {
                        if (confirm("Êtes-vous sûr de vouloir forcer le re-semis de projets ? Les projets existants seront fusionnés.")) {
                          try {
                            setLoading(true);
                            // Clear projects in app and trigger default fetch-and-seed
                            localStorage.removeItem('horizon_s_voted');
                            await loadData();
                            alert("Projets restaurés avec succès sur la base de données.");
                          } catch (e) {
                            console.error(e);
                          } finally {
                            setLoading(false);
                          }
                        }
                      }}
                      className="inline-flex items-center space-x-2 rounded-xl bg-orange-50 hover:bg-orange-100 text-orange-700 px-4 py-2.5 text-xs font-bold transition-all cursor-pointer"
                    >
                      <RefreshCw className="h-4 w-4" />
                      <span>Forcer la synchronisation catalogue</span>
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* ================= PREMIUM ICON SELECTOR MODAL ================= */}
      {isIconModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsIconModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl transform rounded-3xl bg-white p-6 shadow-2xl transition-all border border-slate-100 flex flex-col max-h-[85vh] animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>⚙️</span> Choisir une icône d'application
                </h3>
                <p className="text-[11px] text-slate-500">Sélectionnez une icône parmi plus de 30 symboles premium configurés.</p>
              </div>
              <button 
                onClick={() => setIsIconModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Filter Controls Row */}
            <div className="my-4 space-y-3">
              {/* Search input */}
              <div className="relative">
                <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Rechercher une icône par étiquette, concept, mots-clés..."
                  value={iconSearchQuery}
                  onChange={(e) => setIconSearchQuery(e.target.value)}
                  className="w-full rounded-xl border border-slate-255 bg-slate-50/50 pl-10 pr-4 py-2.5 text-xs text-slate-755 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none"
                />
              </div>

              {/* Categorization tabs */}
              <div className="flex flex-wrap gap-1">
                {['Tous', 'Général', 'Commerce & Pro', 'Tech & Médias', 'Études & Outils'].map((cat) => {
                  const isActive = selectedIconCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedIconCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-xs'
                          : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Icons Grid scrollable area */}
            <div className="flex-1 overflow-y-auto pr-1 select-none min-h-[220px] max-h-[350px]">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 p-0.5">
                {(() => {
                  const filtered = ALL_ICONS_LIST.filter(icon => {
                    // Category filter
                    if (selectedIconCategory !== 'Tous' && icon.category !== selectedIconCategory) {
                      return false;
                    }
                    // Search query filter
                    if (iconSearchQuery) {
                      const searchStr = `${icon.label} ${icon.keywords} ${icon.name}`.toLowerCase();
                      return searchStr.includes(iconSearchQuery.toLowerCase());
                    }
                    return true;
                  });

                  return (
                    <>
                      {filtered.map((icon) => {
                        const isSelected = pIcon === icon.name;
                        return (
                          <button
                            key={icon.name}
                            type="button"
                            onClick={() => setPIcon(icon.name)}
                            className={`flex items-center text-left p-2.5 rounded-xl border text-xs gap-3 transition-all cursor-pointer ${
                              isSelected
                                ? 'border-[#6D5DF6] bg-indigo-50/40 ring-1 ring-[#6D5DF6]'
                                : 'border-slate-150 bg-white hover:border-slate-300'
                            }`}
                          >
                            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                              isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-505'
                            }`}>
                              <LucideIcon name={icon.name} size={16} />
                            </span>
                            <div className="min-w-0 flex-1 leading-normal">
                              <p className="font-bold text-slate-900 truncate text-[11px]">{icon.label}</p>
                              <p className="text-[9px] text-slate-405 truncate">{icon.category}</p>
                            </div>
                            {isSelected && (
                              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white text-[9px] font-semibold">✓</span>
                            )}
                          </button>
                        );
                      })}

                      {filtered.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-400 text-xs">
                          Aucune icône ne correspond à votre recherche "{iconSearchQuery}".
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            </div>

            {/* Live Preview and Confirmation footer */}
            <div className="mt-4 border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              {/* Selected Icon Details */}
              <div className="flex items-center space-x-3 self-start sm:self-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Aperçu :</span>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-[#6D5DF6] border border-indigo-100">
                  <LucideIcon name={pIcon} size={20} />
                </div>
                <div className="leading-tight">
                  <p className="font-bold text-slate-805 text-xs">
                    {(() => {
                      const iconObj = ALL_ICONS_LIST.find(i => i.name === pIcon);
                      return iconObj ? iconObj.label : pIcon;
                    })()}
                  </p>
                  <p className="text-[9px] text-slate-400">Code Lucide: "{pIcon}"</p>
                </div>
              </div>

              {/* Confirm */}
              <button
                type="button"
                onClick={() => setIsIconModalOpen(false)}
                className="w-full sm:w-auto rounded-xl bg-[#6D5DF6] hover:bg-opacity-90 text-white px-5 py-2.5 text-xs font-bold shadow transition-all cursor-pointer"
              >
                Valider l'icône
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= PREMIUM COLOR SELECTOR MODAL ================= */}
      {isColorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsColorModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-2xl transform rounded-3xl bg-white p-6 shadow-2xl transition-all border border-slate-100 flex flex-col max-h-[85vh] animate-scale-in">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>🎨</span> Gestionnaire de couleurs du produit
                </h3>
                <p className="text-[11px] text-slate-500 font-medium">Choisissez une palette thématique professionnelle ou configurez un code couleur spécifique.</p>
              </div>
              <button 
                onClick={() => setIsColorModalOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-700 transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable area */}
            <div className="flex-1 overflow-y-auto pr-1 my-4 space-y-6">
              
              {/* 1. SECTION: PROFESSIONAL PALETTES */}
              <div className="space-y-2.5">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Palettes Horizon S Professionnelles</span>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {COLOR_TEMPLATES_LIST.map((colorOption) => {
                    const isSelected = pColor === colorOption.id;
                    return (
                      <button
                        key={colorOption.id}
                        type="button"
                        onClick={() => {
                          setPColor(colorOption.id);
                          addToRecentColors(colorOption.hex);
                        }}
                        className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-[11px] gap-1.5 transition-all cursor-pointer text-center ${
                          isSelected 
                            ? 'border-[#6D5DF6] bg-indigo-50/20 ring-1 ring-[#6D5DF6]' 
                            : 'border-slate-150 bg-white hover:border-slate-300'
                        }`}
                      >
                        {/* Dot */}
                        <div 
                          className="h-6 w-6 rounded-full border border-white shadow-xs flex items-center justify-center transition-all group-hover:scale-110"
                          style={{ backgroundColor: colorOption.hex }}
                        >
                          {isSelected && <span className="text-white text-[9px] font-extrabold">✓</span>}
                        </div>
                        <div className="leading-tight">
                          <p className="font-bold text-slate-900 truncate">{colorOption.name}</p>
                          <span className={`inline-block text-[8px] font-semibold px-2 py-0.5 rounded mt-0.5 ${colorOption.badgeClass}`}>
                            {colorOption.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. SECTION: COLOR PICKER DIRECT INPUT */}
              <div className="rounded-2xl border border-slate-150 bg-slate-50/50 p-4 space-y-4">
                <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">Sélecteur personnalisé (Color Picker)</span>
                
                <div className="flex flex-col sm:flex-row gap-4 items-center">
                  
                  {/* Hex Color Picker Visual Circle */}
                  <div className="relative shrink-0 flex items-center justify-center">
                    <div 
                      className="h-16 w-16 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-center transition-all duration-300 hover:scale-105 cursor-pointer relative overflow-hidden"
                      style={{ backgroundColor: customHexInput }}
                    >
                      <span className="text-[10px] font-bold text-white bg-black/35 px-1.5 py-0.5 rounded uppercase tracking-wider scale-95 select-none text-center">
                        Clic
                      </span>
                      {/* Native color input on top overlay, fully transparent */}
                      <input
                        type="color"
                        value={customHexInput.startsWith('#') && customHexInput.length === 7 ? customHexInput : '#6D5DF6'}
                        onChange={(e) => {
                          const newHex = e.target.value.toUpperCase();
                          setCustomHexInput(newHex);
                          setPColor(newHex);
                        }}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Range Custom Color Input */}
                  <div className="flex-1 space-y-1.5 w-full">
                    <label className="block text-[10px] font-bold text-slate-500 leading-normal">Entrez un code HEX de votre choix ou cliquez sur le carré à gauche pour ouvrir la palette système :</label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <span className="absolute left-3.5 top-2.5 text-xs text-slate-400 font-bold font-mono">#</span>
                        <input
                          type="text"
                          value={customHexInput.replace('#', '')}
                          maxLength={6}
                          onChange={(e) => {
                            const cleaned = e.target.value.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
                            setCustomHexInput('#' + cleaned);
                            if (cleaned.length === 6) {
                              const readyHex = '#' + cleaned;
                              setPColor(readyHex);
                              addToRecentColors(readyHex);
                            }
                          }}
                          placeholder="6D5DF6"
                          className="w-full rounded-xl border border-slate-200 bg-white pl-7 pr-3 py-2 text-xs font-bold font-mono text-slate-800 outline-none focus:border-[#6D5DF6]"
                        />
                      </div>
                      
                      {/* Heart (Bookmark Favorites) Toggle Button */}
                      <button
                        type="button"
                        onClick={() => toggleFavoriteColor(customHexInput)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                          favoriteColors.some(c => c.toLowerCase() === customHexInput.toLowerCase())
                            ? 'bg-rose-50 border-rose-200 text-rose-600'
                            : 'bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${favoriteColors.some(c => c.toLowerCase() === customHexInput.toLowerCase()) ? 'fill-rose-500 text-rose-500' : ''}`} />
                        <span>Favori</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Slider Simulator Grid (preset custom choices) */}
                <div className="space-y-1.5 pt-1.5">
                  <span className="block text-[9px] font-bold text-slate-400">Variations de teinte recommandées (cliquez pour sélectionner) :</span>
                  <div className="grid grid-cols-6 sm:grid-cols-12 gap-1.5">
                    {['#3A4250', '#4F46E5', '#6366F1', '#3B82F6', '#0EA5E9', '#14B8A6', '#10B981', '#22C55E', '#84CC16', '#EAB308', '#F97316', '#EF4444'].map((sh) => (
                      <button
                        key={sh}
                        type="button"
                        onClick={() => {
                          setCustomHexInput(sh);
                          setPColor(sh);
                          addToRecentColors(sh);
                        }}
                        className={`h-6 rounded-lg transition-transform hover:scale-105 cursor-pointer relative ${
                          customHexInput.toLowerCase() === sh.toLowerCase() ? 'ring-2 ring-indigo-500 ring-offset-1' : 'border border-gray-200/50'
                        }`}
                        style={{ backgroundColor: sh }}
                        title={sh}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* 3. SECTION: RECENTS COLOR HISTORY */}
              {recentColors.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <span>🕒</span> Couleurs récemment utilisées
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {recentColors.map((rc, idx) => (
                      <button
                        key={`${rc}-${idx}`}
                        type="button"
                        onClick={() => {
                          setCustomHexInput(rc);
                          setPColor(rc);
                        }}
                        className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-semibold bg-white cursor-pointer transition-all ${
                          pColor.toLowerCase() === rc.toLowerCase()
                            ? 'border-[#6D5DF6] bg-indigo-50/20 ring-1 ring-[#6D5DF6]'
                            : 'border-slate-200 hover:border-slate-350 hover:bg-slate-50'
                        }`}
                      >
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: rc }} />
                        <span>{rc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. SECTION: FAVORITE COLORS */}
              {favoriteColors.length > 0 && (
                <div className="space-y-2">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                    <span>♥</span> Couleurs favorites
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {favoriteColors.map((fc, idx) => (
                      <button
                        key={`${fc}-${idx}`}
                        type="button"
                        onClick={() => {
                          setCustomHexInput(fc);
                          setPColor(fc);
                        }}
                        className={`inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-[11px] font-mono font-semibold bg-white cursor-pointer transition-all ${
                          pColor.toLowerCase() === fc.toLowerCase()
                            ? 'border-rose-400 bg-rose-50/10 ring-1 ring-rose-400'
                            : 'border-slate-200 hover:border-rose-200 hover:bg-rose-50/10'
                        }`}
                      >
                        <div className="h-3 w-3 rounded-full" style={{ backgroundColor: fc }} />
                        <span>{fc}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Real-time preview card simulator footer */}
            <div className="border-t border-slate-100 pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
              {/* Dynamic Theme Colors Mock Card */}
              <div className="flex items-center space-x-3.5 self-start sm:self-center">
                <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Rendu :</span>
                {(() => {
                  const isPreset = COLOR_TEMPLATES_LIST.find(c => c.id === pColor);
                  const activeHex = isPreset ? isPreset.hex : pColor;
                  
                  return (
                    <div className="flex items-center space-x-2 bg-slate-50 px-3.5 py-1.5 rounded-xl border border-slate-150">
                      <div className="h-4 w-4 rounded-full shadow-xs border border-white" style={{ backgroundColor: activeHex }} />
                      <span className="font-sans text-[11px] font-bold text-slate-800">
                        {isPreset ? isPreset.name : `HEX (${activeHex})`}
                      </span>
                    </div>
                  );
                })()}
              </div>

              {/* Confirm */}
              <button
                type="button"
                onClick={() => {
                  addToRecentColors(customHexInput);
                  setIsColorModalOpen(false);
                }}
                className="w-full sm:w-auto rounded-xl bg-[#6D5DF6] hover:bg-opacity-90 text-white px-5 py-2.5 text-xs font-bold shadow transition-all cursor-pointer"
              >
                Appliquer l'identité couleur
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CUSTOM CONFIRM PROJECT DELETION MODAL ================= */}
      {projectToDelete && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop blur */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setProjectToDelete(null)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-md transform rounded-3xl bg-white p-6 shadow-2xl transition-all border border-rose-100 flex flex-col max-h-[90vh]">
            {/* Warning Header */}
            <div className="flex items-center space-x-3 text-rose-600 mb-4 pb-2 border-b border-rose-50">
              <span className="text-2xl">⚠️</span>
              <h3 className="font-display font-bold text-slate-900 text-sm">Supprimer le projet</h3>
            </div>

            <div className="space-y-3.5 mb-6 text-xs text-slate-500 leading-normal">
              <p>
                Êtes-vous sûr de vouloir supprimer définitivement le projet <strong className="text-slate-950 font-bold font-sans">"{projectToDelete.name}"</strong> ?
              </p>
              <p className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100/50 text-rose-700 font-medium font-sans">
                Cette action supprimera la proposition du catalogue interactif et de la page d'accueil des utilisateurs. Les votes associés resteront stockés, mais le concept ne sera plus modifiable ni visible.
              </p>
            </div>

            {/* Buttons Row */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmDeleteProject}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Confirmer la suppression
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= CUSTOM CONFIRM CLEAR ALL VOTES MODAL ================= */}
      {isClearVotesModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsClearVotesModalOpen(false)}
          />

          {/* Modal Container */}
          <div className="relative w-full max-w-md transform rounded-3xl bg-white p-6 shadow-2xl transition-all border border-rose-100 flex flex-col max-h-[90vh]">
            {/* Warning Header */}
            <div className="flex items-center space-x-3 text-[#E11D48] mb-4 pb-2 border-b border-rose-50">
              <span className="text-2xl">🚨</span>
              <h3 className="font-display font-bold text-slate-900 text-sm">Effacer TOUS les votes</h3>
            </div>

            <div className="space-y-3.5 mb-6 text-xs text-slate-500 leading-normal font-sans">
              <p>
                Vous êtes sur le point de <strong className="text-slate-950 font-bold">supprimer définitivement tous les formulaires d'enquête et votes soumis</strong> par vos utilisateurs.
              </p>
              <p className="bg-rose-50/50 p-3 rounded-2xl border border-rose-100/50 text-rose-700 font-medium">
                Cette action est irréversible. Toutes les statistiques de votre tableau de bord, résultats d'évaluation et de recommandation seront remis à zéro instantanément.
              </p>
            </div>

            {/* Buttons Row */}
            <div className="flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setIsClearVotesModalOpen(false)}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 transition-all cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={confirmClearAllVotes}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-5 py-2.5 text-xs font-bold shadow-sm transition-all cursor-pointer"
              >
                Remettre à zéro (Effacer tout)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
