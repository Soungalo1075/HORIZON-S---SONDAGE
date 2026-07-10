import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  MapPin, 
  ChevronRight, 
  CheckCircle, 
  Share2, 
  Layers, 
  ArrowRight,
  Lightbulb,
  Smile,
  Globe,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project } from './types';
import { getProjects, getSurveyResponses, checkIfIpBlocked, auth, getLogoConfig } from './lib/firebase';
import Navbar from './components/Navbar';
import ProjectCard from './components/ProjectCard';
import ProjectDetailModal from './components/ProjectDetailModal';
import SurveyWizard from './components/SurveyWizard';
import AboutModal from './components/AboutModal';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Dynamic Branding State
  const [logoImage, setLogoImage] = useState<string>(localStorage.getItem('hs_branding_logo_image') || '');
  const [logoText, setLogoText] = useState<string>(localStorage.getItem('hs_branding_logo_text') || 'Horizon S');

  // Load logo details on mount
  useEffect(() => {
    const fetchLogo = async () => {
      try {
        const config = await getLogoConfig();
        if (config) {
          setLogoImage(config.logoImage);
          setLogoText(config.logoText);
        }
      } catch (err) {
        console.error("Failed to load custom branding:", err);
      }
    };
    fetchLogo();
  }, []);

  // Navigation Routing States
  const [projects, setProjects] = useState<Project[]>(() => {
    const cached = localStorage.getItem('hs_cached_projects');
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // ignore
      }
    }
    return [];
  });
  const [loading, setLoading] = useState<boolean>(() => {
    const cached = localStorage.getItem('hs_cached_projects');
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.length > 0) {
          return false; // If we have cached projects, we do not block the UI with a full page loader!
        }
      } catch (e) {
        // ignore
      }
    }
    return true;
  });
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [surveyActiveProject, setSurveyActiveProject] = useState<Project | null>(null);
  const [isAdminViewActive, setIsAdminViewActive] = useState<boolean>(false);
  const [aboutModalTab, setAboutModalTab] = useState<'vision' | 'sondage' | null>(null);
  
  // Real-time metrics
  const [totalVotes, setTotalVotes] = useState<number>(() => {
    const cached = localStorage.getItem('hs_cached_total_votes');
    return cached ? Number(cached) : 12;
  });
  const [interestRate, setInterestRate] = useState<number>(() => {
    const cached = localStorage.getItem('hs_cached_interest_rate');
    return cached ? Number(cached) : 84.5;
  });
  
  // High Impact Floating Success Notification state
  const [showSubmissionSuccess, setShowSubmissionSuccess] = useState<boolean>(false);

  // Advanced Security & Live Ban firewall states
  const [isBanned, setIsBanned] = useState<boolean>(false);
  const [userIp, setUserIp] = useState<string>('Détection...');

  // Ensure the administrator's email is never blocked or banned anywhere and can auto-exempt themselves
  useEffect(() => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      if (user && user.email && user.email.toLowerCase() === 'soungalod569@gmail.com') {
        setIsBanned(false);
        localStorage.removeItem('block_indicator_state');
        // Retrieve current IP to securely exempt it on server
        try {
          const res = await fetch('/api/get-ip');
          if (res.ok) {
            const data = await res.json();
            const clientIp = data.ip;
            if (clientIp) {
              await fetch('/api/security/exempt-ip', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: user.email, ip: clientIp })
              });
              console.log("[FIREWALL BYPASS ACTIVE] Admin IP auto-exempted successfully.");
            }
          }
        } catch (e) {
          console.error("Auto-exemption call failed:", e);
        }
      }
    });
    return () => unsub();
  }, []);

  // Block status and IP baseline fetch check on mount and before loading projects
  useEffect(() => {
    const runSecurityCheck = async () => {
      try {
        localStorage.removeItem('block_indicator_state');
        setIsBanned(false);
        const res = await fetch('/api/get-ip');
        if (res.ok) {
          const data = await res.json();
          const clientIp = data.ip || '127.0.0.1';
          setUserIp(clientIp);
        }
      } catch (err) {
        console.error("Baseline firewall verification skipped:", err);
      }
    };

    runSecurityCheck();
  }, []);

  // Banning system and active lockouts have been permanently disabled to prevent developer lockout.
  // Standard load catalogue operations proceed smoothly.

  // Load projects from database
  const loadProjectsCatalogue = async () => {
    if (isBanned) return;
    try {
      if (projects.length === 0) {
        setLoading(true);
      }
      const catalogue = await getProjects();
      setProjects(catalogue);
      localStorage.setItem('hs_cached_projects', JSON.stringify(catalogue));
      
      // Fetch responses and stats in the background so it doesn't block the UI rendering
      getSurveyResponses().then(responses => {
        if (responses && responses.length > 0) {
          const votes = responses.length;
          setTotalVotes(votes);
          localStorage.setItem('hs_cached_total_votes', String(votes));
          
          const yesUseCount = responses.filter(r => r.answers?.q2_useIt === true).length;
          const rate = Math.round((yesUseCount / responses.length) * 100);
          const finalRate = rate || 85;
          setInterestRate(finalRate);
          localStorage.setItem('hs_cached_interest_rate', String(finalRate));
        } else {
          setTotalVotes(0);
          setInterestRate(0);
          localStorage.setItem('hs_cached_total_votes', '0');
          localStorage.setItem('hs_cached_interest_rate', '0');
        }
      }).catch(err => {
        console.error("Could not fetch survey responses for stats", err);
      });
    } catch (e) {
      console.error("Could not sync catalogue with Firestore", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjectsCatalogue();
  }, []);

  const handleStartSurvey = (p: Project) => {
    setSelectedProject(null);
    setSurveyActiveProject(p);
    // Smooth scroll to top of page
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSurveySuccessSubmit = () => {
    setSurveyActiveProject(null);
    setShowSubmissionSuccess(true);
    // Reload projects state to dynamically recount stats if needed
    loadProjectsCatalogue();
    // Auto clear success pane after 5 seconds
    setTimeout(() => {
      setShowSubmissionSuccess(false);
    }, 6000);
  };

  // ---------------- BANNED ACCES CONTROL SCREEN ----------------
  if (isBanned) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center p-6 bg-slate-950 font-mono select-none" id="global-blocked-shield-screen">
        <div className="w-full max-w-lg rounded-3xl border border-rose-900 bg-slate-900 p-8 sm:p-10 shadow-2xl space-y-6 text-rose-500 relative overflow-hidden">
          
          {/* Diagnostic background orb */}
          <div className="absolute -top-12 -left-12 h-36 w-36 rounded-full bg-rose-500/10 blur-3xl" />
          
          <div className="text-center space-y-3.5 relative z-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-950/80 border-2 border-rose-500 shadow-lg animate-pulse">
              <span className="text-3xl">⚠️</span>
            </div>
            <h1 className="text-2xl font-black tracking-wider text-white uppercase font-sans">ACCÈS SUSPENDU</h1>
            <p className="text-xs text-rose-300 font-bold tracking-tight">Votre appareil a été définitivement banni par l&apos;administration.</p>
          </div>

          <p className="text-slate-350 text-xs leading-relaxed text-center font-sans">
            En raison de multiples requêtes non autorisées suspectes ou de tentatives répétées d&apos;intrusion détectées sur la console d&apos;administration, l&apos;activité provenant de votre adresse réseau a été suspendue de manière irrévocable.
          </p>

          <div className="bg-slate-950 border border-rose-950/80 p-5 rounded-2xl space-y-3.5 text-xs text-rose-250 relative z-10">
            <p className="font-extrabold text-white text-xs uppercase tracking-wider border-b border-rose-950/50 pb-2 flex items-center gap-2">
              <span>●</span> Rapport d&apos;infraction pare-feu
            </p>
            <ul className="space-y-2 text-[11px]">
              <li className="flex justify-between">
                <span className="text-rose-400">Adresse IP sécurisée :</span> 
                <span className="font-bold bg-slate-900 py-0.5 px-2 rounded font-mono text-white select-text">{userIp}</span>
              </li>
              <li className="flex justify-between">
                <span className="text-rose-400">Statut de connexion :</span> 
                <span className="font-extrabold text-rose-500 uppercase underline">Banni de la Plateforme</span>
              </li>
              <li className="flex justify-between">
                <span className="text-rose-400">Révocation des permissions :</span> 
                <span className="font-bold text-emerald-400">Instantanée (En cours)</span>
              </li>
              <li className="flex justify-between">
                <span className="text-rose-400">Rapports d&apos;intrusion :</span> 
                <span className="text-rose-350 font-bold italic">Rapporté à l&apos;espace administrateur</span>
              </li>
            </ul>
            <p className="pt-2 text-[10px] text-rose-400/60 leading-normal border-t border-rose-950/30">
              Note : toute modification du navigateur (localStorage, cache) est inefficace car le pare-feu est appliqué directement côté serveur et vérifié à chaque cycle.
            </p>
          </div>

          <div className="border-t border-rose-950/40 pt-5 text-center">
            <span className="text-[10px] text-slate-500 font-extrabold uppercase tracking-widest block">
              SYSTÈME DE SÉCURITÉ ACTIF • HORIZON S
            </span>
          </div>
        </div>
      </div>
    );
  }

  // If Admin View is unlocked, we override the main viewer
  if (isAdminViewActive) {
    return (
      <AdminPanel 
        onClose={() => {
          setIsAdminViewActive(false);
          loadProjectsCatalogue();
        }}
        userEmail="soungalod569@gmail.com"
        logoImage={logoImage}
        logoText={logoText}
        onLogoChange={(image, text) => {
          setLogoImage(image);
          setLogoText(text);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-between" id="applet-root">
      
      {/* Header Sticky Bar */}
      <Navbar 
        onOpenAbout={() => setAboutModalTab('sondage')}
        onGoHome={() => {
          setSurveyActiveProject(null);
          setSelectedProject(null);
        }}
        logoImage={logoImage}
        logoText={logoText}
      />

      {/* Primary Container Viewports */}
      <main className="flex-1 pb-16">
        <AnimatePresence mode="wait">
          
          {/* SUCCESS BANNER ANNOUNCEMENT */}
          {showSubmissionSuccess && (
            <motion.div 
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              id="success-toast-message"
              className="mx-auto max-w-5xl mt-6 px-4"
            >
              <div className="rounded-3xl border border-emerald-100 bg-emerald-50/70 p-6 shadow-sm flex flex-col md:flex-row items-center justify-between text-center md:text-left gap-4 backdrop-blur-xs">
                <div className="flex flex-col md:flex-row items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 animate-bounce">
                    <CheckCircle className="h-6 w-6 stroke-[2.5]" />
                  </div>
                  <div>
                    <h4 className="font-display font-extrabold text-emerald-900 text-lg">Merci infiniment pour votre avis !</h4>
                    <p className="text-sm text-emerald-800 leading-normal max-w-xl">
                      Votre réponse a été enregistrée de manière sécurisée et anonyme dans notre base de données Firebase. Vos suggestions guideront directement notre feuille de route.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSubmissionSuccess(false)}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5 py-2.5 shadow-sm transition-all focus:outline-none cursor-pointer"
                >
                  OK, compris
                </button>
              </div>
            </motion.div>
          )}

          {/* ACTIVE SURVEY VIEWPORT */}
          {surveyActiveProject ? (
            <motion.div
              key="survey-active-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <SurveyWizard 
                project={surveyActiveProject}
                onBack={() => setSurveyActiveProject(null)}
                onSubmitSuccess={handleSurveySuccessSubmit}
              />
            </motion.div>
          ) : (
            /* PUBLIC HOMEPAGE */
            <motion.div
              key="home-viewport"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-16"
            >
              
              {/* BRAND HERO SECTION */}
              <section className="bg-white border-b border-slate-100" id="hero">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                  
                  {/* Hero Left Content */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center space-x-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Horizon S • Consultation 2026</span>
                    </div>

                    <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight leading-[1.15] bg-gradient-to-r from-[#6D5DF6] to-[#3B82F6] bg-clip-text text-transparent">
                      Construisons ensemble <br />les outils qui comptent.
                    </h1>

                    <p className="text-lg leading-relaxed text-slate-500 max-w-2xl font-medium">
                      Horizon S souhaite créer des outils utiles pour vous aider à mieux gérer et améliorer votre quotidien. Dites-nous ce dont vous avez réellement besoin en participant à ce sondage.
                    </p>

                    <div className="flex flex-col sm:flex-row py-2 gap-3 shrink-0">
                      <a 
                        href="#projects-listing-section"
                        className="inline-flex items-center justify-center space-x-2 rounded-full bg-[#6D5DF6] hover:bg-[#5C4EE5] text-white px-6 py-3.5 text-sm font-bold shadow-lg shadow-[#6D5DF6]/25 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer text-center"
                      >
                        <span>Choisir un projet à valider</span>
                        <ArrowRight className="h-4 w-4" />
                      </a>
                      
                      <button
                        onClick={() => setAboutModalTab('vision')}
                        className="inline-flex items-center justify-center space-x-2 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-700 px-6 py-3.5 text-sm font-bold border border-slate-100 transition-all cursor-pointer"
                      >
                        <Lightbulb className="h-4 w-4 text-[#6D5DF6]" />
                        <span>Vision de Horizon S</span>
                      </button>
                    </div>

                    {/* Fast live counter of contributions to spark social proof */}
                    {projects.length > 0 && (
                      <div className="flex items-center space-x-4 pt-4 border-t border-slate-50 select-none">
                        <div className="flex -space-x-2">
                          <div className="h-7 w-7 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold shadow-sm">✓</div>
                          <div className="h-7 w-7 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold shadow-sm">✓</div>
                          <div className="h-7 w-7 rounded-full bg-indigo-500 border-2 border-white flex items-center justify-center text-[10px] text-white font-bold shadow-sm">✓</div>
                        </div>
                        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-wider">
                          Vos idées, vos votes, notre vision du futur
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Hero Right: High Impact custom-coded vector illustration clipboard */}
                  <div className="lg:col-span-5 h-full flex justify-center lg:justify-end items-center">
                    <div className="relative w-full max-w-sm aspect-square bg-slate-50/60 rounded-[40px] border border-slate-100 flex items-center justify-center shadow-inner overflow-hidden p-6">
                      
                      {/* Decorative orb backing */}
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-44 w-44 rounded-full bg-indigo-400/10 blur-3xl" />
                      
                      {/* Detailed SVG Illustration mimicking checkboard with people */}
                      <svg viewBox="0 0 400 400" className="w-full h-full relative z-10 drop-shadow-lg select-none pointer-events-none">
                        {/* Background Board */}
                        <rect x="80" y="50" width="240" height="300" rx="24" fill="#FFFFFF" stroke="#F1F5F9" strokeWidth="4" />
                        
                        {/* Board CLIP */}
                        <path d="M150 50 L150 40 Q150 30 160 30 L240 30 Q250 30 250 40 L250 50 Z" fill="#E2E8F0" />
                        <rect x="170" y="44" width="60" height="12" rx="4" fill="#CBD5E1" />

                        {/* Illustration Checklist Items */}
                        {/* Item 1 */}
                        <rect x="110" y="90" width="180" height="45" rx="14" fill="#F0FDF4" stroke="#BBF7D0" strokeWidth="1" />
                        <circle cx="130" cy="112.5" r="10" fill="#34D399" />
                        <path d="M126 112.5 L129 115.5 L135 109.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <rect x="152" y="103" width="90" height="8" rx="4" fill="#10B981" />
                        <rect x="152" y="115" width="55" height="4" rx="2" fill="#A7F3D0" />

                        {/* Item 2 */}
                        <rect x="110" y="150" width="180" height="45" rx="14" fill="#EFF6FF" stroke="#BFDBFE" strokeWidth="1" />
                        <circle cx="130" cy="172.5" r="10" fill="#60A5FA" />
                        <path d="M126 172.5 L129 175.5 L135 169.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <rect x="152" y="163" width="105" height="8" rx="4" fill="#2563EB" />
                        <rect x="152" y="175" width="45" height="4" rx="2" fill="#93C5FD" />

                        {/* Item 3 */}
                        <rect x="110" y="210" width="180" height="45" rx="14" fill="#F5F3FF" stroke="#DDD6FE" strokeWidth="1" />
                        <circle cx="130" cy="232.5" r="10" fill="#A78BFA" />
                        <path d="M126 232.5 L129 235.5 L135 229.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <rect x="152" y="223" width="85" height="8" rx="4" fill="#7C3AED" />
                        <rect x="152" y="235" width="60" height="4" rx="2" fill="#C4B5FD" />

                        {/* Item 4 */}
                        <rect x="110" y="270" width="180" height="45" rx="14" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="1" />
                        <circle cx="130" cy="292.5" r="10" fill="#FDBA74" />
                        <path d="M126 292.5 L129 295.5 L135 289.5" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                        <rect x="152" y="283" width="100" height="8" rx="4" fill="#EA580C" />
                        <rect x="152" y="295" width="50" height="4" rx="2" fill="#FDBA74" />

                        {/* Stylized Floating User Avatar circles representing voter input */}
                        <circle cx="310" cy="150" r="14" fill="#4B5563" />
                        <circle cx="310" cy="150" r="12" fill="#6D5DF6" />
                        <path d="M305 158 Q310 152 315 158" stroke="#FFFFFF" strokeWidth="2" fill="none" />
                        <circle cx="310" cy="147" r="4.5" fill="#FFFFFF" />

                        <circle cx="70" cy="250" r="18" fill="#4B5563" />
                        <circle cx="70" cy="250" r="16" fill="#10B981" />
                        <path d="M64 259 Q70 252 76 259" stroke="#FFFFFF" strokeWidth="2" fill="none" />
                        <circle cx="70" cy="245" r="5" fill="#FFFFFF" />
                      </svg>
                    </div>
                  </div>

                </div>
              </section>

              {/* SECTION CATALOGUE DE PROJETS */}
              <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10 scroll-mt-20" id="projects-listing-section">
                
                {/* Section Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-100">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-extrabold tracking-widest text-[#6D5DF6] uppercase">
                      Projets en cours de validation
                    </p>
                    <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
                      Quels outils aimeriez-vous voir créés en priorité ?
                    </h2>
                  </div>
                  <div className="flex gap-2 self-start md:self-auto shrink-0 select-none">
                    <span className="px-2.5 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-bold rounded-md uppercase tracking-wider">
                      Live Validation
                    </span>
                    <span className="px-2.5 py-1 bg-blue-50 text-blue-600 text-[10px] font-bold rounded-md uppercase tracking-wider">
                      {projects.length} Projets Actifs
                    </span>
                  </div>
                </div>

                {/* Loading state indicator */}
                {loading ? (
                  <div className="flex h-36 items-center justify-center bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
                    <div className="flex items-center space-x-3 text-slate-500 font-semibold text-sm">
                      <Loader2 className="h-5 w-5 animate-spin text-indigo-650" />
                      <span>Chargement du catalogue Horizon S...</span>
                    </div>
                  </div>
                ) : (
                  /* Cards listing coordinates */
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {projects.map((p) => (
                      <ProjectCard 
                        key={p.id}
                        project={p}
                        onSelect={(proj) => setSelectedProject(proj)}
                      />
                    ))}

                    {/* Fallback if list is empty */}
                    {projects.length === 0 && (
                      <div className="sm:col-span-2 lg:col-span-4 p-12 text-center rounded-3xl border border-dashed border-slate-200 bg-white text-slate-500 font-medium">
                        Aucun projet n'est actuellement disponible pour la validation.
                      </div>
                    )}
                  </div>
                )}
              </section>

              {/* STATS FOOTER BAR */}
              <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" id="stats-banner">
                <div className="flex flex-col md:flex-row justify-center items-center py-6 border-t border-slate-200/60 gap-6">
                  <div className="rounded-2xl bg-indigo-50/60 border border-indigo-100/40 p-4 flex items-center gap-3 text-xs text-indigo-950 font-medium max-w-md text-center">
                    <Smile className="h-4 w-4 text-[#6D5DF6]" />
                    <span>Votre contribution aide directement à définir notre feuille de route 2026.</span>
                  </div>
                </div>
              </section>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER CONTAINER */}
      <footer className="border-t border-slate-100 bg-white py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-400 font-medium font-sans">
            © 2026 Horizon S. Tous droit réservés
          </p>
          <div className="flex space-x-6">
            <button 
              onClick={() => setAboutModalTab('sondage')}
              className="text-xs text-slate-500 hover:text-slate-900 font-bold hover:underline transition-all cursor-pointer focus:outline-none"
            >
              À propos du sondage
            </button>
            <button 
              onClick={() => setIsAdminViewActive(true)}
              className="text-xs text-slate-405 hover:text-indigo-600 font-black tracking-wide border border-transparent hover:border-indigo-100 hover:bg-indigo-50/20 py-1.5 px-3 rounded-lg transition-all cursor-pointer focus:outline-none"
            >
              Connexion Admin
            </button>
          </div>
        </div>
      </footer>

      {/* PROJECT DETAILED DIALOG MODAL */}
      <ProjectDetailModal 
        project={selectedProject}
        isOpen={selectedProject !== null}
        onClose={() => setSelectedProject(null)}
        onStartSurvey={handleStartSurvey}
      />

      {/* ABOUT TEXT MODAL */}
      <AboutModal 
        isOpen={aboutModalTab !== null}
        initialTab={aboutModalTab || 'sondage'}
        onClose={() => setAboutModalTab(null)}
        onAdminClick={() => setIsAdminViewActive(true)}
      />

    </div>
  );
}
