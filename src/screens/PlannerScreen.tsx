import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useStore, RoutineTask, TaskType } from '../store/useStore';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { 
  CalendarDays, 
  Moon, 
  Sun, 
  School, 
  BookOpen, 
  Coffee, 
  Plus,
  Clock,
  Trash2,
  Edit2,
  X,
  Check
} from 'lucide-react';
import { cn } from '../lib/utils';

const TASK_TYPES: { type: TaskType; label: string; icon: any; color: string }[] = [
  { type: 'sleep', label: 'Sommeil', icon: Moon, color: 'bg-indigo-500' },
  { type: 'school', label: 'École', icon: School, color: 'bg-emerald-500' },
  { type: 'study', label: 'Étude', icon: BookOpen, color: 'bg-accent' },
  { type: 'rest', label: 'Repos', icon: Coffee, color: 'bg-amber-500' },
  { type: 'custom', label: 'Autre', icon: Clock, color: 'bg-slate-500' },
];

const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export const PlannerScreen = () => {
  const { routineTasks, addRoutineTask, updateRoutineTask, removeRoutineTask, toggleRoutineTask } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<RoutineTask | null>(null);

  // Form state
  const [title, setTitle] = useState('');
  const [type, setType] = useState<TaskType>('study');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('09:00');
  const [selectedDays, setSelectedDays] = useState<number[]>([1,2,3,4,5]);

  const openModal = (task?: RoutineTask) => {
    if (task) {
      setEditingTask(task);
      setTitle(task.title);
      setType(task.type);
      setStartTime(task.startTime);
      setEndTime(task.endTime);
      setSelectedDays(task.days);
    } else {
      setEditingTask(null);
      setTitle('');
      setType('study');
      setStartTime('16:00');
      setEndTime('18:00');
      setSelectedDays([1,2,3,4,5]);
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (!title) return;
    
    if (editingTask) {
      updateRoutineTask(editingTask.id, {
        title,
        type,
        startTime,
        endTime,
        days: selectedDays
      });
    } else {
      addRoutineTask({
        title,
        type,
        startTime,
        endTime,
        days: selectedDays,
        isActive: true
      });
    }
    setIsModalOpen(false);
  };

  const toggleDay = (dayIndex: number) => {
    if (selectedDays.includes(dayIndex)) {
      setSelectedDays(selectedDays.filter(d => d !== dayIndex));
    } else {
      setSelectedDays([...selectedDays, dayIndex].sort());
    }
  };

  // Sort tasks by time
  const sortedTasks = [...routineTasks].sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="flex-1 flex flex-col bg-bg-secondary w-full h-full overflow-y-auto pb-24">
      <div className="pt-12 px-5 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center">
            <CalendarDays size={24} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="h1">Mon Agenda</h1>
            <p className="small text-text-secondary">Organise ta journée pour réussir</p>
          </div>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {sortedTasks.length === 0 ? (
          <div className="text-center py-12 px-6 bg-white rounded-3xl border border-dashed border-border">
            <CalendarDays size={48} className="mx-auto text-text-tertiary/50 mb-4" />
            <h3 className="h3 text-text-primary mb-2">Aucune activité prévue</h3>
            <p className="small text-text-secondary mb-6">Ajoute tes heures de sommeil, de cours et de révisions pour structurer ta journée.</p>
            <Button onClick={() => openModal()} className="mx-auto">
              Créer mon programme
            </Button>
          </div>
        ) : (
          <div className="space-y-4 relative">
            <div className="absolute left-6 top-4 bottom-4 w-0.5 bg-border -z-10" />
            
            {sortedTasks.map(task => {
              const taskInfo = TASK_TYPES.find(t => t.type === task.type) || TASK_TYPES[4];
              const Icon = taskInfo.icon;
              
              return (
                <Card key={task.id} className={cn(
                  "p-4 flex gap-4 transition-opacity",
                  !task.isActive && "opacity-50"
                )}>
                  <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white shadow-sm",
                    taskInfo.color
                  )}>
                    <Icon size={20} />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className={cn("font-bold text-sm", !task.isActive && "line-through")}>
                          {task.title}
                        </h3>
                        <p className="text-xs text-text-secondary flex items-center gap-1 mt-0.5">
                          <Clock size={12} />
                          {task.startTime} - {task.endTime}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <button 
                          onClick={() => openModal(task)}
                          className="p-1.5 text-text-tertiary hover:text-accent transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => toggleRoutineTask(task.id)}
                          className={cn(
                            "p-1.5 transition-colors rounded-full",
                            task.isActive ? "text-success hover:bg-success/10" : "text-text-tertiary hover:bg-bg-tertiary"
                          )}
                        >
                          <Check size={16} />
                        </button>
                      </div>
                    </div>
                    
                    <div className="flex gap-1 mt-3">
                      {DAYS.map((day, i) => (
                        <span key={i} className={cn(
                          "w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold",
                          task.days.includes(i) ? "bg-bg-tertiary text-text-primary" : "text-border"
                        )}>
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => openModal()}
        className="fixed bottom-24 right-5 w-14 h-14 bg-indigo-600 rounded-full flex items-center justify-center shadow-lg text-white z-40"
      >
        <Plus size={28} />
      </motion.button>

      {/* Modal d'édition */}
      <AnimatePresence>
        {isModalOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 bg-white rounded-t-[32px] p-6 shadow-2xl z-50 pb-safe"
            >
              <div className="flex justify-between items-center mb-6">
                <h2 className="h3">{editingTask ? 'Modifier' : 'Nouvelle activité'}</h2>
                <button onClick={() => setIsModalOpen(false)} className="p-2 bg-bg-secondary rounded-full">
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="caption-bold text-text-tertiary mb-2 block uppercase">Type</label>
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {TASK_TYPES.map(t => {
                      const Icon = t.icon;
                      return (
                        <button
                          key={t.type}
                          onClick={() => setType(t.type)}
                          className={cn(
                            "flex flex-col items-center gap-1.5 p-3 rounded-2xl min-w-[72px] border transition-all",
                            type === t.type ? `border-transparent text-white ${t.color}` : "bg-bg-secondary border-border text-text-secondary"
                          )}
                        >
                          <Icon size={20} />
                          <span className="text-[10px] font-bold">{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="caption-bold text-text-tertiary mb-2 block uppercase">Titre</label>
                  <input
                    type="text"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="Ex: Révision Maths"
                    className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm font-medium focus:outline-none focus:border-accent"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="caption-bold text-text-tertiary mb-2 block uppercase">Début</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={e => setStartTime(e.target.value)}
                      className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-accent"
                    />
                  </div>
                  <div>
                    <label className="caption-bold text-text-tertiary mb-2 block uppercase">Fin</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={e => setEndTime(e.target.value)}
                      className="w-full bg-bg-secondary border border-border rounded-xl px-4 py-3 text-sm font-bold focus:outline-none focus:border-accent"
                    />
                  </div>
                </div>

                <div>
                  <label className="caption-bold text-text-tertiary mb-2 block uppercase">Jours</label>
                  <div className="flex justify-between gap-1">
                    {DAYS.map((day, index) => (
                      <button
                        key={index}
                        onClick={() => toggleDay(index)}
                        className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs transition-colors",
                          selectedDays.includes(index) ? "bg-accent text-white shadow-md" : "bg-bg-secondary text-text-secondary border border-border"
                        )}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-8">
                {editingTask && (
                  <Button 
                    variant="secondary"
                    className="!bg-danger/10 !text-danger !border-danger/20 shrink-0 px-4"
                    onClick={() => {
                      removeRoutineTask(editingTask.id);
                      setIsModalOpen(false);
                    }}
                  >
                    <Trash2 size={20} />
                  </Button>
                )}
                <Button fullWidth onClick={handleSave} disabled={!title}>
                  Enregistrer
                </Button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
