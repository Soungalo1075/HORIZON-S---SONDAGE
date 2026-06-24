import React from 'react';
import { X, Lightbulb, Heart, Award, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdminClick: () => void;
  initialTab?: 'vision' | 'sondage';
}

export default function AboutModal({ isOpen, onClose, onAdminClick, initialTab = 'sondage' }: AboutModalProps) {
  const [activeTab, setActiveTab] = React.useState<'vision' | 'sondage'>(initialTab);

  React.useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 animate-fade-in" id="about-modal">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-xl transform overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-300 scale-100 flex flex-col max-h-[85vh]">
        
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-[#6D5DF6]">
              <Lightbulb className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">À propos de Horizon S</h2>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Plateforme de Consultation Citoyenne</p>
            </div>
          </div>
          <button
            id="close-about-btn"
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-400 hover:text-slate-600 shadow-sm border border-slate-100 hover:scale-105 transition-all focus:outline-none cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Toggle Buttons */}
        <div className="px-6 pt-4 flex border-b border-slate-100 bg-white">
          <button
            onClick={() => setActiveTab('sondage')}
            className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'sondage' 
                ? 'border-[#6D5DF6] text-[#6D5DF6]' 
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            À propos du sondage
          </button>
          <button
            onClick={() => setActiveTab('vision')}
            className={`flex-1 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
              activeTab === 'vision' 
                ? 'border-[#6D5DF6] text-[#6D5DF6]' 
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Vision de Horizon S
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          <AnimatePresence mode="wait">
            {activeTab === 'vision' ? (
              <motion.div
                key="tab-vision-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Horizon S est une entreprise technologique fondée par Soungalo Diarra, avec une ambition claire : concevoir des solutions innovantes qui améliorent le quotidien et préparent le monde de demain.
                </p>
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  À une époque où la technologie évolue à une vitesse sans précédent, Horizon S se positionne comme un acteur tourné vers l’avenir, en imaginant et en développant des outils numériques modernes capables de répondre aux défis actuels et futurs.
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="tab-sondage-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <p className="text-sm text-slate-600 leading-relaxed font-normal">
                  Ce sondage a pour objectif de mieux comprendre les habitudes, les besoins et les attentes des utilisateurs afin de concevoir une plateforme plus utile, plus efficace et mieux adaptée à leurs réalités. Les informations recueillies nous permettront d’analyser les tendances, d’identifier les points d’amélioration et de prendre des décisions fondées sur des données réelles. Chaque réponse contribue directement à l’amélioration de nos services et à la création d’une expérience utilisateur de qualité.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Core Values / Concept */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
            <div className="flex items-start space-x-3 p-3 rounded-2xl bg-indigo-50/30 border border-indigo-100/20">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-[#6D5DF6]">
                <Heart className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-900">100% Participatif</h4>
                <p className="text-[11px] text-slate-500 mt-1">Vos réponses dictent les chantiers de notre équipe pour les mois à venir.</p>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 rounded-2xl bg-emerald-50/30 border border-emerald-100/20">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
                <Award className="h-4 w-4" />
              </span>
              <div>
                <h4 className="text-xs font-bold text-slate-900">Technologie Locale</h4>
                <p className="text-[11px] text-slate-500 mt-1">Modèles optimisés pour s'adapter aux connectivités et modes de paiements régionaux.</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-amber-50/50 p-4 border border-amber-100/30 space-y-2">
            <h4 className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" /> Confidentialité de vos votes
            </h4>
            <p className="text-[11px] text-amber-700/90 leading-normal">
              Vos contributions sont totalement anonymes à moins que vous choisissiez d'entrer vos coordonnées à l'étape finale. Aucun cookie publicitaire n'est tracé sur cette plateforme.
            </p>
          </div>

          {/* Simple branding foot note - strictly removed discreet admin trigger link & phrase "I am an admin" */}
          <div className="border-t border-slate-100 pt-6 flex flex-col items-center justify-center">
            <p className="text-[10px] text-slate-400 text-center">
              Horizon S • Édition Startup 2026
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
