import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import initialForecasts from '../data/forecasts.json';
import initialSubjects from '../data/subjects.json';

export type Filiere = 'SVT' | 'LLA' | 'SMP' | 'SES';
export type TabId = 'home' | 'library' | 'agenda' | 'podcast' | 'chat' | 'forecast' | 'profile';
export type ViewId = 'main' | 'subject_detail' | 'oral_test' | 'test_result' | 'admin' | 'subscription' | 'payment' | 'focus_session';
export type SubjectStatus = 'aider' | 'en-cours' | 'valide';
export type TaskType = 'sleep' | 'school' | 'study' | 'rest' | 'custom';

export interface LibraryResource {
  id: string;
  title: string;
  type: 'pdf' | 'article' | 'video' | 'book';
  matiere: string;
  coverImage?: string;
  url?: string;       // Dropbox/web link for PDF
  content?: string;   // Markdown content for Articles
  addedAt: number;
}

export type PublicationType = 'annonce' | 'conseil' | 'motivation' | 'info';
export type PublicationMediaType = 'none' | 'pdf' | 'audio' | 'video' | 'link';

export interface Publication {
  id: string;
  title: string;
  content: string;              // Markdown (peut être vide si le média parle de lui-même)
  type: PublicationType;
  author: string;
  coverImage?: string;
  filieres: Filiere[];          // vide = visible par tous
  isPinned: boolean;
  createdAt: number;
  // ── Média joint (optionnel) ──────────────────────────────────────────
  mediaType?: PublicationMediaType;
  mediaUrl?: string;            // URL Supabase Storage, Dropbox, YouTube…
  mediaLabel?: string;          // Nom affiché (ex. "Cours Photosynthèse.pdf")
}

export interface Subject {
  id: string;
  filiere: Filiere[];
  major_in: Filiere[];
  matiere: string;
  title: string;
  duree: string;
  statut: SubjectStatus;
  description: string;
  exam_context?: string;
  articleUrl?: string; // Link to an article
  podcastId?: string;  // Link to an existing podcast ID
  pdfUrl?: string;     // Link to a PDF file
  
  // Custom Study Guide fields (optional)
  studyGuideEssentiel?: string;
  studyGuidePointsClefs?: string[];
  studyGuideReperesBac?: string;
  studyGuideQuiz?: { question: string; rps: string }[];
}

export interface Podcast {
  id: string;
  title: string;
  matiere: string;
  auteur: string;
  duree: string;
  image: string;
  audioUrl?: string; // URL associated with the podcast
  sourceType?: 'link' | 'upload';
}

export interface Frequent {
  id: string;
  theme: string;
  matiere: string;
  frequence_pct: number;
  tendance: 'hausse' | 'stable' | 'baisse';
  format: string;
  difficulty?: 'facile' | 'moyen' | 'difficile';
  summaryPoints?: string[];
}

export interface AngleMort {
  id: string;
  theme: string;
  matiere: string;
  risque: 'élevé' | 'modéré' | 'faible';
  derniere_apparition: string;
  justification: string;
  difficulty?: 'facile' | 'moyen' | 'difficile';
  summaryPoints?: string[];
}

export interface RoutineTask {
  id: string;
  type: TaskType;
  title: string;
  startTime: string; // HH:mm format
  endTime: string; // HH:mm format
  days: number[]; // 0=Sunday, 1=Monday...
  isActive: boolean;
  icon?: string;
  color?: string;
}

