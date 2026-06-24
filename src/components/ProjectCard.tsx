import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Project } from '../types';
import LucideIcon from './LucideIcon';

interface ProjectCardProps {
  key?: string;
  project: Project;
  onSelect: (project: Project) => void;
}

export function getProjectTheme(color: string) {
  let norm = color.toLowerCase().trim();
  
  if (norm.startsWith('#')) {
    // Parse hex
    const r = parseInt(norm.substring(1, 3), 16) || 0;
    const g = parseInt(norm.substring(3, 5), 16) || 0;
    const b = parseInt(norm.substring(5, 7), 16) || 0;

    // Define RGB points for our core theme colors:
    const presets = [
      { id: 'sougou', r: 16, g: 185, b: 129 },   // emerald-500 #10B981
      { id: 'nexjob', r: 59, g: 130, b: 246 },   // blue-500
      { id: 'sujetbox', r: 139, g: 92, b: 246 }, // violet-500
      { id: 'sonkolive', r: 245, g: 158, b: 11 }, // amber-500
      { id: 'rose', r: 244, g: 63, b: 94 },      // rose-500
      { id: 'teal', r: 20, g: 184, b: 166 },     // teal-500
    ];

    let closestId = 'sougou';
    let minDistance = Infinity;

    for (const preset of presets) {
      const distance = Math.sqrt(
        Math.pow(r - preset.r, 2) +
        Math.pow(g - preset.g, 2) +
        Math.pow(b - preset.b, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        closestId = preset.id;
      }
    }
    norm = closestId;
  }
  
  if (norm === 'sougou' || norm === 'green' || norm === 'emerald') {
    return {
      text: 'text-emerald-600',
      bgLight: 'bg-emerald-100',
      border: 'border-gray-100 hover:border-emerald-200',
      glow: 'shadow-emerald-100/40',
      badge: 'bg-emerald-50 text-emerald-600',
      badgeDot: 'bg-emerald-500',
      button: 'bg-emerald-500 hover:bg-emerald-600 focus:ring-emerald-500 text-white',
      accentPlain: 'emerald'
    };
  }
  if (norm === 'nexjob' || norm === 'blue' || norm === 'sky') {
    return {
      text: 'text-blue-600',
      bgLight: 'bg-blue-100',
      border: 'border-gray-100 hover:border-blue-200',
      glow: 'shadow-blue-100/40',
      badge: 'bg-blue-50 text-blue-600',
      badgeDot: 'bg-blue-500',
      button: 'bg-blue-500 hover:bg-blue-600 focus:ring-blue-500 text-white',
      accentPlain: 'blue'
    };
  }
  if (norm === 'sujetbox' || norm === 'purple' || norm === 'violet' || norm === 'indigo') {
    return {
      text: 'text-violet-600',
      bgLight: 'bg-violet-100',
      border: 'border-gray-100 hover:border-violet-200',
      glow: 'shadow-violet-100/40',
      badge: 'bg-violet-50 text-violet-600',
      badgeDot: 'bg-violet-500',
      button: 'bg-violet-500 hover:bg-violet-600 focus:ring-violet-500 text-white',
      accentPlain: 'violet'
    };
  }
  if (norm === 'sonkolive' || norm === 'orange' || norm === 'amber') {
    return {
      text: 'text-amber-600',
      bgLight: 'bg-amber-100',
      border: 'border-gray-100 hover:border-amber-200',
      glow: 'shadow-amber-100/40',
      badge: 'bg-amber-50 text-amber-650',
      badgeDot: 'bg-amber-500',
      button: 'bg-amber-500 hover:bg-amber-600 focus:ring-amber-500 text-white',
      accentPlain: 'amber'
    };
  }
  if (norm === 'rose' || norm === 'pink') {
    return {
      text: 'text-rose-600',
      bgLight: 'bg-rose-100',
      border: 'border-gray-100 hover:border-rose-200',
      glow: 'shadow-rose-100/40',
      badge: 'bg-rose-50 text-rose-600',
      badgeDot: 'bg-rose-500',
      button: 'bg-rose-500 hover:bg-rose-600 focus:ring-rose-500 text-white',
      accentPlain: 'rose'
    };
  }
  if (norm === 'teal' || norm === 'cyan') {
    return {
      text: 'text-teal-600',
      bgLight: 'bg-teal-100',
      border: 'border-gray-100 hover:border-teal-200',
      glow: 'shadow-teal-100/40',
      badge: 'bg-teal-50 text-teal-600',
      badgeDot: 'bg-teal-500',
      button: 'bg-teal-500 hover:bg-teal-600 focus:ring-teal-500 text-white',
      accentPlain: 'teal'
    };
  }
  
  // Custom or random fallback colors
  return {
    text: 'text-slate-600',
    bgLight: 'bg-slate-100',
    border: 'border-gray-100 hover:border-slate-350',
    glow: 'shadow-slate-100',
    badge: 'bg-slate-50 text-slate-600',
    badgeDot: 'bg-slate-500',
    button: 'bg-slate-700 hover:bg-slate-800 focus:ring-slate-500 text-white',
    accentPlain: 'slate'
  };
}

export default function ProjectCard({ project, onSelect }: ProjectCardProps) {
  const theme = getProjectTheme(project.color);

  return (
    <div 
      className={`group relative flex flex-col justify-between rounded-[24px] border ${theme.border} bg-white p-5 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
      id={`project-card-${project.id}`}
    >
      <div>
        {/* Header with Icon and Mini-Badge */}
        <div className="flex items-center justify-between pointer-events-none mb-4">
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${theme.bgLight} ${theme.text} transition-transform duration-300 group-hover:scale-110`}>
            <LucideIcon name={project.icon} size={24} />
          </div>
          {/* Subtle Project Identifier Badge */}
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${theme.badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${theme.badgeDot}`} />
            Live Validation
          </span>
        </div>

        {/* Project Meta Info */}
        <h3 className="font-display text-xl font-bold tracking-tight text-[#1A1A1A] group-hover:text-indigo-600 transition-colors duration-200 mb-0.5">
          {project.name}
        </h3>
        
        {/* Project Slogan */}
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-3">
          {project.slogan}
        </p>

        {/* Project Short Description */}
        <p className="text-sm leading-relaxed text-slate-500 line-clamp-3 mb-4">
          {project.description}
        </p>
      </div>

      {/* Interactive Action Button */}
      <div className="mt-auto">
        <button
          id={`project-btn-${project.id}`}
          onClick={() => onSelect(project)}
          className={`inline-flex w-full items-center justify-center space-x-2 rounded-xl py-2.5 text-sm font-bold shadow-xs transition-all duration-200 cursor-pointer ${theme.button}`}
        >
          <span>En savoir plus</span>
          <ChevronRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}
