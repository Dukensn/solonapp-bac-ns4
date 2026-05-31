import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { TrendingUp, TrendingDown, Minus, AlertCircle, ChevronRight, ChevronLeft, ArrowRight, History, Settings, Info, SquareCheckBig, Square, Lightbulb, Mic, MessageSquare, Zap, FileText, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { cn } from '@/src/lib/utils';
import { getSubjectIcon } from '../lib/icons';
import { useStore } from '../store/useStore';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Data imports
import svtForecasts from '../data/forecasts/svt.json';
import hgForecasts from '../data/forecasts/hg.json';
import philoForecasts from '../data/forecasts/philo.json';
import chimieForecasts from '../data/forecasts/chimie.json';
import informatiqueForecasts from '../data/forecasts/informatique.json';
import economieForecasts from '../data/forecasts/economie.json';
import mathematiquesForecasts from '../data/forecasts/mathematiques.json';
import anglaisForecasts from '../data/forecasts/anglais.json';
import creoleForecasts from '../data/forecasts/creole.json';

const ALL_FORECASTS: Record<string, any> = {
  'SVT': svtForecasts,
  'Mathématiques': mathematiquesForecasts,
  'Histoire-Géographie': hgForecasts,
  'Philosophie': philoForecasts,
  'Chimie': chimieForecasts,
  'Anglais': anglaisForecasts,
  'Créole': creoleForecasts,
  'Informatique': informatiqueForecasts,
  'Économie': economieForecasts,
};

export const ForecastScreen = () => {
  const { filiere, frequentForecasts, angleMortForecasts, masteredForecastIds, toggleForecastMastery, isPremium, setCurrentView, forecastTab, setForecastTab, setInitialChatQuery, setActiveTab: setGlobalActiveTab } = useStore();
  const [selectedForecast, setSelectedForecast] = useState<any>(null);
  const [selectedArchiveSubject, setSelectedArchiveSubject] = useState<any>(null);
  const [activeMatiere, setActiveMatiere] = useState('SVT');

  const [expandedYears, setExpandedYears] = useState<string[]>([]);

  const toggleYear = (year: string) => {
    setExpandedYears(prev => 
      prev.includes(year) ? prev.filter(y => y !== year) : [...prev, year]
    );
  };

  const activeTab = forecastTab;
  const setActiveTab = setForecastTab;

  const matieres = Object.keys(ALL_FORECASTS);
  const currentData = ALL_FORECASTS[activeMatiere] || { themes: [], angles_morts: [], archive_complete: [], corpus: { nb_annees: 1 } };

  // Map store forecasts to match the screen's expected format
  const mappedFrequentStore = frequentForecasts
    .filter(f => f.matiere === activeMatiere)
    .map(f => ({
      id: f.id,
      nom: f.theme,
      nb_apparitions: Math.round(f.frequence_pct / 5), // Approximate for UI
      frequence: f.frequence_pct > 80 ? 'très fréquent' : 'fréquent',
      tendance: f.tendance === 'hausse' ? 'en_hausse' : f.tendance === 'baisse' ? 'en_baisse' : 'stable',
      difficulty: f.difficulty,
      summaryPoints: f.summaryPoints,
      description: `Sujet probable (${f.format})`,
      annees: ['2023', '2024'], // Recent
      formats: [f.format],
      conseil_solon: "Ce sujet a été récemment ajouté par l'administration. Révise les bases !"
    }));

  const allThemes = [...mappedFrequentStore, ...currentData.themes];

  const mappedAnglesStore = angleMortForecasts
    .filter(f => f.matiere === activeMatiere)
    .map(f => ({
      id: f.id,
      nom: f.theme,
      risque: f.risque,
      difficulty: f.difficulty,
      summaryPoints: f.summaryPoints,
      derniere_apparition: f.derniere_apparition,
      justification: f.justification
    }));

  const allAngles = [...mappedAnglesStore, ...currentData.angles_morts];

  if (selectedForecast) {
    return (
      <ForecastDetail 
        forecast={selectedForecast} 
        nbAnnees={currentData.corpus.nb_annees}
        activeMatiere={activeMatiere}
        onBack={() => setSelectedForecast(null)} 
      />
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg-secondary overflow-y-auto no-scrollbar pb-32">
      {/* Header - Not static, scrolls away */}
      <div className="bg-white px-space-5 pt-space-6 pb-3 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button onClick={() => setGlobalActiveTab('home')} className="p-1 -ml-1">
            <ChevronLeft size={20} className="text-text-primary" />
          </button>
          <div>
            <h1 className="h3 text-text-primary font-bold">Pronostics {activeMatiere}</h1>
            <p className="text-[10px] text-text-tertiary uppercase tracking-tight">Analyse sur {currentData.corpus.nb_annees} ans</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
           <div className="text-right">
             <p className="text-[10px] font-bold text-accent uppercase leading-none">Maîtrise</p>
             <p className="text-xs font-black text-accent">{masteredForecastIds.filter(id => [...allThemes, ...allAngles].some(f => f.id === id)).length}/{[...allThemes, ...allAngles].length}</p>
           </div>
           <button className="text-text-secondary">
             <Settings size={18} />
           </button>
        </div>
      </div>

      {/* Ultra-thin progress indicator */}
      <div className="bg-white h-1 w-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${([...allThemes, ...allAngles].length > 0 ? (masteredForecastIds.filter(id => [...allThemes, ...allAngles].some(f => f.id === id)).length / [...allThemes, ...allAngles].length) * 100 : 0)}%` }}
          className="h-full bg-accent"
        />
      </div>

      {/* Sticky Navigation Bar */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-border shadow-sm">
        {/* Horizontal Matieres Filter - Compact */}
        <div className="pt-3 pb-2 border-b border-border/50">
          <div className="flex space-x-2 overflow-x-auto no-scrollbar px-space-5">
            {matieres.map(m => (
              <Chip 
                key={m} 
                label={m} 
                active={activeMatiere === m} 
                onClick={() => setActiveMatiere(m)}
                className="h-8 px-3 text-xs"
              />
            ))}
          </div>
        </div>

        {/* Tabs - Very Compact */}
        <div className="flex px-space-4 h-10">
          {[
            { id: 'archive', label: 'Annales' },
            { id: 'frequent', label: 'Fréquent' },
            { id: 'blind', label: 'Angles Morts' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={cn(
                "flex-1 relative h-full flex items-center justify-center text-[11px] uppercase font-black transition-colors tracking-tighter",
                activeTab === tab.id ? "text-accent" : "text-text-tertiary"
              )}
            >
              {tab.label}
              {activeTab === tab.id && (
                <motion.div 
                  layoutId="activeTabUnderline"
                  className="absolute bottom-0 left-4 right-4 h-0.5 bg-accent"
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="px-space-5 py-space-6 space-y-space-8">
        {activeTab === 'frequent' && (
          <>
            {['très fréquent', 'fréquent', 'moins fréquent', 'rare'].map(freqLevel => {
              const filteredThemes = allThemes.filter((t: any) => 
                (t.frequence || 'fréquent') === freqLevel
              );

              if (filteredThemes.length === 0) return null;

              return (
                <div key={freqLevel} className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className={cn(
                      "w-1.5 h-6 rounded-full",
                      freqLevel === 'très fréquent' ? "bg-danger" :
                      freqLevel === 'fréquent' ? "bg-warning" :
                      "bg-accent"
                    )} />
                    <h3 className="h3 text-text-primary uppercase tracking-widest text-[12px] font-bold">
                      {freqLevel}
                    </h3>
                  </div>

                  <div className="space-y-4">
                    {filteredThemes.map((f: any, idx: number) => {
                      const freqPct = Math.round((f.nb_apparitions / currentData.corpus.nb_annees) * 100);
                      const isMastered = masteredForecastIds.includes(f.id);
                      const isNew = f.id.startsWith('f-') && (Date.now() - parseInt(f.id.split('-')[1]) < 3600000); // New if added in last hour
                      
                      const isLocked = !isPremium && idx >= 2;

                      if (isLocked) {
                        return (
                          <div key={f.id} className="relative group">
                            <Card className="p-5 border-l-4 border-border opacity-50 grayscale pointer-events-none filter blur-[1px]">
                               <div className="h-6 w-3/4 bg-bg-tertiary rounded mb-2" />
                               <div className="h-4 w-1/2 bg-bg-tertiary rounded" />
                            </Card>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <Button 
                                variant="secondary" 
                                className="bg-white/90 shadow-lg border-accent/20 h-auto py-2 px-4 text-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setCurrentView('subscription');
                                }}
                              >
                                <Zap size={14} className="text-accent mr-2" /> Débloquer avec Premium
                              </Button>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <motion.div
                          key={f.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                        >
                          <Card 
                            className={cn(
                              "p-5 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden border-l-4",
                              isMastered ? "border-success opacity-80" : "border-transparent"
                            )}
                            onClick={() => setSelectedForecast(f)}
                          >
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex-1 pr-2">
                                <div className="flex items-center justify-between gap-2 mb-1">
                                  <div className="flex items-center gap-2">
                                    {isNew && <Badge variant="urgent" className="text-[8px] px-1 py-0 px-2 animate-pulse">NOUVEAU</Badge>}
                                    {f.difficulty && (
                                      <Badge 
                                        variant="secondary" 
                                        className={cn(
                                          "text-[9px] px-1.5 py-0.5 uppercase",
                                          f.difficulty === 'facile' ? "bg-green-100 text-green-700" :
                                          f.difficulty === 'moyen' ? "bg-amber-100 text-amber-700" :
                                          "bg-rose-100 text-rose-700"
                                        )}
                                      >
                                        {f.difficulty}
                                      </Badge>
                                    )}
                                    {isMastered ? (
                                      <SquareCheckBig size={14} className="text-success" />
                                    ) : (
                                      <motion.span 
                                        animate={{ 
                                          color: ['#FF6600', '#FF9900', '#FF6600'],
                                          opacity: [0.7, 1, 0.7]
                                        }}
                                        transition={{ duration: 2, repeat: Infinity }}
                                        className="text-[9px] font-black uppercase tracking-tighter"
                                      >
                                        À valider
                                      </motion.span>
                                    )}
                                  </div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setInitialChatQuery(`Je souhaite étudier le sujet : **${f.nom}** (${activeMatiere}).\n\nPeux-tu m'expliquer ce thème en détail de manière très simple et claire, avec des exemples concrets ?`);
                                      setGlobalActiveTab('chat');
                                    }}
                                    className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl flex items-center space-x-1.5 font-black text-[9px] uppercase tracking-wide transition-all shrink-0 z-10"
                                    title="Étudier ce sujet avec Maître Solon"
                                  >
                                    <Sparkles size={10} className="text-indigo-600 animate-pulse" />
                                    <span>Étudier</span>
                                  </button>
                                </div>
                                <h2 className="h2 text-text-primary group-hover:text-accent transition-colors font-bold">{f.nom}</h2>
                                <p className="caption text-text-tertiary mt-0.5">{f.description}</p>
                              </div>
                              <div className="text-right">
                                <div className="flex items-center justify-end space-x-1">
                                  <span className="data-display text-[24px] leading-tight text-text-primary font-bold">{freqPct}%</span>
                                </div>
                                <div className={cn(
                                  "flex items-center justify-end space-x-1 text-[11px] font-bold",
                                  f.tendance === 'en_hausse' ? "text-success" : 
                                  f.tendance === 'en_baisse' ? "text-danger" : 
                                  "text-text-tertiary"
                                )}>
                                  {f.tendance === 'en_hausse' && <TrendingUp size={12} />}
                                  {f.tendance === 'en_baisse' && <TrendingDown size={12} />}
                                  {f.tendance === 'stable' && <Minus size={12} />}
                                  <span className="uppercase tracking-wider">
                                    {f.tendance === 'en_hausse' ? 'En hausse' : f.tendance === 'en_baisse' ? 'En baisse' : 'Stable'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Summary points preview */}
                            {f.summaryPoints && f.summaryPoints.some((p: string) => p.trim() !== '') && (
                              <div className="mb-4 flex gap-1 overflow-x-auto no-scrollbar pb-1">
                                {f.summaryPoints.filter((p: string) => p.trim() !== '').map((p: string, i: number) => (
                                  <div key={i} className="shrink-0 bg-bg-secondary px-2 py-1 rounded-lg border border-border">
                                    <p className="text-[10px] text-text-secondary whitespace-nowrap">
                                      <span className="font-bold text-accent mr-1">#{i+1}</span>
                                      {p.length > 25 ? p.substring(0, 25) + '...' : p}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            <div className="space-y-1 mb-4">
                              <p className="body-medium text-text-primary">
                                Sorti <span className="font-bold">{f.nb_apparitions}</span> fois sur {currentData.corpus.nb_annees} années
                              </p>
                              <p className="caption text-text-tertiary italic">
                                Dernières : {f.annees.slice(-3).reverse().join(', ')}...
                              </p>
                            </div>

                            <div className="flex flex-wrap gap-2 text-surface-dark">
                              {f.formats?.map((format: string) => (
                                <Badge key={format} variant="secondary" className="bg-bg-tertiary text-text-secondary text-[10px] px-2.5 py-1">
                                  {format}
                                </Badge>
                              ))}
                            </div>
                          </Card>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="mt-8 p-4 bg-[#E9EDF5] rounded-2xl flex items-start space-x-4">
              <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 shadow-sm font-bold">
                <Info size={18} className="text-accent" />
              </div>
              <p className="caption text-text-primary leading-relaxed">
                Les données 2025 incluent les sujets des centres étrangers déjà parus.
              </p>
            </div>
          </>
        )}

        {activeTab === 'blind' && (
          allAngles.map((f: any, idx: number) => {
            const isMastered = masteredForecastIds.includes(f.id);
            const isLocked = !isPremium && idx >= 2;

            if (isLocked) {
              return (
                <div key={f.id} className="relative group mb-4">
                  <Card className="p-5 border-l-4 border-rose-200 opacity-50 grayscale pointer-events-none filter blur-[1px]">
                     <div className="h-6 w-3/4 bg-bg-tertiary rounded mb-2" />
                     <div className="h-4 w-1/2 bg-bg-tertiary rounded" />
                  </Card>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Button 
                      variant="secondary" 
                      className="bg-white/90 shadow-lg border-accent/20 h-auto py-2 px-4 text-sm"
                      onClick={() => setCurrentView('subscription')}
                    >
                      <Zap size={14} className="text-accent mr-2" /> Thème Premium
                    </Button>
                  </div>
                </div>
              );
            }

            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card 
                  className={cn(
                    "p-5 cursor-pointer hover:shadow-md transition-all group relative overflow-hidden border-l-4",
                    isMastered ? "border-success opacity-80" : "border-rose-400"
                  )}
                  onClick={() => setSelectedForecast(f)}
                >
                  <div className="absolute top-0 right-0 p-2">
                    <Badge variant="urgent">Risque {f.risque}</Badge>
                  </div>
                  <div className="flex items-center justify-between mb-4 w-full">
                    <div className="flex items-center space-x-3 flex-1 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-bg-secondary flex items-center justify-center shrink-0 border border-border">
                        {getSubjectIcon(f.nom, activeMatiere)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 mb-0.5">
                          {f.difficulty && (
                            <Badge 
                              variant="secondary" 
                              className={cn(
                                "text-[9px] px-1.5 py-0.5 uppercase",
                                f.difficulty === 'facile' ? "bg-green-100 text-green-700" :
                                f.difficulty === 'moyen' ? "bg-amber-100 text-amber-700" :
                                "bg-rose-100 text-rose-700"
                              )}
                            >
                              {f.difficulty}
                            </Badge>
                          )}
                          {isMastered ? (
                            <SquareCheckBig size={14} className="text-success" />
                          ) : (
                            <motion.span 
                              animate={{ 
                                color: ['#F43F5E', '#FB7185', '#F43F5E'],
                                opacity: [0.7, 1, 0.7]
                              }}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="text-[9px] font-black uppercase tracking-tighter"
                            >
                              À valider
                            </motion.span>
                          )}
                        </div>
                        <h2 className="h2 text-text-primary group-hover:text-accent transition-colors font-bold truncate">{f.nom}</h2>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setInitialChatQuery(`Je souhaite réviser l'angle mort / sujet surprise : **${f.nom}** (${activeMatiere}).\n\nPeux-tu m'expliquer ce thème en détail de manière très simple et claire, avec des exemples concrets ?`);
                        setGlobalActiveTab('chat');
                      }}
                      className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 rounded-xl flex items-center space-x-1.5 font-black text-[9px] uppercase tracking-wide transition-all shrink-0 z-10 self-center ml-2"
                      title="Étudier ce sujet avec Maître Solon"
                    >
                      <Sparkles size={10} className="text-indigo-600 animate-pulse shrink-0" />
                      <span>Étudier</span>
                    </button>
                  </div>

                  {/* Summary points preview */}
                  {f.summaryPoints && f.summaryPoints.some((p: string) => p.trim() !== '') && (
                    <div className="mb-4 flex gap-1 overflow-x-auto no-scrollbar pb-1">
                      {f.summaryPoints.filter((p: string) => p.trim() !== '').map((p: string, i: number) => (
                        <div key={i} className="shrink-0 bg-bg-secondary px-2 py-1 rounded-lg border border-border">
                          <p className="text-[10px] text-text-secondary whitespace-nowrap">
                            <span className="font-bold text-accent mr-1">#{i+1}</span>
                            {p.length > 25 ? p.substring(0, 25) + '...' : p}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="caption text-text-tertiary mb-3 italic">Dernière apparition : {f.derniere_apparition}</p>
                  <p className="body text-text-secondary line-clamp-2 leading-relaxed">{f.justification}</p>
                </Card>
              </motion.div>
            );
          })
        )}

        {activeTab === 'archive' && (
          <div className="space-y-space-6 pb-20">
            <div className="p-space-4 bg-gradient-to-br from-amber-50 to-amber-100/50 rounded-2xl border border-amber-200/50 relative overflow-hidden">
              <div className="relative z-10 flex items-center space-x-3 text-amber-900">
                <History size={18} className="text-amber-600" />
                <span className="body-medium font-bold">Annales Flash {activeMatiere}</span>
              </div>
              <p className="caption text-amber-800/80 mt-1 relative z-10">Accède instantanément aux sujets réels tombés ces dernières années.</p>
              <div className="absolute -right-4 -bottom-4 opacity-5 text-amber-900 rotate-12">
                <History size={80} />
              </div>
            </div>

            {currentData.archive_complete.length > 0 ? (
              currentData.archive_complete.map((yearGroup: any) => {
                const isExpanded = expandedYears.includes(yearGroup.annee);
                return (
                  <div key={yearGroup.annee} className="bg-white rounded-2xl border border-border overflow-hidden">
                    <button 
                      onClick={() => toggleYear(yearGroup.annee)}
                      className="w-full px-5 py-4 flex items-center justify-between hover:bg-bg-tertiary transition-colors"
                    >
                      <div className="flex items-center space-x-3">
                        <span className="h3 text-text-primary">{yearGroup.annee}</span>
                        <Badge variant="secondary" className="text-[10px]">{yearGroup.sujets.length} sujets</Badge>
                      </div>
                      <ChevronRight 
                        size={20} 
                        className={cn("text-text-tertiary transition-transform duration-300", isExpanded && "rotate-90")} 
                      />
                    </button>
                    
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden border-t border-border bg-bg-secondary/30"
                        >
                          <div className="p-4 space-y-3">
                            {/* Annale Document Link (Simulated) */}
                            <div className="mb-4">
                              <button className="w-full p-3 bg-white border border-border rounded-xl flex items-center space-x-3 hover:border-accent transition-colors shadow-sm">
                                <div className="w-10 h-10 rounded-lg bg-rose-50 flex items-center justify-center text-rose-500">
                                  <FileText size={20} />
                                </div>
                                <div className="text-left">
                                  <p className="body-medium font-bold text-text-primary leading-none">Cahier d'épreuve {yearGroup.annee}</p>
                                  <p className="small text-text-tertiary mt-1">PDF • {activeMatiere}</p>
                                </div>
                              </button>
                            </div>

                            <div className="space-y-3">
                              {yearGroup.sujets.map((sujet: any, idx: number) => (
                                <Card 
                                  key={idx} 
                                  className="p-4 border-l-4 border-accent/20 cursor-pointer hover:bg-white hover:shadow-md transition-all active:scale-[0.98]"
                                  onClick={() => setSelectedArchiveSubject({ ...sujet, annee: yearGroup.annee })}
                                >
                                  <div className="body-medium text-text-primary leading-snug font-medium line-clamp-3 overflow-hidden markdown-body prose prose-slate prose-p:m-0">
                                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                      {`"${sujet.enonce}"`}
                                    </ReactMarkdown>
                                  </div>
                                  <div className="flex items-center justify-between mt-3">
                                    <Badge variant="secondary" className="text-[9px] uppercase font-bold tracking-widest bg-bg-tertiary text-text-secondary border-none">
                                      {sujet.format.replace('_', ' ')}
                                    </Badge>
                                    <span className="text-[10px] text-text-tertiary font-bold opacity-60">#{sujet.theme_id}</span>
                                  </div>
                                </Card>
                              ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mb-4">
                  <History size={32} className="text-text-tertiary" />
                </div>
                <h3 className="h3 text-text-primary">Données en cours de saisie</h3>
                <p className="caption text-text-secondary mt-1 px-8">Nous numérisons actuellement les archives pour {activeMatiere}.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedArchiveSubject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-space-5">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60"
              onClick={() => setSelectedArchiveSubject(null)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-radius-card p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <Badge variant="accent">{selectedArchiveSubject.annee}</Badge>
                <button 
                  onClick={() => setSelectedArchiveSubject(null)}
                  className="p-1 text-text-tertiary hover:text-text-primary transition-colors"
                >
                  <Settings size={20} className="rotate-45" />
                </button>
              </div>
              <h2 className="h2 text-text-primary mb-4 font-bold">Énoncé du sujet</h2>
              <div className="p-4 bg-bg-secondary rounded-xl mb-6">
                <div className="body-large text-text-primary italic leading-relaxed markdown-body prose prose-slate prose-p:m-0">
                  <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                    {`« ${selectedArchiveSubject.enonce} »`}
                  </ReactMarkdown>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-3 bg-bg-tertiary rounded-xl">
                  <p className="caption text-text-tertiary uppercase font-bold text-[10px]">Format</p>
                  <p className="body-medium text-text-primary mt-1 font-bold">{selectedArchiveSubject.format.replace('_', ' ')}</p>
                </div>
                <div className="p-3 bg-bg-tertiary rounded-xl">
                  <p className="caption text-text-tertiary uppercase font-bold text-[10px]">Thème</p>
                  <p className="body-medium text-text-primary mt-1 font-bold">#{selectedArchiveSubject.theme_id}</p>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <Button 
                  variant="primary" 
                  fullWidth 
                  onClick={() => {
                    const theme = currentData.themes.find((t: any) => t.id === selectedArchiveSubject.theme_id);
                    setInitialChatQuery(`Je souhaite étudier le sujet de Bac ${selectedArchiveSubject.annee} : "${selectedArchiveSubject.enonce}".\n\nCe sujet concerne le thème : **${theme?.nom || selectedArchiveSubject.theme_id}**. Peux-tu me donner la solution détaillée et m'expliquer le raisonnement ?`);
                    setGlobalActiveTab('chat');
                    setSelectedArchiveSubject(null);
                  }}
                  className="flex items-center justify-center gap-2"
                >
                  <MessageSquare size={18} />
                  <span>Étudier ce sujet</span>
                </Button>
                <Button 
                  variant="secondary" 
                  fullWidth 
                  onClick={() => setSelectedArchiveSubject(null)}
                >
                  Fermer
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};


const ForecastDetail = ({ forecast, nbAnnees, activeMatiere, onBack }: { forecast: any; nbAnnees: number; activeMatiere: string; onBack: () => void }) => {
  const { toggleForecastMastery, masteredForecastIds, setChatSubjectContext, setActiveTab: setGlobalActiveTab, setInitialChatQuery } = useStore();
  const isMastered = masteredForecastIds.includes(forecast.id);

  const handleStudyWithAI = () => {
    setInitialChatQuery(`Je souhaite réviser le thème : **${forecast.nom}** en **${activeMatiere}**.\n\nPeux-tu m'expliquer les points clés de ce sujet ?`);
    setGlobalActiveTab('chat');
  };

  return (
    <div className="flex flex-col h-full bg-bg-secondary">
      {/* Header */}
      <div className="h-14 px-space-5 bg-white border-b border-border flex items-center justify-between shrink-0 sticky top-0 z-30">
        <div className="flex items-center">
          <button onClick={onBack} className="p-2 -ml-2">
            <ChevronLeft size={20} className="text-text-primary" />
          </button>
          <span className="h3 ml-1 font-bold">Détails Pronostic</span>
        </div>
        <button 
          onClick={() => toggleForecastMastery(forecast.id)}
          className={cn(
            "p-2 rounded-xl transition-all",
            isMastered ? "text-success bg-success/10 scale-110" : "text-text-tertiary"
          )}
        >
          {isMastered ? <SquareCheckBig size={22} /> : <Square size={22} />}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar p-space-5 space-y-space-6 pb-24">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-2 mb-2">
            {forecast.difficulty && (
              <Badge 
                variant="secondary" 
                className={cn(
                  "px-2 py-0.5 text-[10px] uppercase",
                  forecast.difficulty === 'facile' ? "bg-green-100 text-green-700" :
                  forecast.difficulty === 'moyen' ? "bg-amber-100 text-amber-700" :
                  "bg-rose-100 text-rose-700"
                )}
              >
                Difficulté : {forecast.difficulty}
              </Badge>
            )}
          </div>
          <h1 className="display mb-space-4">{forecast.nom}</h1>

          {/* Points Clés (Dernière Minute) */}
          {forecast.summaryPoints && forecast.summaryPoints.some((p: string) => p.trim() !== '') && (
            <Card className="mb-space-6 bg-accent/5 border-dashed border-accent/20">
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="text-accent" size={20} />
                <h3 className="h3 font-bold">Dernière Minute</h3>
              </div>
              <div className="space-y-3">
                {forecast.summaryPoints.filter((p: string) => p.trim() !== '').map((point: string, i: number) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-5 h-5 bg-accent text-white rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <div className="body-medium text-text-primary flex-1 markdown-body prose prose-slate prose-p:m-0">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>{point}</ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-space-2 mb-space-6">
            <Card className="flex flex-col items-center justify-center py-4 px-1 text-center">
              <span className="text-[10px] text-text-secondary mb-1">Fréquence</span>
              <span className="caption-bold">{forecast.nb_apparitions} / {nbAnnees} ans</span>
            </Card>
            <Card className="flex flex-col items-center justify-center py-4 px-1 text-center">
              <span className="text-[10px] text-text-secondary mb-1">Dernière</span>
              <span className="caption-bold">{forecast.annees?.[forecast.annees.length - 1] || forecast.derniere_apparition || 'N/A'}</span>
            </Card>
            <Card className="flex flex-col items-center justify-center py-4 px-1 text-center">
              <span className="text-[10px] text-text-secondary mb-1">Tendance</span>
              <div className="flex items-center text-accent">
                {forecast.tendance === 'en_hausse' && <TrendingUp size={14} className="mr-1" />}
                {forecast.tendance === 'en_baisse' && <TrendingDown size={14} className="mr-1" />}
                <span className="caption-bold uppercase">{forecast.tendance?.replace('en_', '') || 'Alerte'}</span>
              </div>
            </Card>
          </div>

          {/* Solon Advice */}
          <Card className="mb-space-6 border-l-4 border-accent relative overflow-hidden">
            <div className="flex items-center space-x-3 mb-space-3">
              <div className="w-10 h-10 rounded-full bg-surface-dark flex items-center justify-center text-white text-xs font-bold shrink-0">S</div>
              <span className="h2 text-text-primary">Conseil de Maître Solon</span>
            </div>
            <div className="body-medium text-text-secondary italic markdown-body prose prose-slate prose-p:m-0">
              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                {forecast.conseil_solon ? `"${forecast.conseil_solon}"` : 'Pas de conseil disponible.'}
              </ReactMarkdown>
            </div>
          </Card>

          {/* Past Subjects (The Core) */}
          <section className="mb-space-6">
            <h3 className="caption-bold text-text-secondary uppercase tracking-widest mb-space-4">Tous les sujets passés</h3>
            <div className="space-y-space-4">
              {forecast.sujets_passes?.map((sujet: any, idx: number) => (
                <div key={idx} className="relative pl-space-5 pb-space-4 border-l border-border last:pb-0">
                  <div className="absolute left-[-5px] top-0 w-[9px] h-[9px] rounded-full bg-accent" />
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="caption-bold text-text-primary">{sujet.annee}</span>
                    <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-auto uppercase">
                      {sujet.format?.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="body text-text-secondary leading-relaxed markdown-body prose prose-slate prose-p:m-0">
                    <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                      {`"${sujet.enonce}"`}
                    </ReactMarkdown>
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {sujet.sous_themes?.map((st: string) => (
                      <span key={st} className="text-[9px] bg-bg-tertiary text-text-tertiary px-1.5 py-0.5 rounded">#{st}</span>
                    ))}
                  </div>
                </div>
              ))}
              {(!forecast.sujets_passes || forecast.sujets_passes.length === 0) && (
                <p className="caption text-text-tertiary italic">Aucun détail de sujet disponible.</p>
              )}
            </div>
          </section>

          {/* Formats Synthesis */}
          <section className="mb-space-6">
            <h3 className="caption-bold text-text-secondary uppercase tracking-widest mb-space-4">Synthèse des formats</h3>
            <div className="space-y-3">
              {forecast.sous_themes_frequents?.map((st: any, i: number) => {
                const percentage = (st.nb / forecast.nb_apparitions) * 100;
                return (
                  <div key={i} className="space-y-1">
                    <div className="flex justify-between items-end">
                      <span className="text-xs text-text-primary">{st.nom}</span>
                      <span className="text-[10px] text-text-tertiary">{st.nb} fois</span>
                    </div>
                    <div className="h-1.5 w-full bg-bg-tertiary rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${percentage}%` }}
                        className="h-full bg-accent/60"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
          
          {/* Resource Links */}
          <section className="mb-space-6">
            <h3 className="caption-bold text-text-secondary uppercase tracking-widest mb-space-4">Ressources associées</h3>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => {
                  const { setActiveTab, setCurrentView } = useStore.getState();
                  setActiveTab('podcast');
                  onBack();
                }}
                className="p-4 bg-white border border-border rounded-xl flex flex-col items-center gap-2 hover:border-accent transition-colors"
                id="link-podcast"
              >
                <Mic className="text-accent" size={20} />
                <span className="caption-bold text-text-primary">Podcasts</span>
              </button>
              <button 
                onClick={handleStudyWithAI}
                className="p-4 bg-white border border-border rounded-xl flex flex-col items-center gap-2 hover:border-accent transition-colors"
                id="link-chat"
              >
                <MessageSquare className="text-accent" size={20} />
                <span className="caption-bold text-text-primary">Révision Chat</span>
              </button>
            </div>
          </section>

          <Button 
            fullWidth 
            className="mt-8 transition-all"
            variant={isMastered ? "secondary" : "primary"}
            onClick={() => {
              if (!isMastered) toggleForecastMastery(forecast.id);
            }}
          >
            {isMastered ? "Déjà maîtrisé ✓" : "Sujet maîtrisé !"}
          </Button>
        </motion.div>
      </div>
    </div>
  );
};
