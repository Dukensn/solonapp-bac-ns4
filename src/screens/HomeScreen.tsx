import React, { useState, useEffect, useCallback } from 'react';
import { useStore, SubjectStatus } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Chip } from '../components/ui/Chip';
import { Button } from '../components/ui/Button';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import {
  BellPlus,
  Calendar,
  Clock,
  Bell,
  SquareCheckBig,
  Square,
  BookOpen,
  FileText,
  ChevronRight,
  Brain,
  ListFilter,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getSubjectIcon } from '../lib/icons';
import { AlarmModal } from '../components/AlarmModal';
import { MasteryConfirmModal } from '../components/MasteryConfirmModal';

const CircularProgress = ({ percentage, size = 64, strokeWidth = 5 }: { percentage: number, size?: number, strokeWidth?: number }) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-bg-tertiary"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-accent"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-bold text-text-primary leading-none">
          {Math.round(percentage)}%
        </span>
      </div>
    </div>
  );
};

const getInitials = (name: string | undefined | null) => {
  if (!name) return 'ES';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return 'ES';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};



// Store usage
export const HomeScreen = () => {
  const {
    user,
    alarms,
    removeAlarm,
    filiere,
    examDate,
    subjectStatuses,
    subjects,
    updateSubjectStatus,
    setCurrentView,
    setActiveTab,
    dailyGoalsCompleted,
    completeDailyGoal,
    checkAndResetDailyState,
    setInitialChatQuery,
    selectedSubjectId,
  } = useStore();
  const [activeFilter, setActiveFilter] = useState('suggestion');
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [isAlarmModalOpen, setIsAlarmModalOpen] = useState(false);
  const [selectedSubjectIdForAlarm, setSelectedSubjectIdForAlarm] = useState<string | undefined>(undefined);
  
  // Past Exam Interactive Companion Modal State
  const [selectedPastExam, setSelectedPastExam] = useState<any | null>(null);
  const [examSuccessAlert, setExamSuccessAlert] = useState(false);
  
  // Mastery Modal State
  const [isMasteryModalOpen, setIsMasteryModalOpen] = useState(false);
  const [selectedSubjectForMastery, setSelectedSubjectForMastery] = useState<{id: string, title: string} | null>(null);

  const [dayProgress, setDayProgress] = useState(0);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    checkAndResetDailyState();
  }, [checkAndResetDailyState]);

  // Bug #7 fix : nettoyage automatique des alarmes expirées depuis plus d'1 heure
  useEffect(() => {
    const oneHourAgo = Date.now() - 60 * 60_000;
    alarms
      .filter(a => a.time < oneHourAgo)
      .forEach(a => removeAlarm(a.id));
  }, []); // une seule fois au montage

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const calculateProgress = () => {
      const currentTime = new Date();
      const start = new Date();
      start.setHours(7, 0, 0, 0); // 7 AM
      const end = new Date();
      end.setHours(19, 0, 0, 0); // 7 PM
      
      const total = end.getTime() - start.getTime();
      const elapsed = currentTime.getTime() - start.getTime();
      
      if (currentTime < start) setDayProgress(0);
      else if (currentTime > end) setDayProgress(100);
      else setDayProgress((elapsed / total) * 100);
    };

    calculateProgress();
    const interval = setInterval(calculateProgress, 60000); // Update every minute
    return () => clearInterval(interval);
  }, []);

  const filters = [
    'Ma Filière', 
    'Tous', 
    'Philosophie', 
    'Mathématiques', 
    'SVT', 
    'Physique', 
    'Chimie', 
    'Histoire', 
    'Géographie', 
    'Français', 
    'Créole', 
    'Anglais', 
    'Espagnol', 
    'Économie', 
    'Citoyenneté', 
    'EPS', 
    'Informatique'
  ];

  const getStatus = (id: string, defaultStatus: string): SubjectStatus => {
    return subjectStatuses[id] || (defaultStatus as SubjectStatus);
  };

  // Calculate countdown
  const [eYear, eMonth, eDay] = (examDate || '2026-07-13').split('-').map(Number);
  const examDateObj = new Date(eYear, eMonth - 1, eDay);
  
  // Calculate exact diff for live feel
  const diffTime = examDateObj.getTime() - now.getTime();
  const daysRemaining = Math.max(0, Math.floor(diffTime / (1000 * 60 * 60 * 24)));
  const hoursRemaining = Math.max(0, Math.floor((diffTime % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)));
  
  const isUrgent = daysRemaining < 7;
  const examYear = examDateObj.getFullYear();

  const formattedExamDate = new Intl.DateTimeFormat('fr-FR', { 
    weekday: 'long', 
    day: 'numeric', 
    month: 'long' 
  }).format(examDateObj).replace(/^\w/, (c) => c.toUpperCase());

  const filteredSubjects = subjects.filter(subject => {
    if (activeFilter === 'suggestion') {
      const status = getStatus(subject.id, subject.statut);
      return status !== 'valide' && subject.filiere.includes(filiere as any);
    }
    if (activeFilter === 'Ma Filière') {
      return subject.filiere.includes(filiere as any);
    }
    if (activeFilter === 'Tous') return true;
    return subject.matiere === activeFilter;
  });

  const handleMasteryToggle = (e: React.MouseEvent, id: string, title: string, currentStatus: SubjectStatus) => {
    e.stopPropagation();
    if (currentStatus === 'valide') {
      updateSubjectStatus(id, 'aider');
    } else {
      setSelectedSubjectForMastery({ id, title });
      setIsMasteryModalOpen(true);
    }
  };

  return (
    <div className="flex-1 flex flex-col bg-bg-secondary w-full h-full overflow-y-auto no-scrollbar pb-24">
      {/* Header with Title & Notification */}
      <div className="pt-12 px-space-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div 
            onClick={() => setActiveTab('profile')}
            className="w-[44px] h-[44px] bg-gradient-to-br from-[#1E3A5F] to-[#0B1A30] border border-[#FFB300]/60 hover:border-[#FFB300] shadow-md rounded-2xl flex items-center justify-center text-[#FFB300] font-black text-sm tracking-wider select-none shrink-0 cursor-pointer transition-all duration-300 hover:shadow-lg"
            title="Mon Profil"
          >
            {getInitials(user?.name)}
          </div>
          <div>
            <h1 className="h2 font-black text-text-primary leading-tight">SolonApp</h1>
            <p className="caption text-text-secondary leading-none mt-0.5">Prêt pour tes révisions ?</p>
          </div>
        </div>
        <div className="flex items-center gap-2" />
      </div>

      {/* 1. Countdown Banner & News */}
      <div className="p-space-5 space-y-4">
        <Card className={cn(
          "overflow-hidden relative border-none p-6 shadow-xl",
          isUrgent ? "bg-gradient-to-br from-rose-500 to-rose-600" : "bg-gradient-to-br from-accent to-accent-dark"
        )}>
          <div className="relative z-10 flex items-center justify-between">
            <div className="space-y-1">
              <p className="caption-bold text-white/70 uppercase tracking-widest">Baccalauréat {examYear}</p>
              <div className="flex items-baseline gap-2">
                <motion.span 
                  key={daysRemaining}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-5xl font-black text-white italic"
                >
                  {daysRemaining}
                </motion.span>
                <div className="flex flex-col -space-y-1">
                  <span className="h2 text-white font-bold opacity-90 truncate leading-none">
                    {daysRemaining === 1 ? 'Jour' : 'Jours'}
                  </span>
                  <span className="text-[10px] font-black text-white/60 uppercase tracking-tighter">
                    Restants {hoursRemaining > 0 && `• ${hoursRemaining}h`}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-white/60">
                <Calendar size={14} />
                <span className="text-[11px] font-medium tracking-wide">{formattedExamDate}</span>
              </div>
            </div>
            
            <div className="bg-white/10 p-3 rounded-full backdrop-blur-md">
              <CircularProgress percentage={dayProgress} size={70} strokeWidth={6} />
            </div>
          </div>

          {/* Background decorative elements */}
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-12 -left-12 w-32 h-32 bg-black/10 rounded-full blur-2xl pointer-events-none" />
        </Card>
      </div>

      {/* Outils Rapides (Compact) */}
      <div className="px-space-5 mb-space-6 grid grid-cols-2 gap-3">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setCurrentView('focus_session')}
          className="p-3 bg-white border border-border rounded-2xl flex items-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:border-text-tertiary/60 transition-all text-left cursor-pointer"
        >
          <div className="w-9 h-9 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
            <Brain size={18} className="text-indigo-600" />
          </div>
          <div>
            <p className="font-bold text-text-primary text-sm leading-tight">Mode Focus</p>
          </div>
        </motion.button>

        <motion.button 
          whileTap={{ scale: 0.98 }}
          onClick={() => setActiveTab('library')}
          className="p-3 bg-white border border-border rounded-2xl flex items-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.04)] hover:border-text-tertiary/60 transition-all text-left cursor-pointer"
        >
          <div className="w-9 h-9 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center shrink-0">
            <BookOpen size={18} className="text-amber-600" />
          </div>
          <div>
            <p className="font-bold text-text-primary text-sm leading-tight">Bibliothèque</p>
          </div>
        </motion.button>
      </div>

      {/* 3. Subjects List */}
      <div className="flex-1 px-space-5 overflow-visible">
        <div className="flex items-center justify-between mb-space-4">
          <h1 className="h1">Révisions</h1>
          
          <div className="relative">
            <button 
              onClick={() => setShowSortMenu(!showSortMenu)}
              className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-border shadow-sm active:scale-95 transition-transform"
            >
              <ListFilter size={16} className="text-accent" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-text-secondary">Trier</span>
            </button>

            <AnimatePresence>
              {showSortMenu && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setShowSortMenu(false)}
                    className="fixed inset-0 z-[60] bg-black/10 backdrop-blur-sm" 
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-12 w-56 bg-white/80 backdrop-blur-xl rounded-2xl shadow-2xl border border-border/50 z-[70] overflow-hidden"
                  >
                    <div className="p-3 bg-bg-secondary border-b border-border">
                      <span className="caption-bold text-text-tertiary uppercase tracking-widest text-[9px]">Options de tri</span>
                    </div>
                    <div className="p-1">
                      <button 
                        onClick={() => { setActiveFilter('suggestion'); setShowSortMenu(false); }}
                        className={cn(
                          "w-full text-left px-4 py-2.5 rounded-xl transition-colors flex items-center justify-between",
                          activeFilter === 'suggestion' ? "bg-accent/5 text-accent font-bold" : "text-text-secondary hover:bg-bg-secondary"
                        )}
                      >
                        <span className="text-xs">Suggestions</span>
                        {activeFilter === 'suggestion' && <SquareCheckBig size={14} />}
                      </button>
                      <button 
                        onClick={() => { setActiveFilter('Ma Filière'); setShowSortMenu(false); }}
                        className={cn(
                          "w-full text-left px-4 py-2.5 rounded-xl transition-colors flex items-center justify-between",
                          activeFilter === 'Ma Filière' ? "bg-accent/5 text-accent font-bold" : "text-text-secondary hover:bg-bg-secondary"
                        )}
                      >
                        <span className="text-xs">Ma Filière ({filiere})</span>
                        {activeFilter === 'Ma Filière' && <SquareCheckBig size={14} />}
                      </button>
                      <button 
                        onClick={() => { setActiveFilter('Tous'); setShowSortMenu(false); }}
                        className={cn(
                          "w-full text-left px-4 py-2.5 rounded-xl transition-colors flex items-center justify-between",
                          activeFilter === 'Tous' ? "bg-accent/5 text-accent font-bold" : "text-text-secondary hover:bg-bg-secondary"
                        )}
                      >
                        <span className="text-xs">Tous les sujets</span>
                        {activeFilter === 'Tous' && <SquareCheckBig size={14} />}
                      </button>
                    </div>
                    <div className="p-2 border-t border-border grid grid-cols-2 gap-1 bg-bg-secondary">
                      {['SVT', 'SES', 'SMP', 'LLA'].map(f => (
                        <button
                          key={f}
                          onClick={() => { setActiveFilter(f === filiere ? 'Ma Filière' : f); setShowSortMenu(false); }}
                          className={cn(
                            "p-2 rounded-lg text-[10px] font-bold transition-all uppercase tracking-tighter",
                            activeFilter === f ? "bg-accent text-white" : "bg-white text-text-tertiary hover:bg-bg-tertiary"
                          )}
                        >
                          Filière {f}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
        
        {/* Horizontal Chips - Displaying just subjects filter */}
        <div className="flex space-x-2 overflow-x-auto pb-4 -mx-5 px-5 no-scrollbar">
          {filters.slice(2).map(filter => (
            <Chip 
              key={filter} 
              label={filter} 
              active={activeFilter === filter} 
              onClick={() => setActiveFilter(filter)}
            />
          ))}
        </div>

        {/* Subjects Grid */}
        <div className="space-y-space-4 mt-2">
          {filteredSubjects.map((subject, idx) => {
            const status = getStatus(subject.id, subject.statut);
            const isValidated = status === 'valide';

            // Alarmes associées à ce sujet
            const subjectAlarms = alarms.filter(a => a.subjectId === subject.id);
            const nowTs = Date.now();
            const hasFutureAlarm = subjectAlarms.some(a => a.time > nowTs + 5 * 60000);
            const hasImminentAlarm = subjectAlarms.some(a => a.time <= nowTs + 5 * 60000);

            let bellColorClass = "text-text-secondary bg-white border-border hover:border-neutral-950 hover:text-neutral-950 shadow-sm";
            if (hasFutureAlarm || hasImminentAlarm) {
              bellColorClass = "bg-neutral-950 border-neutral-950 text-white shadow-sm";
            }

            return (
              <motion.div
                key={subject.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <Card
                  className={cn(
                    "relative flex flex-col justify-between p-5 transition-all border-l-[5px] rounded-card group overflow-hidden min-h-[160px] h-auto pb-5",
                    isValidated
                      ? "border-success/30 bg-success/[0.015]"
                      : subject.matiere === 'Philosophie' ? "border-neutral-700" :
                        subject.matiere === 'Mathématiques' ? "border-blue-500" :
                        subject.matiere === 'SVT' ? "border-emerald-600" :
                        "border-accent"
                  )}
                  onClick={() => {
                    const { setSelectedSubject, setCurrentView } = useStore.getState();
                    setSelectedSubject(subject.id);
                    setCurrentView('subject_detail');
                  }}
                >
                  {/* Icône watermark en arrière-plan */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none opacity-[0.025] scale-[6.5] text-text-primary transition-transform group-hover:scale-[7.5] duration-1000">
                    {getSubjectIcon(subject.title, subject.matiere)}
                  </div>

                  <div className="relative z-10 flex flex-col h-full justify-between">
                    <div className="flex items-start justify-between space-x-4">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="caption-bold text-text-tertiary uppercase tracking-widest text-[9px]">
                            {subject.matiere}
                          </span>
                        </div>
                        <div className={cn(
                          "h4 transition-all line-clamp-3 leading-tight mb-1 text-sm md:text-base",
                          isValidated ? "text-text-tertiary line-through font-medium" : "text-text-primary font-bold group-hover:text-accent"
                        )}>
                          <ReactMarkdown
                            remarkPlugins={[remarkMath]}
                            rehypePlugins={[rehypeKatex]}
                            components={{ p: ({node, ...props}) => <span {...props} /> }}
                          >
                            {subject.title}
                          </ReactMarkdown>
                        </div>
                        {subject.description && (
                          <div className="text-[10px] text-text-tertiary line-clamp-2 leading-snug opacity-80 group-hover:opacity-100 transition-opacity">
                            <ReactMarkdown
                              remarkPlugins={[remarkMath]}
                              rehypePlugins={[rehypeKatex]}
                              components={{ p: ({node, ...props}) => <span {...props} /> }}
                            >
                              {subject.description}
                            </ReactMarkdown>
                          </div>
                        )}
                      </div>

                      {/* Bouton mastery */}
                      <button
                        onClick={(e) => handleMasteryToggle(e, subject.id, subject.title, status)}
                        className={cn(
                          "flex flex-col items-center gap-1.5 transition-all transform hover:scale-110 shrink-0 mt-1",
                          isValidated ? "text-success" : "text-text-tertiary/40 group-hover:text-accent/60"
                        )}
                      >
                        <div className="flex flex-col items-center gap-1">
                          {isValidated ? (
                            <SquareCheckBig size={32} />
                          ) : (
                            <div className="relative flex flex-col items-center">
                              <Square size={32} />
                              <motion.span
                                animate={{
                                  color: ['#FF6600', '#FF9900', '#FF6600'],
                                  scale: [1, 1.05, 1],
                                  opacity: [0.6, 1, 0.6]
                                }}
                                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                                className="text-[8px] font-black uppercase tracking-tighter text-center leading-none mt-1"
                              >
                                À Valider
                              </motion.span>
                            </div>
                          )}
                          {isValidated && (
                            <span className="text-[8px] font-black uppercase tracking-tighter text-center leading-none">
                              Maîtrisé
                            </span>
                          )}
                        </div>
                      </button>
                    </div>

                    {/* Pied de carte */}
                    <div className="flex items-center justify-between mt-auto pt-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1.5 px-2.5 py-1 bg-bg-secondary rounded-full border border-border">
                          <Clock size={12} className="text-text-tertiary" />
                          <span className="text-[11px] font-bold text-text-secondary">{subject.duree}</span>
                        </div>
                        {isValidated && (
                          <span className="text-[10px] font-bold text-success uppercase tracking-wider">Maîtrisé</span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2">
                        {/* Bouton Étudier avec l'IA */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setInitialChatQuery(`Je souhaite étudier le sujet de cours : **${subject.title}** (${subject.matiere}).\n\nPeux-tu m'expliquer ce cours en détail de manière très simple et avec des exemples ?`);
                            setActiveTab('chat');
                          }}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-700 rounded-xl flex items-center space-x-1.5 font-black text-[10px] uppercase tracking-wide transition-all"
                          title="Étudier avec Maître Solon"
                        >
                          <Sparkles size={11} className="text-indigo-600 shrink-0" />
                          <span>Étudier</span>
                        </button>

                        {/* Bouton alarme */}
                        <button
                          className={cn(
                            "p-2.5 rounded-xl transition-all border",
                            isValidated ? "text-success bg-white border-success/20 shadow-none opacity-50" : bellColorClass,
                            (hasFutureAlarm || hasImminentAlarm) && "animate-pulse"
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedSubjectIdForAlarm(subject.id);
                            setIsAlarmModalOpen(true);
                          }}
                        >
                          <Bell
                            size={18}
                            fill={(hasFutureAlarm || hasImminentAlarm) ? "currentColor" : "none"}
                            className={cn((hasFutureAlarm || hasImminentAlarm) && "text-accent")}
                          />
                        </button>

                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-text-tertiary group-hover:translate-x-1 transition-transform">
                          <ChevronRight size={22} />
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* FAB "Nouvelle alarme" */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => {
          setSelectedSubjectIdForAlarm(undefined);
          setIsAlarmModalOpen(true);
        }}
        className="fixed bottom-24 right-5 w-14 h-14 bg-accent rounded-full flex items-center justify-center shadow-lg text-white z-50 overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-black/20 to-transparent pointer-events-none" />
        <BellPlus size={28} className="relative z-10" />
      </motion.button>

      <AlarmModal 
        isOpen={isAlarmModalOpen} 
        onClose={() => setIsAlarmModalOpen(false)} 
        initialSubjectId={selectedSubjectIdForAlarm}
      />

      <MasteryConfirmModal
        isOpen={isMasteryModalOpen}
        onClose={() => setIsMasteryModalOpen(false)}
        subjectTitle={selectedSubjectForMastery?.title || ''}
        onConfirm={() => {
          if (selectedSubjectForMastery) {
            updateSubjectStatus(selectedSubjectForMastery.id, 'valide');
          }
        }}
      />

      {/* Interactive Past Exam Study Companion Modal */}
      <AnimatePresence>
        {selectedPastExam && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPastExam(null)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 max-w-md mx-auto bg-white rounded-t-[32px] p-6 shadow-2xl z-[110] border-t border-border pb-12"
            >
              <div className="w-12 h-1.5 bg-bg-tertiary rounded-full mx-auto mb-6" />
              
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shadow-sm">
                    <FileText size={20} />
                  </div>
                  <div>
                    <span className="text-[10px] font-black uppercase text-indigo-600 tracking-widest bg-indigo-50 px-2 py-0.5 rounded-full">
                      Baccalauréat {selectedPastExam.year}
                    </span>
                    <h3 className="h3 font-black text-text-primary leading-tight mt-1 max-w-[200px] truncate">
                      {selectedPastExam.title}
                    </h3>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedPastExam(null)}
                  className="p-1.5 bg-bg-secondary hover:bg-bg-tertiary text-text-secondary rounded-full transition-colors shrink-0"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4 my-6">
                <div className="p-4 bg-bg-secondary rounded-2xl border border-border/50">
                  <span className="caption-bold text-text-tertiary uppercase tracking-wider text-[8.5px]">Aperçu du sujet</span>
                  <p className="small text-text-secondary mt-1 leading-relaxed">
                    Ce sujet officiel est essentiel pour tester votre préparation. Il cible les compétences clés évaluées au Baccalauréat Haïtien pour la filière <span className="font-extrabold text-indigo-600">{selectedPastExam.filiere.join(', ')}</span>.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-center">
                  <div className="p-3 bg-bg-secondary rounded-xl border border-border/50">
                    <span className="text-[9px] font-bold text-text-tertiary uppercase leading-none block">Matière</span>
                    <span className="text-xs font-black text-text-primary mt-1 block truncate">{selectedPastExam.matiere}</span>
                  </div>
                  <div className="p-3 bg-bg-secondary rounded-xl border border-border/50">
                    <span className="text-[9px] font-bold text-text-tertiary uppercase leading-none block">Filières</span>
                    <span className="text-xs font-black text-text-primary mt-1 block truncate">{selectedPastExam.filiere.join(', ')}</span>
                  </div>
                </div>
              </div>

              {/* Success animation overlay inside card */}
              <AnimatePresence>
                {examSuccessAlert && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="absolute inset-0 bg-white/95 rounded-t-[32px] p-6 flex flex-col items-center justify-center text-center z-10"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{ duration: 0.4 }}
                      className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4"
                    >
                      <CheckCircle2 size={36} />
                    </motion.div>
                    <h3 className="h3 font-black text-emerald-600">Sujet révisé !</h3>
                    <p className="small text-text-secondary mt-1 font-bold">Félicitations, tu as gagné <strong className="text-emerald-600">+50 XP</strong> !</p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-3 shrink-0">
                <Button
                  fullWidth
                  onClick={() => selectedPastExam.url && window.open(selectedPastExam.url, '_blank')}
                  className="bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/10 h-12"
                >
                  <FileText size={18} className="mr-2" />
                  Ouvrir le PDF Officiel
                </Button>

                <Button
                  fullWidth
                  variant="secondary"
                  onClick={() => {
                    setInitialChatQuery(`Bonjour Maître Solon, aide-moi à réviser le sujet d'examen de ${selectedPastExam.matiere} (BACCALAURÉAT ${selectedPastExam.year}) : "${selectedPastExam.title}".`);
                    setActiveTab('chat');
                    setSelectedPastExam(null);
                  }}
                  className="border-indigo-200 text-indigo-700 hover:bg-indigo-50 h-12 text-xs"
                >
                  <Sparkles size={16} className="mr-2 text-indigo-600" />
                  Poser des questions au Tuteur IA
                </Button>

                <button
                  onClick={() => {
                    completeDailyGoal('exam');
                    setExamSuccessAlert(true);
                    setTimeout(() => {
                      setExamSuccessAlert(false);
                      setSelectedPastExam(null);
                    }, 2000);
                  }}
                  className={cn(
                    "w-full text-center py-3 text-xs font-black uppercase tracking-wider rounded-xl transition-all border h-12",
                    dailyGoalsCompleted.includes('exam')
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white hover:bg-bg-secondary text-text-secondary border-border"
                  )}
                >
                  {dailyGoalsCompleted.includes('exam') ? "Sujet déjà validé !" : "J'ai fini de réviser ce sujet (+50 XP)"}
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
};
