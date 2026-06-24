import React from 'react';
import { X, Check } from 'lucide-react';
import { Project } from '../types';
import { getProjectTheme } from './ProjectCard';
import LucideIcon from './LucideIcon';

interface ProjectDetailModalProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onStartSurvey: (project: Project) => void;
}

export default function ProjectDetailModal({ project, isOpen, onClose, onStartSurvey }: ProjectDetailModalProps) {
  if (!isOpen || !project) return null;

  const theme = getProjectTheme(project.color);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6" id="project-detail-modal">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal Container */}
      <div className="relative w-full max-w-2xl transform overflow-hidden rounded-3xl bg-white shadow-2xl transition-all duration-300 scale-100 flex flex-col max-h-[90vh]">
        
        {/* Header Ribbon colored based on project */}
        <div className={`p-6 flex items-start justify-between border-b border-slate-100 ${theme.bgLight}`}>
          <div className="flex items-center space-x-4">
            <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white shadow-sm ${theme.text}`}>
              <LucideIcon name={project.icon} size={30} />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900">
                A propos de <span className={theme.text}>{project.name}</span>
              </h2>
              <p className="text-sm font-semibold tracking-wide text-indigo-600 uppercase mt-0.5">
                {project.slogan}
              </p>
            </div>
          </div>
          <button
            id="close-modal-btn"
            onClick={onClose}
            className="rounded-full bg-white p-2 text-slate-400 hover:text-slate-600 shadow-sm border border-slate-100 hover:scale-105 transition-all focus:outline-none"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content Area with custom scrollbar */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Detailed Narrative */}
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-slate-900">Le projet</h3>
            <p className="text-sm leading-relaxed text-slate-600 bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {project.fullDescription || project.description}
            </p>
          </div>

          {/* Principle Features */}
          <div className="space-y-4">
            <h3 className="font-display text-lg font-bold text-slate-900">Fonctionnalités principales</h3>
            <div className="space-y-2.5">
              {project.features && project.features.map((feature, idx) => (
                <div key={idx} className="flex items-center space-x-3 text-slate-700 bg-slate-50/50 hover:bg-slate-50 p-3 rounded-xl border border-slate-100/50 transition-colors">
                  <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600`}>
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </div>
                  <span className="text-sm font-medium">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Area */}
        <div className="border-t border-slate-100 p-6 bg-slate-50 flex flex-col sm:flex-row sm:space-x-3 space-y-3 sm:space-y-0">
          <button
            id="modal-cancel-btn"
            onClick={onClose}
            className="w-full sm:w-1/3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-all cursor-pointer"
          >
            Fermer
          </button>
          <button
            id="modal-submit-btn"
            onClick={() => onStartSurvey(project)}
            className={`w-full sm:w-2/3 rounded-2xl px-5 py-3 text-sm font-bold shadow-md hover:scale-[1.02] transition-all cursor-pointer text-center ${theme.button}`}
          >
            Donner mon avis sur {project.name}
          </button>
        </div>
      </div>
    </div>
  );
}
