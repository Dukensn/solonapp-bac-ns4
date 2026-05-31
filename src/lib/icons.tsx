import React from 'react';
import { 
  Dna, 
  Mountain, 
  FlaskConical, 
  Calculator, 
  Leaf,
  Brain,
  History,
  Globe,
  Languages,
  Activity,
  Monitor,
  ShieldCheck,
  TrendingUp
} from 'lucide-react';

export const getSubjectIcon = (title: string, matiere: string = '', size: number = 20) => {
  const t = title.toLowerCase();
  const m = matiere.toLowerCase();
  
  if (t.includes('photo') || t.includes('plante')) return <Leaf size={size} className="text-success" />;
  if (m.includes('biologie') || m === 'svt' || t.includes('cellule') || t.includes('génétique')) return <Dna size={size} className="text-accent" />;
  if (m.includes('géologie') || t.includes('plaques') || t.includes('séisme')) return <Mountain size={size} className="text-[#8B4513]" />;
  if (m.includes('chimie')) return <FlaskConical size={size} className="text-warning" />;
  if (m.includes('maths') || m.includes('mathématiques')) return <Calculator size={size} className="text-danger" />;
  if (m.includes('philo')) return <Brain size={size} className="text-accent" />;
  if (m.includes('hist') || m.includes('géog')) return <Globe size={size} className="text-success" />;
  if (m.includes('hg')) return <Globe size={size} className="text-success" />;
  if (['français', 'créole', 'anglais', 'espagnol', 'langues'].includes(m)) return <Languages size={size} className="text-accent" />;
  if (m === 'eps') return <Activity size={size} className="text-success" />;
  if (m.includes('info')) return <Monitor size={size} className="text-text-primary" />;
  if (m.includes('cit')) return <ShieldCheck size={size} className="text-accent" />;
  if (m.includes('éco')) return <TrendingUp size={size} className="text-success" />;
  
  return <Leaf size={size} className="text-accent" />;
};