interface UserState {
  filiere: Filiere | null;
  examDate: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  user: {
    name: string;
    email: string;
  } | null;
  selectedSubjectId: string | null;
  currentView: ViewId;
  activeTab: TabId;
  subjectStatuses: Record<string, SubjectStatus>;
  isPremium: boolean;
  subscriptionPlan: 'none' | 'basic' | 'premium';
  aiMessagesUsed: number;
  trialStartDate: string | null;       // ISO date string when trial started
  aiMessagesResetDate: string | null;  // ISO date string of last monthly reset (premium plan)
  pendingPayments: Array<{
    id: string;
    userId: string;
    userName: string;
    phone: string;
    transactionId: string;
    method: 'moncash' | 'natcash';
    amount: string;
    status: 'pending' | 'approved' | 'rejected';
    proofImage?: string;
    date: number;
  }>;
  alarms: Array<{
    id: string;
    subjectId: string;
    time: number;
    message?: string;
    capacitorId?: number;   // ID natif Capacitor pour pouvoir annuler la notif
  }>;
  podcasts: Podcast[];
  frequentForecasts: Frequent[];
  angleMortForecasts: AngleMort[];
  masteredForecastIds: string[];
  lastAdminActivityTimestamp: number;
  lastViewedAdminTimestamp: number;
  lastTestResult: {
    score: number;
    feedback: string;
    pointsForts: string[];
    aRevoir: string[];
  } | null;
  chatHistory: Array<{
    id: string;
    title: string;
    matiere: string | null;
    messages: any[];
    updatedAt: number;
  }>;
  chatSubjectContextId: string | null;
  selectedPodcastId: string | null;
  initialChatQuery: string | null;
  forecastTab: 'archive' | 'frequent' | 'blind';
  subjects: Subject[];
  offlinePodcastIds: string[];
  streakCount: number;
  lastStudyDate: string | null;
  xp: number;
  badges: string[];
  dailyGoalsCompleted: string[];
  lastGoalsResetDate: string | null;
  routineTasks: RoutineTask[];
  libraryResources: LibraryResource[];
  addLibraryResource: (resource: Omit<LibraryResource, 'id' | 'addedAt'>) => void;
  updateLibraryResource: (id: string, resource: Partial<LibraryResource>) => void;
  removeLibraryResource: (id: string) => void;
  publications: Publication[];
  /** Ajouter une publication — accepte un id/createdAt pré-générés (ex. depuis AdminScreen) */
  addPublication: (pub: Omit<Publication, 'id' | 'createdAt'> & { id?: string; createdAt?: number }) => void;
  updatePublication: (id: string, pub: Partial<Publication>) => void;
  removePublication: (id: string) => void;
  syncPublicationsFromDB: () => Promise<void>;
  syncPodcastsFromDB: () => Promise<void>;
  pastExams: {
    id: string;
    year: string;
    matiere: string;
    title: string;
    filiere: Filiere[];
    url: string;
    addedAt: number;
  }[];
  annales: {
    id: string;
    year: string;
    matiere: string;
    title: string;
    type: 'PDF' | 'DOC' | 'Autre';
    url?: string;
    addedAt: number;
  }[];
  setFiliere: (filiere: Filiere) => void;
  setExamDate: (date: string) => void;
  setAuth: (isAuthenticated: boolean, user: { name: string; email: string } | null) => void;
  setSelectedSubject: (id: string | null) => void;
  setCurrentView: (view: ViewId) => void;
  setActiveTab: (tab: TabId) => void;
  updateSubjectStatus: (id: string, status: SubjectStatus) => void;
  setPremium: (isPremium: boolean, plan: 'none' | 'basic' | 'premium') => void;
  incrementAiMessages: () => void;
  startTrial: () => void;
  resetAiMessages: () => void;
  addPendingPayment: (payment: any) => void;
  approvePayment: (paymentId: string) => void;
  rejectPayment: (paymentId: string) => void;
  toggleForecastMastery: (id: string) => void;
  markAdminViewed: () => void;
  addPodcast: (podcast: Omit<Podcast, 'id'>) => void;
  updatePodcast: (id: string, podcast: Partial<Podcast>) => void;
  removePodcast: (id: string) => void;
  addFrequentForecast: (forecast: Omit<Frequent, 'id'>) => void;
  addAngleMortForecast: (forecast: Omit<AngleMort, 'id'>) => void;
  setLastTestResult: (result: UserState['lastTestResult']) => void;
  setChatSubjectContext: (id: string | null) => void;
  setSelectedPodcastId: (id: string | null) => void;
  setInitialChatQuery: (query: string | null) => void;
  setForecastTab: (tab: 'archive' | 'frequent' | 'blind') => void;
  updateSubject: (id: string, subject: Partial<Subject>) => void;
  addAnnale: (annale: Omit<UserState['annales'][number], 'id' | 'addedAt'>) => void;
  updateAnnale: (id: string, annale: Partial<UserState['annales'][number]>) => void;
  removeAnnale: (id: string) => void;
  addPastExam: (exam: Omit<UserState['pastExams'][number], 'id' | 'addedAt'>) => void;
  updatePastExam: (id: string, exam: Partial<UserState['pastExams'][number]>) => void;
  removePastExam: (id: string) => void;
  toggleOfflinePodcast: (id: string) => void;
  addAlarm: (alarm: { id?: string; subjectId: string; time: number; message?: string; capacitorId?: number }) => void;
  removeAlarm: (id: string) => void;
  saveChat: (chat: { id: string; title: string; matiere: string | null; messages: any[] }) => void;
  deleteChat: (id: string) => void;
  addXP: (amount: number) => void;
  completeDailyGoal: (goalType: string) => void;
  checkAndResetDailyState: () => void;
  addRoutineTask: (task: Omit<RoutineTask, 'id'>) => void;
  updateRoutineTask: (id: string, task: Partial<RoutineTask>) => void;
  removeRoutineTask: (id: string) => void;
  toggleRoutineTask: (id: string) => void;
  logout: () => Promise<void>;
  // ── Configuration de paiement (modifiable par l'admin) ──────────────────
  paymentConfig: {
    moncash: { number: string; agent: string };
    natcash: { number: string; agent: string };
    monthlyPrice: string;
    yearlyPrice: string;
  };
  selectedPlan: 'basic' | 'premium' | null;
  setPaymentConfig: (config: Partial<UserState['paymentConfig']>) => void;
  setSelectedPlan: (plan: 'basic' | 'premium' | null) => void;
}

