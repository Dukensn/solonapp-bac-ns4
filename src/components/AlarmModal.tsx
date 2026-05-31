/**
 * AlarmModal.tsx
 * ──────────────
 * Modal de gestion des alarmes de révision.
 * - Onglet "Mes Alarmes" : liste + suppression (annulation native incluse)
 * - Onglet "Nouvelle" : création avec sujets dynamiques du store
 *
 * Utilise les notifications natives Capacitor sur Android
 * (alarmes exactes via SCHEDULE_EXACT_ALARM).
 */

import React, { useState, useEffect, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, X, Trash2, Plus, Clock, BellOff, CalendarClock } from 'lucide-react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { useStore } from '../store/useStore';
import { cn } from '@/src/lib/utils';
import {
  requestNotificationPermission,
  scheduleAlarm,
  cancelNotification,
} from '../services/notificationService';

interface AlarmModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSubjectId?: string;
}

export const AlarmModal: React.FC<AlarmModalProps> = ({
  isOpen,
  onClose,
  initialSubjectId,
}) => {
  const { alarms, addAlarm, removeAlarm, subjects } = useStore();

  // ── Onglet actif ─────────────────────────────────────────────────────────
  const [tab, setTab] = useState<'list' | 'new'>('list');

  // ── Form state ────────────────────────────────────────────────────────────
  const [selectedSubject, setSelectedSubject] = useState(
    initialSubjectId || (subjects[0]?.id ?? ''),
  );
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(
    new Date(Date.now() + 30 * 60_000).toTimeString().substring(0, 5),
  );
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ── Reset à l'ouverture ───────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setMessage('');
      if (initialSubjectId) {
        setSelectedSubject(initialSubjectId);
        // Si on ouvre depuis un sujet spécifique → aller directement au formulaire
        setTab('new');
      } else {
        setTab('list');
      }
    }
  }, [isOpen, initialSubjectId]);

  // ── Raccourcis horaires ───────────────────────────────────────────────────
  const setPreset = (type: '15min' | '1h' | 'tomorrow') => {
    const target = new Date();
    if (type === '15min')   target.setTime(target.getTime() + 15 * 60_000);
    else if (type === '1h') target.setTime(target.getTime() + 60 * 60_000);
    else { target.setDate(target.getDate() + 1); target.setHours(8, 0, 0, 0); }
    setDate(target.toISOString().split('T')[0]);
    setTime(target.toTimeString().substring(0, 5));
  };

  // ── Suppression d'une alarme ──────────────────────────────────────────────
  const handleDelete = async (alarm: typeof alarms[number]) => {
    // Annuler la notification native si le capacitorId est persisté
    if (alarm.capacitorId !== undefined) {
      await cancelNotification(alarm.capacitorId);
    }
    removeAlarm(alarm.id);
  };

  // ── Création d'une nouvelle alarme ────────────────────────────────────────
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      // 1. Permission
      const hasPermission = await requestNotificationPermission();
      if (!hasPermission) {
        setError('Veuillez autoriser les notifications dans les paramètres.');
        setLoading(false);
        return;
      }

      // 2. Validation de l'heure
      const scheduledDate = new Date(`${date}T${time}`);
      if (scheduledDate.getTime() <= Date.now()) {
        setError("L'heure programmée doit être dans le futur.");
        setLoading(false);
        return;
      }

      // 3. Contenu de la notification
      const subject = subjects.find((s) => s.id === selectedSubject);
      const title = `⏰ Rappel Révision : ${subject?.title ?? 'Sujet'}`;
      const body =
        message || `Il est temps de réviser ${subject?.matiere ?? 'ta matière'} !`;

      // 4. ID unique — le MÊME est utilisé dans le store ET dans Capacitor
      const alarmId = `alarm-${Date.now()}`;

      // 5. Programmer via Capacitor / fallback Web
      const capacitorId = await scheduleAlarm(
        alarmId,
        title,
        body,
        scheduledDate.getTime(),
        { subjectId: selectedSubject },
      );

      // 6. Sauvegarder dans le store avec les deux IDs
      addAlarm({
        id: alarmId,
        subjectId: selectedSubject,
        time: scheduledDate.getTime(),
        message: message || undefined,
        capacitorId,                  // ← persisté pour l'annulation future
      });

      // Retour à la liste
      setTab('list');
      setMessage('');
    } catch (err) {
      console.error('[Solon] Erreur programmation alarme', err);
      setError('Une erreur est survenue. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  // ── Helpers affichage ─────────────────────────────────────────────────────
  const formatAlarmTime = (ts: number) => {
    const d = new Date(ts);
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  const isAlarmPast = (ts: number) => ts < Date.now();

  // Alarmes triées : à venir d'abord, puis passées
  const sortedAlarms = [...alarms].sort((a, b) => {
    const aFuture = a.time > Date.now();
    const bFuture = b.time > Date.now();
    if (aFuture && !bFuture) return -1;
    if (!aFuture && bFuture) return 1;
    return a.time - b.time;
  });

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-5">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          />

          {/* Panneau */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 60 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="w-full max-w-md relative z-10 bg-white rounded-t-[32px] sm:rounded-3xl shadow-2xl max-h-[85vh] flex flex-col"
          >
            {/* Drag handle (mobile) */}
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mt-3 mb-1 sm:hidden" />

            {/* Header */}
            <div className="flex items-center justify-between px-6 pt-4 pb-3 border-b border-border shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center">
                  <Bell size={18} className="text-accent" />
                </div>
                <h2 className="text-lg font-bold text-text-primary">Alarmes</h2>
                {alarms.filter(a => a.time > Date.now()).length > 0 && (
                  <span className="text-[10px] font-black bg-accent text-white px-2 py-0.5 rounded-full">
                    {alarms.filter(a => a.time > Date.now()).length}
                  </span>
                )}
              </div>
              <button
                onClick={onClose}
                className="p-2 hover:bg-bg-secondary rounded-full transition-colors"
              >
                <X size={20} className="text-text-secondary" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex mx-6 mt-3 bg-bg-secondary rounded-xl p-1 shrink-0">
              <button
                onClick={() => setTab('list')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                  tab === 'list'
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-tertiary hover:text-text-secondary"
                )}
              >
                Mes alarmes ({alarms.length})
              </button>
              <button
                onClick={() => setTab('new')}
                className={cn(
                  "flex-1 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1",
                  tab === 'new'
                    ? "bg-white text-text-primary shadow-sm"
                    : "text-text-tertiary hover:text-text-secondary"
                )}
              >
                <Plus size={12} />
                Nouvelle alarme
              </button>
            </div>

            {/* Contenu scrollable */}
            <div className="flex-1 overflow-y-auto no-scrollbar pb-6">

              {/* ── LISTE DES ALARMES ── */}
              <AnimatePresence mode="wait">
                {tab === 'list' && (
                  <motion.div
                    key="list"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="px-6 pt-4 space-y-3"
                  >
                    {sortedAlarms.length === 0 ? (
                      <div className="text-center py-12 flex flex-col items-center gap-3">
                        <div className="w-16 h-16 bg-bg-secondary rounded-full flex items-center justify-center">
                          <BellOff size={28} className="text-text-tertiary" />
                        </div>
                        <p className="text-sm font-bold text-text-secondary">Aucune alarme programmée</p>
                        <p className="text-xs text-text-tertiary max-w-[220px]">
                          Crée une alarme pour ne jamais oublier de réviser un sujet important.
                        </p>
                        <Button
                          variant="secondary"
                          className="mt-2"
                          onClick={() => setTab('new')}
                        >
                          <Plus size={16} className="mr-1" /> Créer une alarme
                        </Button>
                      </div>
                    ) : (
                      sortedAlarms.map(alarm => {
                        const subj = subjects.find(s => s.id === alarm.subjectId);
                        const past = isAlarmPast(alarm.time);
                        return (
                          <motion.div
                            key={alarm.id}
                            layout
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: past ? 0.5 : 1, y: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className={cn(
                              "flex items-start gap-3 p-4 rounded-2xl border transition-all",
                              past
                                ? "bg-bg-secondary border-border"
                                : "bg-white border-accent/20 shadow-sm"
                            )}
                          >
                            <div className={cn(
                              "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                              past ? "bg-bg-tertiary" : "bg-accent/10"
                            )}>
                              <CalendarClock size={18} className={past ? "text-text-tertiary" : "text-accent"} />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-bold text-text-primary line-clamp-1">
                                {subj?.title ?? 'Sujet inconnu'}
                              </p>
                              <div className="flex items-center gap-1 mt-0.5">
                                <Clock size={11} className="text-text-tertiary shrink-0" />
                                <span className="text-xs text-text-secondary">
                                  {formatAlarmTime(alarm.time)}
                                </span>
                              </div>
                              {alarm.message && (
                                <p className="text-[11px] text-text-tertiary mt-1 line-clamp-1 italic">
                                  "{alarm.message}"
                                </p>
                              )}
                              {past && (
                                <span className="text-[10px] font-bold text-text-tertiary uppercase tracking-wider mt-1 block">
                                  Expirée
                                </span>
                              )}
                            </div>

                            <button
                              onClick={() => handleDelete(alarm)}
                              className="p-2 text-text-tertiary hover:text-danger hover:bg-danger/10 rounded-xl transition-colors shrink-0"
                              title="Supprimer cette alarme"
                            >
                              <Trash2 size={16} />
                            </button>
                          </motion.div>
                        );
                      })
                    )}
                  </motion.div>
                )}

                {/* ── FORMULAIRE NOUVELLE ALARME ── */}
                {tab === 'new' && (
                  <motion.div
                    key="new"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    className="px-6 pt-4"
                  >
                    <form onSubmit={handleSubmit} className="space-y-5">
                      {/* Sélection du sujet — depuis le store */}
                      <div>
                        <label className="text-xs font-semibold block mb-1 text-text-secondary uppercase tracking-wide">
                          Sujet à réviser
                        </label>
                        <select
                          value={selectedSubject}
                          onChange={(e) => setSelectedSubject(e.target.value)}
                          className="w-full h-12 px-4 bg-bg-secondary rounded-xl text-sm outline-none appearance-none focus:ring-2 focus:ring-accent/50 transition-all"
                        >
                          {subjects.map((s) => (
                            <option key={s.id} value={s.id}>
                              [{s.matiere}] {s.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Raccourcis */}
                      <div>
                        <label className="text-xs font-semibold block mb-2 text-text-secondary uppercase tracking-wide">
                          Programmation rapide
                        </label>
                        <div className="flex gap-2">
                          {(['15min', '1h', 'tomorrow'] as const).map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setPreset(preset)}
                              className="flex-1 py-2 px-3 bg-bg-secondary hover:bg-bg-tertiary rounded-lg text-xs font-semibold text-text-primary transition-colors border border-border active:scale-95"
                            >
                              {preset === '15min' ? '+15 min' : preset === '1h' ? '+1 h' : 'Demain 8h'}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Date & Heure */}
                      <div className="flex gap-3">
                        <Input
                          label="Date"
                          type="date"
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          required
                        />
                        <Input
                          label="Heure"
                          type="time"
                          value={time}
                          onChange={(e) => setTime(e.target.value)}
                          required
                        />
                      </div>

                      {/* Message libre */}
                      <Input
                        label="Message (optionnel)"
                        multiline
                        placeholder="Ex : Revoir le cycle de Krebs..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                      />

                      {/* Erreur */}
                      {error && (
                        <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2">
                          {error}
                        </p>
                      )}

                      <Button
                        fullWidth
                        type="submit"
                        disabled={loading}
                        className="mt-2"
                      >
                        {loading ? 'Programmation…' : "⏰ Programmer l'alarme"}
                      </Button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
