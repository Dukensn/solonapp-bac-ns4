import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, Clock, BookOpen, Mic, SquareCheckBig, FileText, Headphones, Sparkles, ChevronDown } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useStore, SubjectStatus } from '../store/useStore';
import { cn } from '../lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { MasteryConfirmModal } from '../components/MasteryConfirmModal';
import { Badge } from '../components/ui/Badge';
import { getSubjectStudyGuide } from '../data/subjectStudyGuides';

export const SubjectDetailScreen = () => {
  const { 
    selectedSubjectId, 
    setSelectedSubject, 
    setCurrentView, 
    subjectStatuses, 
    updateSubjectStatus, 
    setChatSubjectContext, 
    setActiveTab,
    subjects,
    podcasts,
    setSelectedPodcastId,
    setInitialChatQuery
  } = useStore();
  
  const [isMasteryModalOpen, setIsMasteryModalOpen] = useState(false);
  const [openQuizIndex, setOpenQuizIndex] = useState<number | null>(null);
  const [activeSegment, setActiveSegment] = useState<'cours' | 'points' | 'methode' | 'quiz'>('cours');
  
  const subject = subjects.find(s => s.id === selectedSubjectId);

  if (!subject) return null;

  const currentStatus = subjectStatuses[subject.id] || (subject.statut as SubjectStatus);

  // Retrieve the highly detailed study guide for this subject
  const staticGuide = getSubjectStudyGuide(subject.id, subject.title, subject.matiere);
  const guide = {
    essentiel: subject.studyGuideEssentiel !== undefined ? subject.studyGuideEssentiel : staticGuide.essentiel,
    pointsClefs: subject.studyGuidePointsClefs !== undefined ? subject.studyGuidePointsClefs : staticGuide.pointsClefs,
    reperesBac: subject.studyGuideReperesBac !== undefined ? subject.studyGuideReperesBac : staticGuide.reperesBac,
    quiz: subject.studyGuideQuiz !== undefined ? subject.studyGuideQuiz : staticGuide.quiz,
  };

  // Find linked podcast in the library
  const relatedPodcast = podcasts.find(
    p => p.id === subject.podcastId || 
    p.title.toLowerCase().includes(subject.title.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-slate-50/50 relative">
      {/* 🧭 Minimalist Header bar with back action and "Casque Audio" Podcast integration inline */}
      <div className="h-14 px-4 bg-white border-b border-slate-100 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1">
          <button 
            onClick={() => {
              setSelectedSubject(null);
              setCurrentView('main');
            }}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-slate-50 transition-colors"
            aria-label="Retour"
          >
            <ChevronLeft size={20} className="text-slate-800" />
          </button>
          <div>
            <span className="text-[10px] uppercase font-black tracking-widest text-indigo-600 block leading-tight">
              {subject.matiere}
            </span>
          </div>
        </div>

        {relatedPodcast && (
          <button
            onClick={() => {
              setSelectedPodcastId(relatedPodcast.id);
              setActiveTab('podcast');
            }}
            title="Écouter l'enregistrement audio"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/50 text-indigo-700 hover:bg-indigo-100/80 transition-all font-bold text-xs"
          >
            <Headphones size={13} className="text-indigo-600 animate-bounce" />
            <span className="tracking-tight">Écouter l'audio</span>
          </button>
        )}
      </div>

      {/* Main content scroll block */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 pb-24 space-y-4">
        {/* Title Block & status badge */}
        <div className="flex items-start justify-between gap-4 max-w-xl mx-auto">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg md:text-xl font-extrabold text-slate-900 leading-snug tracking-tight">
              {subject.title}
            </h1>
            <p className="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
              <Clock size={11} />
              <span>{subject.duree} de révision attentive</span>
            </p>
          </div>
          {currentStatus === 'valide' && (
            <Badge variant="done" className="shrink-0 bg-emerald-50 text-emerald-700 border border-emerald-100">
              Maîtrisé
            </Badge>
          )}
        </div>

        {/* 📑 Segmented inline Pill selector to switch between revised information cleanly */}
        <div className="bg-slate-100 p-1 rounded-xl flex items-center gap-1 w-full max-w-xl mx-auto border border-slate-200/40 shrink-0">
          <button
            onClick={() => setActiveSegment('cours')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all rounded-lg",
              activeSegment === 'cours' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Cours
          </button>
          <button
            onClick={() => setActiveSegment('points')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all rounded-lg",
              activeSegment === 'points' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Points Clés
          </button>
          <button
            onClick={() => setActiveSegment('methode')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all rounded-lg",
              activeSegment === 'methode' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Méthode
          </button>
          <button
            onClick={() => setActiveSegment('quiz')}
            className={cn(
              "flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all rounded-lg",
              activeSegment === 'quiz' ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
            )}
          >
            Quiz
          </button>
        </div>

        {/* 🤍 Core White bubble for text & minimal illustrations */}
        <motion.div 
          layout
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-250/70 p-5 md:p-6 rounded-2xl shadow-sm text-sm text-slate-800 leading-relaxed max-w-xl mx-auto min-h-[220px]"
        >
          {activeSegment === 'cours' && (
            <ReactMarkdown
              remarkPlugins={[remarkMath]}
              rehypePlugins={[rehypeKatex]}
              components={{
                p: ({ children }) => <p className="mb-4 last:mb-0 text-slate-750 font-medium leading-relaxed">{children}</p>,
                h4: ({ children }) => <h4 className="font-extrabold text-sm text-slate-900 mt-5 mb-2 flex items-center gap-1.5">{children}</h4>,
                h3: ({ children }) => <h3 className="font-black text-sm text-slate-900 mt-6 mb-3 border-b border-slate-50 pb-1">{children}</h3>,
                ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1 text-slate-600">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1 text-slate-600">{children}</ol>,
                li: ({ children }) => <li className="text-sm font-medium">{children}</li>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-indigo-500 bg-indigo-50/20 px-3 py-1.5 rounded-r-lg my-4 text-slate-700 italic font-semibold">
                    {children}
                  </blockquote>
                ),
                img: ({ src, alt }) => (
                  <div className="my-5 flex flex-col items-center justify-center">
                    <img
                      src={src}
                      alt={alt || "Illustration scientifique"}
                      className="max-w-full rounded-xl border border-slate-100 shadow-sm max-h-48 object-cover hover:scale-[1.01] transition-all duration-200"
                      referrerPolicy="no-referrer"
                    />
                    {alt && (
                      <span className="text-[9px] text-slate-400 mt-2 font-mono tracking-tight text-center block">
                        {alt}
                      </span>
                    )}
                  </div>
                )
              }}
            >
              {guide.essentiel}
            </ReactMarkdown>
          )}

          {activeSegment === 'points' && (
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider block">
                Points clés fondamentaux (LaTeX disponible)
              </span>
              <div className="grid grid-cols-1 gap-2.5">
                {guide.pointsClefs.map((pt, idx) => (
                  <div key={idx} className="p-3 bg-slate-50/50 border border-slate-150 rounded-xl flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-50 border border-indigo-150/40 flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-black text-indigo-700">
                      {idx + 1}
                    </div>
                    <div className="text-xs text-slate-750 font-bold leading-relaxed markdown-body-inline">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {pt}
                      </ReactMarkdown>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSegment === 'methode' && (
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase text-amber-600 tracking-wider block">
                Note Méthodologique & Recommandation Bac
              </span>
              <div className="text-xs text-slate-750 font-bold leading-relaxed markdown-body-inline bg-amber-50/30 p-4 border border-amber-100 rounded-xl">
                <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                  {guide.reperesBac}
                </ReactMarkdown>
              </div>
            </div>
          )}

          {activeSegment === 'quiz' && (
            <div className="space-y-4">
              <span className="text-[10px] font-black uppercase text-indigo-600 tracking-wider block">
                Auto-Évaluation interactive (LaTeX actif)
              </span>
              <div className="space-y-3">
                {guide.quiz.map((q, idx) => {
                  const isOpened = openQuizIndex === idx;
                  return (
                    <div key={idx} className="bg-slate-50/40 border border-slate-200/60 rounded-xl overflow-hidden shadow-xs">
                      <button
                        onClick={() => setOpenQuizIndex(isOpened ? null : idx)}
                        className="w-full p-3 text-left flex items-center justify-between text-xs font-bold text-slate-800 bg-slate-50/30 hover:bg-slate-100 transition-colors"
                      >
                        <div className="pr-4 flex items-center gap-2">
                          <span className="shrink-0 text-[10px] bg-indigo-50 text-indigo-600 border border-indigo-100/40 px-1.5 py-0.5 rounded font-black">
                            Q{idx + 1}
                          </span>
                          <div className="inline-block markdown-body-inline text-slate-800 font-bold">
                            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                              {q.question}
                            </ReactMarkdown>
                          </div>
                        </div>
                        <ChevronDown size={14} className={cn("text-slate-400 transition-transform shrink-0", isOpened && "rotate-180")} />
                      </button>
                      {isOpened && (
                        <div className="p-3 bg-white border-t border-slate-100 text-xs leading-relaxed animate-fade-in animate-duration-150">
                          <div className="flex items-start gap-2">
                            <span className="text-[8px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-100/60 px-1.5 py-0.5 rounded shrink-0 mt-0.5">
                              RÉPONSE
                            </span>
                            <div className="font-bold text-slate-900 markdown-body-inline">
                              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                                {q.rps}
                              </ReactMarkdown>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </motion.div>

        {/* Bottom clean action buttons container */}
        <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto pt-2">
          <Button 
            onClick={() => {
              setInitialChatQuery(`Je souhaite réviser le cours de Bac sur : **${subject.title}** (${subject.matiere}).\n\nPeux-tu m'expliquer ce cours en détail de manière très simple, claire et progressive et me poser ensuite 3 questions clés pour le Bac ?`);
              setActiveTab('chat');
            }}
            className="flex items-center justify-center space-x-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 h-auto text-xs font-bold uppercase tracking-wider shadow-sm shrink-0"
          >
            <Sparkles size={14} className="animate-pulse" />
            <span>Étudier avec l'IA</span>
          </Button>
          
          <Button 
            onClick={() => setCurrentView('oral_test')}
            className="flex items-center justify-center space-x-1.5 bg-white text-slate-800 border border-slate-250 hover:bg-slate-50 hover:border-slate-350 rounded-xl py-2.5 h-auto text-xs font-bold uppercase tracking-wider shadow-sm"
          >
            <Mic size={14} className="text-indigo-600 animate-pulse" />
            <span>Test oral Lea</span>
          </Button>

          <Button 
            variant={currentStatus === 'valide' ? 'secondary' : 'primary'}
            className={cn(
              "flex items-center justify-center space-x-1.5 rounded-xl py-2.5 h-auto text-xs font-bold uppercase tracking-wider col-span-2",
              currentStatus !== 'valide' && "bg-emerald-600 hover:bg-emerald-700 text-white"
            )}
            onClick={() => {
              if (currentStatus === 'valide') {
                updateSubjectStatus(subject.id, 'aider');
              } else {
                setIsMasteryModalOpen(true);
              }
            }}
          >
            {currentStatus === 'valide' ? (
              <span>Dé-valider la maîtrise</span>
            ) : (
              <>
                <SquareCheckBig size={14} />
                <span>Valider la maîtrise</span>
              </>
            )}
          </Button>
        </div>
      </div>

      <MasteryConfirmModal
        isOpen={isMasteryModalOpen}
        onClose={() => setIsMasteryModalOpen(false)}
        subjectTitle={subject.title}
        onConfirm={() => updateSubjectStatus(subject.id, 'valide')}
      />
    </div>
  );
};
