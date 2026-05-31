import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore } from '../store/useStore';
import {
  X, Brain, Smile, Meh, Frown, Coffee, Moon,
  Play, Pause, Square, AlertTriangle, ShieldCheck, Timer, Repeat
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { cn } from '../lib/utils';
import { CircularProgress } from '../components/ui/CircularProgress';

type FocusStep = 'prep' | 'stability' | 'study' | 'break' | 'done';

export const FocusSessionScreen = () => {
  const { setCurrentView, addXP } = useStore();
  const [step, setStep] = useState<FocusStep>('prep');

  // Prep state
  const [mood, setMood] = useState<'great' | 'okay' | 'tired' | null>(null);
  const [hasRested, setHasRested] = useState<boolean | null>(null);
  const [stabilityTimeMin, setStabilityTimeMin] = useState(3);   // défaut 3 min
  const [studyTimeMin, setStudyTimeMin] = useState(25);
  const [breakTimeMin, setBreakTimeMin] = useState(5);
  const [cyclesCount, setCyclesCount] = useState(3);             // nb de cycles étude+pause

  // Timer state
  const [timeLeft, setTimeLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [totalTimeForCurrentStep, setTotalTimeForCurrentStep] = useState(1);
  const [currentCycle, setCurrentCycle] = useState(1);

  const isAfternoon = new Date().getHours() >= 12;

  // Calcul de la durée totale prévue
  const totalPlannedMin = stabilityTimeMin + cyclesCount * (studyTimeMin + breakTimeMin);

  // ── Timer logic ──────────────────────────────────────────
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    } else if (isRunning && timeLeft === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (step === 'stability') {
      startStudy(1);
    } else if (step === 'study') {
      startBreak();
    } else if (step === 'break') {
      if (currentCycle < cyclesCount) {
        const nextCycle = currentCycle + 1;
        setCurrentCycle(nextCycle);
        startStudy(nextCycle);
      } else {
        setStep('done');
        addXP(50 * cyclesCount);
      }
    }
  };

  const startStability = () => {
    setCurrentCycle(1);
    setStep('stability');
    const seconds = stabilityTimeMin * 60;
    setTimeLeft(seconds);
    setTotalTimeForCurrentStep(seconds);
    setIsRunning(true);
  };

  const startStudy = (cycle?: number) => {
    if (cycle !== undefined) setCurrentCycle(cycle);
    setStep('study');
    const seconds = studyTimeMin * 60;
    setTimeLeft(seconds);
    setTotalTimeForCurrentStep(seconds);
    setIsRunning(true);
  };

  const startBreak = () => {
    setStep('break');
    const seconds = breakTimeMin * 60;
    setTimeLeft(seconds);
    setTotalTimeForCurrentStep(seconds);
    setIsRunning(true);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const formatDuration = (min: number) => {
    if (min < 60) return `${min} min`;
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : `${h}h`;
  };

  // ── Prep screen ──────────────────────────────────────────
  const renderPrep = () => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="flex flex-col h-full px-6 py-8 pb-12 overflow-y-auto no-scrollbar"
    >
      <div className="flex justify-between items-center mb-8">
        <h1 className="h2 font-black text-white">Session d'Étude</h1>
        <button
          onClick={() => setCurrentView('main')}
          className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
        >
          <X size={24} className="text-white" />
        </button>
      </div>

      <div className="space-y-8 flex-1">
        {/* Mood */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-white text-center">Comment te sens-tu ?</h2>
          <div className="flex justify-center gap-4">
            {[
              { key: 'great', icon: <span className="text-3xl">😊</span>, label: 'En forme', border: 'border-success', bg: 'bg-success/20' },
              { key: 'okay',  icon: <span className="text-3xl">😐</span>, label: 'Moyen',   border: 'border-amber-400', bg: 'bg-amber-400/20' },
              { key: 'tired', icon: <span className="text-3xl">😴</span>, label: 'Fatigué', border: 'border-danger', bg: 'bg-danger/20' },
            ].map(m => (
              <button
                key={m.key}
                onClick={() => setMood(m.key as any)}
                className={cn(
                  "p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2",
                  mood === m.key ? `${m.border} ${m.bg}` : "border-white/10 bg-white/5 hover:bg-white/10"
                )}
              >
                {m.icon}
                <span className="text-xs font-bold text-white">{m.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Rest check (après-midi) */}
        {isAfternoon && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white text-center">As-tu pris le temps de te reposer ?</h2>
            <div className="flex justify-center gap-4">
              <button
                onClick={() => setHasRested(true)}
                className={cn("px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border-2",
                  hasRested === true ? "border-indigo-400 bg-indigo-500/20 text-indigo-300" : "border-white/10 bg-white/5 text-white/60")}
              >
                <Coffee size={18} /> Oui
              </button>
              <button
                onClick={() => setHasRested(false)}
                className={cn("px-6 py-3 rounded-xl font-bold transition-all flex items-center gap-2 border-2",
                  hasRested === false ? "border-rose-400 bg-rose-500/20 text-rose-300" : "border-white/10 bg-white/5 text-white/60")}
              >
                <Moon size={18} /> Non
              </button>
            </div>
          </div>
        )}

        {/* Configuration */}
        <div className="bg-white/5 rounded-3xl p-6 space-y-6 border border-white/10">

          {/* Nombre de cycles */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Repeat size={14} className="text-violet-400" />
                <label className="text-sm font-bold text-white/80">Nombre de cycles</label>
              </div>
              <span className="text-violet-400 font-black">{cyclesCount}×</span>
            </div>
            <input
              type="range" min="1" max="6" step="1" value={cyclesCount}
              onChange={e => setCyclesCount(Number(e.target.value))}
              className="w-full accent-violet-400"
            />
            <div className="flex justify-between text-[10px] text-white/30 mt-1">
              <span>1 cycle</span><span>6 cycles</span>
            </div>
          </div>

          {/* Stabilité */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Brain size={14} className="text-indigo-400" />
                <label className="text-sm font-bold text-white/80">Stabilité (Préparation)</label>
              </div>
              <span className="text-accent font-black">{stabilityTimeMin} min</span>
            </div>
            <input
              type="range" min="1" max="5" value={stabilityTimeMin}
              onChange={e => setStabilityTimeMin(Number(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="flex justify-between text-[10px] text-white/30 mt-1">
              <span>1 min</span><span>5 min</span>
            </div>
          </div>

          {/* Durée d'Étude */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Timer size={14} className="text-amber-400" />
                <label className="text-sm font-bold text-white/80">Durée d'Étude</label>
              </div>
              <span className="text-amber-400 font-black">{studyTimeMin} min</span>
            </div>
            <input
              type="range" min="10" max="60" step="5" value={studyTimeMin}
              onChange={e => setStudyTimeMin(Number(e.target.value))}
              className="w-full accent-amber-400"
            />
            <div className="flex justify-between text-[10px] text-white/30 mt-1">
              <span>10 min</span><span>60 min</span>
            </div>
          </div>

          {/* Durée de Pause */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-2">
                <Coffee size={14} className="text-emerald-400" />
                <label className="text-sm font-bold text-white/80">Durée de Pause</label>
              </div>
              <span className="text-emerald-400 font-black">{breakTimeMin} min</span>
            </div>
            <input
              type="range" min="2" max="15" step="1" value={breakTimeMin}
              onChange={e => setBreakTimeMin(Number(e.target.value))}
              className="w-full accent-emerald-400"
            />
            <div className="flex justify-between text-[10px] text-white/30 mt-1">
              <span>2 min</span><span>15 min</span>
            </div>
          </div>
        </div>

        {/* Résumé de la session planifiée */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <p className="text-[10px] font-black text-white/40 uppercase tracking-widest mb-3">Plan de ta session</p>
          <div className="flex items-center gap-2 flex-wrap">
            {/* Stabilité */}
            <span className="px-2.5 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-[11px] font-bold">
              🧘 {stabilityTimeMin} min
            </span>
            {Array.from({ length: cyclesCount }).map((_, i) => (
              <React.Fragment key={i}>
                <span className="text-white/20">→</span>
                <span className="px-2.5 py-1 bg-amber-500/20 text-amber-300 rounded-full text-[11px] font-bold">
                  📚 {studyTimeMin} min
                </span>
                <span className="text-white/20">→</span>
                <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-[11px] font-bold">
                  ☕ {breakTimeMin} min
                </span>
              </React.Fragment>
            ))}
          </div>
          <p className="text-xs font-bold text-white/50 mt-3">
            Durée totale estimée :{' '}
            <span className="text-white font-black">{formatDuration(totalPlannedMin)}</span>
          </p>
        </div>
      </div>

      <Button
        fullWidth
        size="lg"
        onClick={startStability}
        disabled={!mood || (isAfternoon && hasRested === null)}
        className="mt-6 !bg-white !text-neutral-950 font-black text-lg py-5 shadow-[0_6px_0_#d4d4d4] active:shadow-none active:translate-y-[6px] transition-all disabled:opacity-40"
      >
        COMMENCER
      </Button>
    </motion.div>
  );

  // ── Stability screen ─────────────────────────────────────
  const renderStability = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center h-full px-6 relative"
    >
      <button
        onClick={() => { setIsRunning(false); setCurrentView('main'); }}
        className="absolute top-8 right-6 p-2 text-white/50 hover:text-white transition-colors"
      >
        <X size={24} />
      </button>

      <div className="text-center mb-12 space-y-4">
        <Brain size={48} className="mx-auto text-indigo-400" />
        <h2 className="h2 text-white">Sas de décompression</h2>
        <p className="text-indigo-200 max-w-xs mx-auto leading-relaxed">
          Ferme les yeux. Respire profondément. Vide ton esprit des distractions.
        </p>
      </div>

      <div className="relative mb-12">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute inset-0 bg-indigo-500/20 rounded-full blur-2xl"
        />
        <div className="relative z-10 w-48 h-48 border-4 border-indigo-500/30 rounded-full flex items-center justify-center">
          <span className="text-5xl font-black text-white">{formatTime(timeLeft)}</span>
        </div>
      </div>

      <p className="text-white/40 text-sm mb-6">
        {cyclesCount} cycle{cyclesCount > 1 ? 's' : ''} d'étude · {studyTimeMin} min / {breakTimeMin} min pause
      </p>

      <Button
        variant="secondary"
        className="!bg-white/10 !text-white !border-none hover:!bg-white/20"
        onClick={() => startStudy(1)}
      >
        Je suis prêt, commencer →
      </Button>
    </motion.div>
  );

  // ── Study screen ─────────────────────────────────────────
  const renderStudy = () => {
    const progress = ((totalTimeForCurrentStep - timeLeft) / totalTimeForCurrentStep) * 100;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center h-full px-6 py-8 relative bg-neutral-950"
      >
        <button
          onClick={() => {
            const ok = window.confirm("Veux-tu vraiment arrêter ta session d'étude ?");
            if (ok) { setIsRunning(false); setCurrentView('main'); }
          }}
          className="absolute top-8 right-6 p-2 text-white/50 hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        {/* Badge concentration */}
        <div className="text-center mt-8 mb-6 space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-danger/20 text-danger rounded-full mb-2">
            <AlertTriangle size={16} />
            <span className="text-xs font-bold uppercase tracking-wider">Mode Concentration</span>
          </div>
          <h2 className="h2 text-white">Concentre-toi.</h2>
          <p className="text-white/50 text-sm">Éloigne tout ce qui peut te distraire.</p>
        </div>

        {/* Indicateur de cycle */}
        <div className="flex items-center gap-2 mb-8">
          {Array.from({ length: cyclesCount }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "rounded-full transition-all",
                i + 1 < currentCycle  ? "w-3 h-3 bg-success"            : // fait
                i + 1 === currentCycle ? "w-4 h-4 bg-accent ring-2 ring-accent/40" : // en cours
                                         "w-3 h-3 bg-white/20"            // à venir
              )}
            />
          ))}
          <span className="text-white/40 text-xs font-bold ml-1">
            {currentCycle}/{cyclesCount}
          </span>
        </div>

        {/* Chrono circulaire */}
        <div className="relative flex-1 flex items-center justify-center w-full max-w-[280px] aspect-square mb-8">
          <div className="absolute inset-0 transform -rotate-90">
            <CircularProgress
              percentage={progress}
              size={280}
              strokeWidth={8}
              color="#FFB300"
              emptyColor="rgba(255,255,255,0.1)"
            />
          </div>
          <div className="flex flex-col items-center">
            <span className="text-6xl font-black text-white tabular-nums tracking-tighter">
              {formatTime(timeLeft)}
            </span>
            <span className="text-sm font-bold text-accent uppercase tracking-widest mt-2">
              Cycle {currentCycle} · Étude
            </span>
          </div>
        </div>

        {/* Contrôles */}
        <div className="flex gap-4 pb-4">
          <button
            onClick={() => setIsRunning(!isRunning)}
            className="w-16 h-16 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
          >
            {isRunning ? <Pause size={28} /> : <Play size={28} className="ml-1" />}
          </button>
          <button
            onClick={() => {
              const ok = window.confirm("Veux-tu vraiment arrêter ta session d'étude ?");
              if (ok) { setIsRunning(false); setCurrentView('main'); }
            }}
            className="w-16 h-16 bg-danger/20 rounded-full flex items-center justify-center text-danger hover:bg-danger/30 transition-colors"
          >
            <Square size={24} className="fill-current" />
          </button>
        </div>
      </motion.div>
    );
  };

  // ── Break screen ─────────────────────────────────────────
  const renderBreak = () => {
    const isLastCycle = currentCycle >= cyclesCount;
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="flex flex-col items-center justify-center h-full px-6 relative bg-emerald-950"
      >
        <div className="text-center mb-8 space-y-4">
          <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-2">
            <Coffee size={40} className="text-emerald-400" />
          </div>
          <h2 className="h2 text-white">Pause bien méritée 🎉</h2>
          <p className="text-emerald-200 max-w-xs mx-auto leading-relaxed">
            Lève-toi, marche un peu et bois de l'eau. Ton cerveau absorbe mieux quand il se repose.
          </p>
        </div>

        {/* Indicateur de cycle */}
        <div className="flex items-center gap-2 mb-8">
          {Array.from({ length: cyclesCount }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "rounded-full transition-all",
                i + 1 <= currentCycle ? "w-4 h-4 bg-emerald-400" : "w-3 h-3 bg-white/20"
              )}
            />
          ))}
          <span className="text-white/40 text-xs font-bold ml-1">
            {currentCycle}/{cyclesCount}
          </span>
        </div>

        {/* Chrono */}
        <div className="text-7xl font-black text-white tabular-nums mb-10">
          {formatTime(timeLeft)}
        </div>

        {isLastCycle ? (
          <Button
            onClick={() => {
              setIsRunning(false);
              setStep('done');
              addXP(50 * cyclesCount);
            }}
            className="!bg-emerald-500 !text-white"
          >
            Terminer la session (+{50 * cyclesCount} XP)
          </Button>
        ) : (
          <div className="space-y-3 w-full max-w-xs">
            <p className="text-emerald-300/60 text-xs text-center">
              Prochain cycle : {currentCycle + 1}/{cyclesCount} — {studyTimeMin} min d'étude
            </p>
            <Button
              onClick={() => {
                const nextCycle = currentCycle + 1;
                setCurrentCycle(nextCycle);
                startStudy(nextCycle);
              }}
              variant="secondary"
              className="!bg-white/10 !text-white !border-none hover:!bg-white/20 w-full"
            >
              Je suis prêt → Cycle suivant
            </Button>
          </div>
        )}
      </motion.div>
    );
  };

  // ── Done screen ──────────────────────────────────────────
  const renderDone = () => (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="flex flex-col items-center justify-center h-full px-6 text-center"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: [0, 1.15, 1] }}
        transition={{ duration: 0.5 }}
        className="w-24 h-24 bg-success/20 rounded-full flex items-center justify-center mb-6"
      >
        <ShieldCheck size={48} className="text-success" />
      </motion.div>

      <h2 className="h1 text-white mb-2">Bravo ! 🏆</h2>
      <p className="text-white/70 mb-2">
        Tu as complété{' '}
        <span className="font-black text-accent">{cyclesCount} cycle{cyclesCount > 1 ? 's' : ''}</span>{' '}
        d'étude avec pauses.
      </p>
      <p className="text-accent font-black text-lg mb-8">+{50 * cyclesCount} XP gagnés !</p>

      <div className="w-full max-w-xs space-y-3">
        <Button
          fullWidth
          onClick={() => { setCurrentView('main'); }}
          className="!bg-white !text-neutral-950 px-8 font-black"
        >
          Retour à l'accueil
        </Button>
        <Button
          fullWidth
          variant="secondary"
          onClick={() => {
            setStep('prep');
            setCurrentCycle(1);
            setMood(null);
            setHasRested(null);
          }}
          className="!bg-white/10 !text-white !border-none hover:!bg-white/20"
        >
          Nouvelle session
        </Button>
      </div>
    </motion.div>
  );

  // ── Root render ──────────────────────────────────────────
  return (
    <div className="fixed inset-0 bg-neutral-900 z-50 overflow-hidden">
      <AnimatePresence mode="wait">
        {step === 'prep'      && <motion.div key="prep"      className="h-full">{renderPrep()}</motion.div>}
        {step === 'stability' && <motion.div key="stability" className="h-full">{renderStability()}</motion.div>}
        {step === 'study'     && <motion.div key="study"     className="h-full">{renderStudy()}</motion.div>}
        {step === 'break'     && <motion.div key="break"     className="h-full">{renderBreak()}</motion.div>}
        {step === 'done'      && <motion.div key="done"      className="h-full">{renderDone()}</motion.div>}
      </AnimatePresence>
    </div>
  );
};