export const useStore = create<UserState>()(
  persist(
    (set) => ({
      filiere: null,
      examDate: '2026-07-13', // Session ordinaire Bac MENFP 2026 : 13–17 juillet
      isAuthenticated: false,
      isAdmin: false,
      user: null,
      selectedSubjectId: null,
      currentView: 'main',
      activeTab: 'home',
      subjectStatuses: {},
      subjects: initialSubjects as Subject[],
      podcasts: [] as Podcast[],
      frequentForecasts: initialForecasts.frequents as Frequent[],
      angleMortForecasts: initialForecasts.angles_morts as AngleMort[],
      isPremium: false,
      subscriptionPlan: 'none',
      aiMessagesUsed: 0,
      trialStartDate: null,
      aiMessagesResetDate: null,
      pendingPayments: [],
      alarms: [],
      masteredForecastIds: [],
      lastAdminActivityTimestamp: Date.now(),
      lastViewedAdminTimestamp: Date.now(),
      lastTestResult: null,
      chatHistory: [],
      chatSubjectContextId: null,
      selectedPodcastId: null,
      initialChatQuery: null,
      forecastTab: 'frequent',
      offlinePodcastIds: [],
      streakCount: 3,
      lastStudyDate: null,
      xp: 220,
      badges: ['Bienvenue', 'Pionnier'],
      dailyGoalsCompleted: [],
      lastGoalsResetDate: null,
      routineTasks: [
        { id: 'rt-1', type: 'sleep', title: 'Sommeil', startTime: '22:00', endTime: '06:00', days: [0,1,2,3,4,5,6], isActive: true },
        { id: 'rt-2', type: 'school', title: 'École', startTime: '07:30', endTime: '14:00', days: [1,2,3,4,5], isActive: true },
        { id: 'rt-3', type: 'rest', title: 'Sieste / Repos', startTime: '15:00', endTime: '16:00', days: [1,2,3,4,5], isActive: true },
        { id: 'rt-4', type: 'study', title: 'Étude SolonApp', startTime: '16:30', endTime: '18:30', days: [1,2,3,4,5,6], isActive: true }
      ],
      libraryResources: [],
      pastExams: [],
      annales: [],
      publications: [],
      paymentConfig: {
        moncash: { number: '44556677', agent: 'Dukens Mathieu' },
        natcash: { number: '33445566', agent: 'Dukens Mathieu' },
        monthlyPrice: '750 HTG',
        yearlyPrice: '1000 HTG',
      },
      selectedPlan: null,
      setFiliere: (filiere) => set({ filiere }),
      setExamDate: (examDate) => set({ examDate }),
      setAuth: (isAuthenticated, user) => set({ isAuthenticated, user }),
      setSelectedSubject: (selectedSubjectId) => set({ selectedSubjectId }),
      setCurrentView: (currentView) => set({ currentView }),
      setActiveTab: (activeTab) => set({ activeTab }),
      updateSubjectStatus: (id, status) => set((state) => ({
        subjectStatuses: { ...state.subjectStatuses, [id]: status }
      })),
      setPremium: (isPremium, plan) => set({ isPremium, subscriptionPlan: plan }),
      addPendingPayment: (payment) => set((state) => ({
        pendingPayments: [{ ...payment, id: `pay-${Date.now()}`, status: 'pending', date: Date.now() }, ...state.pendingPayments]
      })),
      approvePayment: (paymentId) => set((state) => {
        const payment = state.pendingPayments.find(p => p.id === paymentId);
        if (payment) {
          // 750 HTG → 'basic' (10 AI messages), 1000 HTG → 'premium' (1000/month)
          const plan: 'basic' | 'premium' = payment.amount.includes('1000') ? 'premium' : 'basic';
          return {
            isPremium: true,
            subscriptionPlan: plan,
            pendingPayments: state.pendingPayments.map(p =>
              p.id === paymentId ? { ...p, status: 'approved' } : p
            )
          };
        }
        return state;
      }),
      rejectPayment: (paymentId) => set((state) => ({
        pendingPayments: state.pendingPayments.map(p => 
          p.id === paymentId ? { ...p, status: 'rejected' } : p
        )
      })),
      addPublication: (pub) => {
        // Accepte un id/createdAt pré-générés (quand l'appelant a déjà écrit dans Supabase)
        const newPub: Publication = {
          ...pub,
          id:        pub.id        ?? `pub-${Date.now()}`,
          createdAt: pub.createdAt ?? Date.now(),
        } as Publication;
        set((state) => ({
          publications: [newPub, ...state.publications.filter(p => p.id !== newPub.id)],
          lastAdminActivityTimestamp: Date.now(),
        }));
      },
      updatePublication: (id, pub) => {
        set((state) => ({
          publications: state.publications.map(p => p.id === id ? { ...p, ...pub } : p),
          lastAdminActivityTimestamp: Date.now(),
        }));
      },
      removePublication: (id) => {
        set((state) => ({
          publications: state.publications.filter(p => p.id !== id),
          lastAdminActivityTimestamp: Date.now(),
        }));
      },
      syncPublicationsFromDB: async () => {
        try {
          const { fetchPublications } = await import('../services/supabaseService');
          const data = await fetchPublications();
          if (!data || data.length === 0) return;
          const mapped: Publication[] = data.map((p) => ({
            id:         p.id,
            title:      p.title,
            content:    p.content ?? '',
            type:       (p.type || 'info') as PublicationType,
            author:     p.author ?? 'Admin Solon',
            coverImage: p.cover_image || undefined,
            filieres:   (p.filieres || []) as Filiere[],
            isPinned:   !!p.is_pinned,
            createdAt:  p.created_at ? new Date(p.created_at).getTime() : Date.now(),
            mediaType:  (p.media_type || 'none') as PublicationMediaType,
            mediaUrl:   p.media_url   || undefined,
            mediaLabel: p.media_label || undefined,
          }));
          set({ publications: mapped });
        } catch (err) {
          console.warn('[Store] syncPublicationsFromDB error:', err);
        }
      },
      syncPodcastsFromDB: async () => {
        try {
          const { fetchPodcasts } = await import('../services/supabaseService');
          const data = await fetchPodcasts();
          if (!data) return;
          const mapped: Podcast[] = data.map((p) => ({
            id:         p.id,
            title:      p.title,
            matiere:    p.matiere,
            auteur:     p.auteur,
            duree:      p.duree,
            image:      p.image      || '',
            audioUrl:   p.audio_url  || undefined,
            sourceType: (p.source_type || 'link') as 'link' | 'upload',
          }));
          set({ podcasts: mapped });
        } catch (err) {
          console.warn('[Store] syncPodcastsFromDB error:', err);
        }
      },
      addLibraryResource: (resource) => set((state) => ({
        libraryResources: [{ ...resource, id: `lib-${Date.now()}`, addedAt: Date.now() }, ...state.libraryResources],
        lastAdminActivityTimestamp: Date.now()
      })),
      updateLibraryResource: (id, resource) => set((state) => ({
        libraryResources: state.libraryResources.map(r => r.id === id ? { ...r, ...resource } : r),
        lastAdminActivityTimestamp: Date.now()
      })),
      removeLibraryResource: (id) => set((state) => ({
        libraryResources: state.libraryResources.filter(r => r.id !== id),
        lastAdminActivityTimestamp: Date.now()
      })),
      toggleForecastMastery: (id) => set((state) => ({
        masteredForecastIds: state.masteredForecastIds.includes(id)
          ? state.masteredForecastIds.filter(fid => fid !== id)
          : [...state.masteredForecastIds, id]
      })),
      markAdminViewed: () => set({ lastViewedAdminTimestamp: Date.now() }),
      addPodcast: (podcast) => set((state) => ({
        podcasts: [{ ...podcast, id: (podcast as any).id ?? `p-${Date.now()}` }, ...state.podcasts],
        lastAdminActivityTimestamp: Date.now()
      })),
      updatePodcast: (id, podcast) => set((state) => ({
        podcasts: state.podcasts.map(p => p.id === id ? { ...p, ...podcast } : p),
        lastAdminActivityTimestamp: Date.now()
      })),
      removePodcast: (id) => set((state) => ({
        podcasts: state.podcasts.filter(p => p.id !== id),
        lastAdminActivityTimestamp: Date.now()
      })),
      addFrequentForecast: (forecast) => set((state) => ({
        frequentForecasts: [{ ...forecast, id: `f-${Date.now()}` }, ...state.frequentForecasts],
        lastAdminActivityTimestamp: Date.now()
      })),
      addAngleMortForecast: (forecast) => set((state) => ({
        angleMortForecasts: [{ ...forecast, id: `am-${Date.now()}` }, ...state.angleMortForecasts],
        lastAdminActivityTimestamp: Date.now()
      })),
      addAlarm: (alarm) => set((state) => ({
        // Utilise l'id fourni (pour cohérence avec alarmCapacitorIds) ou en génère un
        alarms: [...state.alarms, { ...alarm, id: alarm.id ?? `alarm-${Date.now()}` }]
      })),
      removeAlarm: (id) => set((state) => ({
        alarms: state.alarms.filter(a => a.id !== id)
      })),
      saveChat: (chat) => set((state) => {
        const existing = state.chatHistory.find(c => c.id === chat.id);
        if (existing) {
          return {
            chatHistory: state.chatHistory.map(c => 
              c.id === chat.id ? { ...c, ...chat, updatedAt: Date.now() } : c
            )
          };
        }
        return {
          chatHistory: [{ ...chat, updatedAt: Date.now() }, ...state.chatHistory]
        };
      }),
      deleteChat: (id) => set((state) => ({
        chatHistory: state.chatHistory.filter(c => c.id !== id)
      })),
      setChatSubjectContext: (id) => set({ chatSubjectContextId: id }),
      setSelectedPodcastId: (id) => set({ selectedPodcastId: id }),
      setInitialChatQuery: (query) => set({ initialChatQuery: query }),
      setForecastTab: (forecastTab) => set({ forecastTab }),
      updateSubject: (id, updatedSubject) => set((state) => ({
        subjects: state.subjects.map(s => s.id === id ? { ...s, ...updatedSubject } : s),
        lastAdminActivityTimestamp: Date.now()
      })),
      addAnnale: (annale) => set((state) => ({
        annales: [{ ...annale, id: `an-${Date.now()}`, addedAt: Date.now() }, ...state.annales],
        lastAdminActivityTimestamp: Date.now()
      })),
      updateAnnale: (id, annale) => set((state) => ({
        annales: state.annales.map(a => a.id === id ? { ...a, ...annale } : a),
        lastAdminActivityTimestamp: Date.now()
      })),
      removeAnnale: (id) => set((state) => ({
        annales: state.annales.filter(a => a.id !== id),
        lastAdminActivityTimestamp: Date.now()
      })),
      addPastExam: (exam) => set((state) => ({
        pastExams: [{ ...exam, id: `ex-${Date.now()}`, addedAt: Date.now() }, ...state.pastExams],
        lastAdminActivityTimestamp: Date.now()
      })),
      updatePastExam: (id, exam) => set((state) => ({
        pastExams: state.pastExams.map(e => e.id === id ? { ...e, ...exam } : e),
        lastAdminActivityTimestamp: Date.now()
      })),
      removePastExam: (id) => set((state) => ({
        pastExams: state.pastExams.filter(e => e.id !== id),
        lastAdminActivityTimestamp: Date.now()
      })),
      toggleOfflinePodcast: (id) => set((state) => ({
        offlinePodcastIds: state.offlinePodcastIds.includes(id)
          ? state.offlinePodcastIds.filter(pid => pid !== id)
          : [...state.offlinePodcastIds, id]
      })),
      addXP: (amount) => set((state) => {
        const newXP = state.xp + amount;
        const newBadges = [...state.badges];
        if (newXP >= 300 && !newBadges.includes('Savant')) {
          newBadges.push('Savant');
        }
        if (newXP >= 600 && !newBadges.includes('Génie de Maître Solon')) {
          newBadges.push('Génie de Maître Solon');
        }
        return { xp: newXP, badges: newBadges };
      }),
      completeDailyGoal: (goalType) => set((state) => {
        if (state.dailyGoalsCompleted.includes(goalType)) return {};
        const newCompleted = [...state.dailyGoalsCompleted, goalType];
        
        const todayStr = new Date().toISOString().split('T')[0];
        let newStreak = state.streakCount;
        let newLastStudyDate = state.lastStudyDate;
        
        if (state.lastStudyDate !== todayStr) {
          if (state.lastStudyDate) {
            const diffTime = Math.abs(new Date(todayStr).getTime() - new Date(state.lastStudyDate).getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays <= 1) {
              newStreak += 1;
            } else {
              newStreak = 1;
            }
          } else {
            newStreak = 1;
          }
          newLastStudyDate = todayStr;
        }
        
        const newXP = state.xp + 50;
        const newBadges = [...state.badges];
        if (newXP >= 300 && !newBadges.includes('Savant')) {
          newBadges.push('Savant');
        }
        if (newXP >= 600 && !newBadges.includes('Génie de Maître Solon')) {
          newBadges.push('Génie de Maître Solon');
        }
        
        return {
          dailyGoalsCompleted: newCompleted,
          streakCount: newStreak,
          lastStudyDate: newLastStudyDate,
          xp: newXP,
          badges: newBadges
        };
      }),
      checkAndResetDailyState: () => set((state) => {
        const todayStr = new Date().toISOString().split('T')[0];
        if (state.lastGoalsResetDate !== todayStr) {
          let newStreak = state.streakCount;
          if (state.lastStudyDate) {
            const diffTime = Math.abs(new Date(todayStr).getTime() - new Date(state.lastStudyDate).getTime());
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays > 2) {
              newStreak = 0;
            }
          }
          return {
            dailyGoalsCompleted: [],
            lastGoalsResetDate: todayStr,
            streakCount: newStreak
          };
        }
        return { dailyGoalsCompleted: [], lastGoalsResetDate: todayStr };
      }),
      addRoutineTask: (task) => set((state) => ({
        routineTasks: [...state.routineTasks, { ...task, id: `rt-${Date.now()}` }]
      })),
      updateRoutineTask: (id, task) => set((state) => ({
        routineTasks: state.routineTasks.map(rt => rt.id === id ? { ...rt, ...task } : rt)
      })),
      removeRoutineTask: (id) => set((state) => ({
        routineTasks: state.routineTasks.filter(rt => rt.id !== id)
      })),
      toggleRoutineTask: (id) => set((state) => ({
        routineTasks: state.routineTasks.map(rt => rt.id === id ? { ...rt, isActive: !rt.isActive } : rt)
      })),
      setLastTestResult: (lastTestResult) => set({ lastTestResult }),
      // ── AI message quota management ─────────────────────────────────────────
      incrementAiMessages: () => set((state) => ({
        aiMessagesUsed: state.aiMessagesUsed + 1,
      })),
      startTrial: () => set((state) => {
        if (state.trialStartDate) return {}; // already started
        return { trialStartDate: new Date().toISOString().split('T')[0] };
      }),
      resetAiMessages: () => set({
        aiMessagesUsed: 0,
        aiMessagesResetDate: new Date().toISOString().split('T')[0],
      }),
      setPaymentConfig: (config) => set((state) => ({
        paymentConfig: { ...state.paymentConfig, ...config }
      })),
      setSelectedPlan: (plan) => set({ selectedPlan: plan }),
      logout: async () => {
        const { supabase } = await import('../lib/supabase');
        // Réinitialiser l'état utilisateur AVANT signOut (ne pas effacer la filière)
        set({
          isAuthenticated: false,
          isAdmin: false,
          user: null,
          selectedSubjectId: null,
          currentView: 'main',
          subjectStatuses: {},
          lastTestResult: null,
          masteredForecastIds: [],
          isPremium: false,
          subscriptionPlan: 'none',
          aiMessagesUsed: 0,
          trialStartDate: null,
          aiMessagesResetDate: null,
          chatHistory: [],
          // filiere : ON GARDE — c'est un choix local, pas lié au compte
        });
        await supabase.auth.signOut();
      },
    }),
    {
      name: 'solon-app-storage',
      partialize: (state) => {
        const { libraryResources, ...rest } = state;
        return { ...rest, libraryResources };
      }
    }
  )
);
