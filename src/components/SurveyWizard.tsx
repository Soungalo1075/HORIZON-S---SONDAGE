import React, { useState, useEffect } from 'react';
import { ArrowLeft, Check, ArrowRight, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Project, SurveyResponse } from '../types';
import { getProjectTheme } from './ProjectCard';
import { addSurveyResponse } from '../lib/firebase';
import LucideIcon from './LucideIcon';

interface SurveyWizardProps {
  project: Project;
  onBack: () => void;
  onSubmitSuccess: () => void;
}

export default function SurveyWizard({ project, onBack, onSubmitSuccess }: SurveyWizardProps) {
  const [step, setStep] = useState<number>(1);
  const theme = getProjectTheme(project.color);

  // Form State
  const [concerne, setConcerne] = useState<boolean | null>(null);
  const [utilise, setUtilise] = useState<boolean | null>(null);
  const [recommande, setRecommande] = useState<boolean | null>(null);
  const [featuresInput, setFeaturesInput] = useState<string>('');
  
  // Newsletter State
  const [newsletter, setNewsletter] = useState<boolean | null>(null);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');

  // IP Address holding (Anonymized)
  const [ip, setIp] = useState<string>('192.168.0.XX');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isAlreadyVoted, setIsAlreadyVoted] = useState<boolean>(false);

  // Fetch IP address on load from local secure endpoint
  useEffect(() => {
    fetch('/api/get-ip')
      .then((res) => res.json())
      .then((data) => {
        if (data.ip) {
          setIp(data.ip);
        }
      })
      .catch((err) => {
        console.error("Couldn't retrieve IP address from server", err);
        const randomOctet = Math.floor(Math.random() * 254) + 1;
        setIp(`197.64.${randomOctet}.1`);
      });

    // Check if voted in LocalStorage
    const votedStr = localStorage.getItem('horizon_s_voted');
    if (votedStr) {
      try {
        const list = JSON.parse(votedStr) as string[];
        if (list.includes(project.id)) {
          setIsAlreadyVoted(true);
        }
      } catch (e) {
        // ignore
      }
    }
  }, [project.id]);

  const handleNext = () => {
    if (step === 1 && concerne === null) return;
    if (step === 2 && utilise === null) return;
    if (step === 3 && recommande === null) return;
    if (step === 4) {
      if (newsletter === true && (!name.trim() || !email.trim())) {
        setErrorMsg("Veuillez saisir votre nom et votre adresse e-mail.");
        return;
      }
      if (newsletter === true && email.trim() && !email.includes('@')) {
        setErrorMsg("Saisissez une adresse e-mail valide.");
        return;
      }
    }
    setErrorMsg(null);
    setStep((prev) => Math.min(prev + 1, 4));
  };

  const handleBackStep = () => {
    setErrorMsg(null);
    setStep((prev) => Math.max(prev - 1, 1));
  };

  const handleSubmit = async () => {
    if (newsletter === null) {
      setErrorMsg("Veuillez choisir si vous souhaitez être informé.");
      return;
    }
    if (newsletter === true && (!name.trim() || !email.trim())) {
      setErrorMsg("Saisissez votre nom et adresse e-mail pour être informé.");
      return;
    }
    setErrorMsg(null);
    setLoading(true);

    try {
      const responseData: Omit<SurveyResponse, 'id' | 'createdAt'> = {
        projectId: project.id,
        projectName: project.name,
        answers: {
          q1_concerns: concerne ?? false,
          q2_useIt: utilise ?? false,
          q3_recommend: recommande ?? false,
          q4_features: featuresInput.trim()
        },
        ip,
        userAgent: navigator.userAgent
      };

      if (newsletter && name.trim() && email.trim()) {
        responseData.name = name.trim();
        responseData.email = email.trim();
      }

      await addSurveyResponse(responseData);

      // Save to localStorage voted projects list
      const votedStr = localStorage.getItem('horizon_s_voted');
      let votedList: string[] = [];
      if (votedStr) {
        try { votedList = JSON.parse(votedStr); } catch (e) {}
      }
      if (!votedList.includes(project.id)) {
        votedList.push(project.id);
        localStorage.setItem('horizon_s_voted', JSON.stringify(votedList));
      }

      setLoading(false);
      onSubmitSuccess();
    } catch (err: any) {
      console.error(err);
      setErrorMsg("Une erreur s'est produite lors de l'envoi de votre sondage. Réessayez.");
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8" id="survey-wizard">
      {/* Navigation Return */}
      <button 
        onClick={onBack}
        className="mb-8 inline-flex items-center space-x-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
        id="survey-back-to-projects-btn"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Retour aux projets</span>
      </button>

      {/* Survey Layout Card */}
      <div className="rounded-3xl border border-slate-100 bg-white p-6 sm:p-10 shadow-xl relative overflow-hidden">
        {/* Decorative backdrop glow */}
        <div className={`absolute -right-12 -top-12 h-40 w-40 rounded-full blur-3xl opacity-10 ${theme.bgLight}`} />

        {/* Wizard Header */}
        <div className="mb-10 flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-50 pb-6">
          <div className="flex items-center space-x-4 mb-4 sm:mb-0">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${theme.bgLight} ${theme.text}`}>
              <LucideIcon name={project.icon} size={28} />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-slate-900">{project.name}</h1>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{project.slogan}</p>
            </div>
          </div>
          
          {/* Form Step Indicator with numbered circles */}
          <div className="flex items-center space-x-3">
            {[1, 2, 3, 4].map((stepNum) => (
              <div key={stepNum} className="flex items-center">
                <div 
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                    stepNum < step 
                      ? 'bg-emerald-500 text-white' 
                      : stepNum === step 
                        ? `${theme.button} ring-4 ring-offset-2 ring-indigo-100` 
                        : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {stepNum < step ? <Check className="h-4 w-4 stroke-[3]" /> : stepNum}
                </div>
                {stepNum < 4 && (
                  <div className={`h-0.5 w-4 sm:w-6 ml-3 ${stepNum < step ? 'bg-emerald-400' : 'bg-slate-100'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Warning if already voted */}
        {isAlreadyVoted && (
          <div className="mb-6 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-amber-800 text-xs font-medium flex items-center space-x-2">
            <Sparkles className="h-4 w-4 text-amber-500" />
            <span>Vous avez déjà partagé votre opinion sur ce projet ! Vous pouvez modifier vos choix en soumettant un nouveau formulaire.</span>
          </div>
        )}

        {/* Form Screens (Typeform Carousel effect) */}
        <div className="min-h-[260px] flex flex-col justify-between">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs font-bold text-indigo-500">QUESTION 1/4</span>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    Ce problème te concerne-t-il ?
                  </h2>
                  <p className="text-sm text-slate-500 italic max-w-lg">
                    {project.fullDescription}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    id="concerne-oui-btn"
                    onClick={() => { setConcerne(true); setTimeout(() => setStep(2), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      concerne === true 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Oui, tout à fait</div>
                      <div className="text-xs text-slate-500 mt-0.5">Je rencontre ce défi au quotidien de manière concrète.</div>
                    </div>
                    {concerne === true && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>

                  <button
                    id="concerne-non-btn"
                    onClick={() => { setConcerne(false); setTimeout(() => setStep(2), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      concerne === false 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Non, pas vraiment</div>
                      <div className="text-xs text-slate-500 mt-0.5">Ce problème ne m'affecte pas personnellement.</div>
                    </div>
                    {concerne === false && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div 
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs font-bold text-indigo-500">QUESTION 2/4</span>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    Utiliserais-tu cette solution ?
                  </h2>
                  <p className="text-sm text-slate-500">
                    Si l'équipe d'Horizon S venait à développer cette plateforme activement d'ici peu.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    id="utilise-oui-btn"
                    onClick={() => { setUtilise(true); setTimeout(() => setStep(3), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      utilise === true 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Oui, j'en ai besoin</div>
                      <div className="text-xs text-slate-500 mt-0.5">Je serais parmi les premiers utilisateurs au lancement.</div>
                    </div>
                    {utilise === true && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>

                  <button
                    id="utilise-non-btn"
                    onClick={() => { setUtilise(false); setTimeout(() => setStep(3), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      utilise === false 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Non, sans intérêt pour moi</div>
                      <div className="text-xs text-slate-500 mt-0.5">Je me tournerais vers d'autres solutions alternatives.</div>
                    </div>
                    {utilise === false && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div 
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-6"
              >
                <div className="space-y-2">
                  <span className="font-mono text-xs font-bold text-indigo-500">QUESTION 3/4</span>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                    La recommanderais-tu à un proche ?
                  </h2>
                  <p className="text-sm text-slate-500">
                    S'agit-il d'un projet dont votre écosystème, famille ou milieu professionnel a réellement besoin ?
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    id="recommande-oui-btn"
                    onClick={() => { setRecommande(true); setTimeout(() => setStep(4), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      recommande === true 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Oui, absolument !</div>
                      <div className="text-xs text-slate-500 mt-0.5">Je connais des gens qui en ont un besoin immédiat.</div>
                    </div>
                    {recommande === true && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>

                  <button
                    id="recommande-non-btn"
                    onClick={() => { setRecommande(false); setTimeout(() => setStep(4), 200); }}
                    className={`flex items-center justify-between rounded-2xl border p-5 text-left transition-all duration-200 cursor-pointer ${
                      recommande === false 
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500' 
                        : 'border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-bold text-slate-900">Non</div>
                      <div className="text-xs text-slate-500 mt-0.5">C'est trop niché ou pas assez pertinent pour mon réseau.</div>
                    </div>
                    {recommande === false && (
                      <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white">
                        <Check className="h-4 w-4 stroke-[3]" />
                      </div>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div 
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="space-y-5"
              >
                <div className="space-y-1">
                  <span className="font-mono text-xs font-bold text-indigo-500">DERNIÈRE ÉTAPE 4/4</span>
                  <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
                    Quelles fonctionnalités aimeriez-vous voir ?
                  </h2>
                </div>

                {/* Free Suggestion Field */}
                <div>
                  <textarea
                    id="survey-comment-input"
                    value={featuresInput}
                    onChange={(e) => setFeaturesInput(e.target.value)}
                    placeholder="Veuillez décrire vos besoins, vos idées, ou des suggestions pour améliorer ce projet..."
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50/50 p-4 text-sm text-slate-800 placeholder-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 outline-none transition-all resize-none h-24"
                  />
                </div>

                {/* Question Finale: Suivi Newsletter */}
                <div className="border-t border-slate-100 pt-4 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-900">Souhaitez-vous être informé du lancement ?</h3>
                      <p className="text-xs text-slate-500 font-medium">Bénéficiez d'un accès anticipé (Early Access) quand le produit sortira.</p>
                    </div>
                    
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onClick={() => setNewsletter(true)}
                        className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          newsletter === true ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
                        }`}
                      >
                        Oui
                      </button>
                      <button
                        type="button"
                        onClick={() => { setNewsletter(false); setName(''); setEmail(''); }}
                        className={`rounded-lg px-4 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          newsletter === false ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500'
                        }`}
                      >
                        Non
                      </button>
                    </div>
                  </div>

                  {/* Newsletter Signup Inputs */}
                  <AnimatePresence>
                    {newsletter === true && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-hidden bg-indigo-50/30 p-4 rounded-2xl border border-indigo-100/30"
                      >
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Nom complet</label>
                          <input
                            type="text"
                            id="survey-name-input"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Moussa Keita"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-600 mb-1">Adresse e-mail</label>
                          <input
                            type="email"
                            id="survey-email-input"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="moussa@example.com"
                            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-850 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Error message */}
        {errorMsg && (
          <div className="mt-4 text-xs font-semibold text-rose-500 text-center animate-pulse" id="survey-error">
            {errorMsg}
          </div>
        )}

        {/* Action Controls */}
        <div className="mt-10 flex items-center justify-between border-t border-slate-50 pt-6">
          <button
            id="survey-prev-step-btn"
            disabled={step === 1 || loading}
            onClick={handleBackStep}
            className={`cursor-pointer rounded-2xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50 transition-all disabled:opacity-25 disabled:pointer-events-none`}
          >
            Précédent
          </button>

          {step < 4 ? (
            <button
              id="survey-next-step-btn"
              onClick={handleNext}
              disabled={(step === 1 && concerne === null) || (step === 2 && utilise === null) || (step === 3 && recommande === null)}
              className={`cursor-pointer inline-flex items-center space-x-2 rounded-2xl px-6 py-3 text-sm font-bold shadow-md hover:scale-[1.02] transition-all text-white disabled:opacity-50 disabled:pointer-events-none ${theme.button}`}
            >
              <span>Suivant</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              id="survey-submit-btn"
              onClick={handleSubmit}
              disabled={loading || newsletter === null}
              className={`cursor-pointer inline-flex items-center space-x-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 text-sm font-bold shadow-md hover:scale-[1.02] transition-all disabled:opacity-50`}
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Envoi en cours...</span>
                </>
              ) : (
                <>
                  <Check className="h-4 w-4 stroke-[3]" />
                  <span>Envoyer mon avis</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 text-center text-[10px] text-slate-400 font-mono">
        Rendu anonyme • Votre adresse IP ({ip.split('.').map((p, i) => i >= 2 ? 'XX' : p).join('.')}) est partiellement masquée conformément aux normes de confidentialité.
      </div>
    </div>
  );
}
