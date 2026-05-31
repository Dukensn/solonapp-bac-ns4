import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Play, Download, Pause, ChevronDown, List, FastForward, Rewind, MoreHorizontal, X, AlertCircle, CloudDownload, CheckCircle2 } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Badge } from '../components/ui/Badge';
import { cn } from '@/src/lib/utils';
import { useStore } from '../store/useStore';
import { toDirectUrl } from '../services/supabaseService';
import { downloadPodcastFile, getOfflinePodcastUrl, deleteOfflinePodcast } from '../services/offlineStorageService';
import { Loader2 } from 'lucide-react';

export const PodcastScreen = () => {
  const { filiere, podcasts, offlinePodcastIds, toggleOfflinePodcast, completeDailyGoal, selectedPodcastId, setSelectedPodcastId } = useStore();
  const [activeFilter, setActiveFilter] = useState('Ma Filière');
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPodcast, setSelectedPodcast] = useState<any>(null);

  // Handle deep-linked podcast from SubjectDetailScreen
  useEffect(() => {
    if (selectedPodcastId) {
      const podcast = podcasts.find(p => p.id === selectedPodcastId);
      if (podcast) {
        setSelectedPodcast(podcast);
        setIsPlaying(true);
        setIsPlayerOpen(true);
        // Clear it so it doesn't re-trigger
        setSelectedPodcastId(null);
      }
    }
  }, [selectedPodcastId, podcasts]);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isPlayerOpen, setIsPlayerOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [audioError, setAudioError] = useState<string | null>(null);
  // downloadingIds : IDs en cours de téléchargement
  const [downloadingIds, setDownloadingIds] = useState<string[]>([]);
  // downloadProgress : progression 0-100 par podcast ID
  const [downloadProgress, setDownloadProgress] = useState<Record<string, number>>({});
  const [localAudioUrl, setLocalAudioUrl] = useState<string | null>(null);
  // downloadError : message d'erreur par podcast ID
  const [downloadError, setDownloadError] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;
    if (selectedPodcast && offlinePodcastIds.includes(selectedPodcast.id)) {
      getOfflinePodcastUrl(selectedPodcast.id).then(url => {
        if (active && url) {
          setLocalAudioUrl(url);
        } else {
          setLocalAudioUrl(null);
        }
      });
    } else {
      setLocalAudioUrl(null);
    }
    return () => { active = false; };
  }, [selectedPodcast, offlinePodcastIds]);

  const handleToggleOffline = async (e: React.MouseEvent, p: any) => {
    e.stopPropagation();

    // Supprimer du stockage local
    if (offlinePodcastIds.includes(p.id)) {
      await deleteOfflinePodcast(p.id);
      toggleOfflinePodcast(p.id);
      return;
    }

    // Vérifier que l'URL audio existe
    if (!p.audioUrl) {
      setDownloadError(prev => ({ ...prev, [p.id]: 'Aucun fichier audio disponible.' }));
      return;
    }

    if (downloadingIds.includes(p.id)) return;

    // Lancer le téléchargement
    setDownloadingIds(prev => [...prev, p.id]);
    setDownloadProgress(prev => ({ ...prev, [p.id]: 0 }));
    setDownloadError(prev => { const n = { ...prev }; delete n[p.id]; return n; });

    try {
      await downloadPodcastFile(p.id, p.audioUrl, (pct) => {
        setDownloadProgress(prev => ({ ...prev, [p.id]: pct }));
      });
      toggleOfflinePodcast(p.id);
    } catch (err: any) {
      setDownloadError(prev => ({
        ...prev,
        [p.id]: err.message || 'Erreur de téléchargement.'
      }));
    } finally {
      setDownloadingIds(prev => prev.filter(id => id !== p.id));
      setDownloadProgress(prev => { const n = { ...prev }; delete n[p.id]; return n; });
    }
  };

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePlay = (podcast: any) => {
    setAudioError(null);
    completeDailyGoal('podcast');
    if (selectedPodcast?.id === podcast.id) {
      setIsPlaying(!isPlaying);
    } else {
      setSelectedPodcast(podcast);
      setIsPlaying(true);
      setCurrentTime(0);
    }
  };

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !selectedPodcast?.audioUrl) return;

    // Check for stale blob URLs
    if (selectedPodcast.audioUrl.startsWith('blob:') && !isPlaying && currentTime === 0) {
      // We check if we can reach it
      fetch(selectedPodcast.audioUrl, { method: 'HEAD' }).catch(() => {
        setAudioError("Ce fichier audio n'est plus accessible (session expirée). Veuillez le republier.");
        setIsPlaying(false);
      });
    }

    if (isPlaying && audio.src) {
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          if (error.name !== 'AbortError') {
            console.error("Playback failed:", error.message);
            setAudioError(`Impossible de lire ce fichier audio: ${error.message}. Le lien est peut-être expiré ou bloqué par votre navigateur.`);
            setIsPlaying(false);
          }
        });
      }
    } else if (!isPlaying) {
      audio.pause();
    }
  }, [isPlaying, selectedPodcast?.audioUrl]);

  const onAudioError = (e: any) => {
    // Avoid logging the whole event object which contains circular references to React internals
    const errorCode = e.target?.error?.code;
    const errorMessage = e.target?.error?.message;
    console.error("Audio tag error:", { code: errorCode, message: errorMessage });
    setAudioError("Erreur lors du chargement de l'audio. Vérifiez votre connexion ou l'URL du fichier.");
    setIsPlaying(false);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const onTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const onLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const skipForward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.min(audioRef.current.currentTime + 15, duration);
    }
  };

  const skipBackward = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(audioRef.current.currentTime - 15, 0);
    }
  };

  // Filtres "spéciaux" affichés dans l'en-tête (pills)
  const headerFilters = ['Ma Filière', 'Hors-ligne'] as const;

  // Filtres matière affichés dans la barre de chips
  const matiereFilters = [
    'Tous',
    'SVT',
    'Philosophie',
    'Histoire-Géographie',
    'Physique',
    'Chimie',
    'Mathématiques',
    'Français',
    'Créole',
  ];

  const filteredPodcasts = podcasts.filter(p => {
    const matchesFilter = activeFilter === 'Ma Filière' 
      ? p.matiere === 'SVT' 
      : activeFilter === 'Hors-ligne'
        ? offlinePodcastIds.includes(p.id)
        : activeFilter === 'Tous' || p.matiere === activeFilter;
    
    const matchesSearch = (p.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) || 
                          (p.auteur?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="flex flex-col h-full bg-bg-secondary relative">
      <audio 
        key={selectedPodcast?.id || 'no-podcast'}
        ref={audioRef}
        src={localAudioUrl || (selectedPodcast?.audioUrl ? toDirectUrl(selectedPodcast.audioUrl) : undefined)}
        onTimeUpdate={onTimeUpdate}
        onLoadedMetadata={onLoadedMetadata}
        onEnded={() => setIsPlaying(false)}
        onError={onAudioError}
        preload="metadata"
      />
      {/* Fixed Sticky Header & Filters Container */}
      <div className="bg-white shrink-0 z-40 border-b border-border shadow-sm">
        {/* En-tête : titre + pills "Ma Filière" / "Hors-ligne" + recherche */}
        <div className="h-16 px-space-5 flex items-center gap-3 relative overflow-hidden">
          <AnimatePresence mode="wait">
            {!isSearchExpanded ? (
              <motion.div
                key="title-row"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                className="flex items-center gap-2 shrink-0"
              >
                <h1 className="display">Podcasts</h1>
                {/* Pills contextuels dans l'en-tête */}
                {headerFilters.map(f => (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(activeFilter === f ? 'Tous' : f)}
                    className={cn(
                      "px-2.5 py-1 rounded-full text-[11px] font-bold transition-all whitespace-nowrap",
                      activeFilter === f
                        ? "bg-accent text-white shadow-sm"
                        : "bg-bg-tertiary text-text-secondary"
                    )}
                  >
                    {f === 'Hors-ligne' && offlinePodcastIds.length > 0
                      ? `Hors-ligne (${offlinePodcastIds.length})`
                      : f}
                  </button>
                ))}
              </motion.div>
            ) : null}
          </AnimatePresence>

          {/* Bouton recherche (à droite, s'étend sur toute la largeur) */}
          <div className="flex items-center justify-end flex-1">
            <motion.div
              animate={{ width: isSearchExpanded ? '100%' : '40px' }}
              className="relative h-10 flex items-center justify-end"
            >
              <AnimatePresence>
                {isSearchExpanded && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: '100%', opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="absolute right-0 w-full h-full"
                  >
                    <input
                      autoFocus
                      type="text"
                      placeholder="Titre, auteur..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full h-full pl-10 pr-10 bg-bg-secondary rounded-full text-sm text-text-primary focus:outline-none ring-1 ring-border focus:ring-2 focus:ring-accent/30"
                    />
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" size={16} />
                    <button
                      onClick={() => { setSearchQuery(''); setIsSearchExpanded(false); }}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-primary"
                    >
                      <X size={16} />
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
              {!isSearchExpanded && (
                <button
                  onClick={() => setIsSearchExpanded(true)}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-bg-secondary hover:bg-bg-tertiary text-text-primary transition-colors"
                >
                  <Search size={20} />
                </button>
              )}
            </motion.div>
          </div>
        </div>

        {/* Chips matières (sans "Ma Filière" ni "Hors-ligne") */}
        <div className="pb-4">
          <div className="flex space-x-2 overflow-x-auto no-scrollbar px-space-5">
            {matiereFilters.map(f => (
              <Chip
                key={f}
                label={f}
                active={activeFilter === f}
                onClick={() => setActiveFilter(f)}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
        {/* Podcast List */}
        <div className="px-space-5 py-space-4 space-y-space-3">
          {filteredPodcasts.length > 0 ? (
            filteredPodcasts.map((p, idx) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <Card className="flex flex-col p-3 relative overflow-hidden">
                  {/* Barre de lecture en cours */}
                  {selectedPodcast?.id === p.id && (
                    <div className="absolute left-0 bottom-0 w-full h-1 bg-accent/20">
                      <motion.div
                        className="h-full bg-accent"
                        initial={{ width: 0 }}
                        animate={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                        transition={{ duration: 0.1 }}
                      />
                    </div>
                  )}

                  {/* Barre de téléchargement */}
                  {downloadingIds.includes(p.id) && (
                    <div className="absolute left-0 top-0 w-full h-1 bg-accent/20">
                      <motion.div
                        className="h-full bg-accent"
                        animate={{ width: `${downloadProgress[p.id] ?? 0}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}

                  <div className="flex items-center w-full">
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div className="ml-space-4 flex-1 min-w-0 pr-24 flex flex-col">
                      <div className="flex items-center gap-2">
                        <h2 className="h2 text-text-primary truncate">{p.title}</h2>
                        {offlinePodcastIds.includes(p.id) && (
                          <CheckCircle2 size={12} className="text-success shrink-0" />
                        )}
                      </div>
                      <p className="caption text-text-secondary truncate">{p.auteur} · {p.duree}</p>
                      {/* Progression en texte sous le titre */}
                      {downloadingIds.includes(p.id) && (
                        <p className="text-[10px] text-accent font-semibold mt-0.5">
                          {downloadProgress[p.id] === 100
                            ? 'Finalisation…'
                            : `Téléchargement ${downloadProgress[p.id] ?? 0}%`}
                        </p>
                      )}
                      {/* Erreur de téléchargement */}
                      {downloadError[p.id] && (
                        <p className="text-[10px] text-danger mt-0.5 truncate">
                          ⚠ {downloadError[p.id]}
                        </p>
                      )}
                    </div>
                    <div className="absolute right-3 flex items-center gap-2">
                      {/* Bouton téléchargement hors-ligne */}
                      {p.audioUrl && (
                        <button
                          onClick={(e) => handleToggleOffline(e, p)}
                          disabled={downloadingIds.includes(p.id)}
                          className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center transition-colors relative",
                            offlinePodcastIds.includes(p.id)
                              ? "bg-success/10 text-success"
                              : "bg-bg-tertiary text-text-tertiary",
                            downloadingIds.includes(p.id) && "opacity-80"
                          )}
                        >
                          {downloadingIds.includes(p.id) ? (
                            // Anneau de progression circulaire
                            <svg className="w-5 h-5 -rotate-90" viewBox="0 0 20 20">
                              <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor"
                                strokeWidth="2" className="text-accent/20" />
                              <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor"
                                strokeWidth="2" strokeDasharray={`${2 * Math.PI * 8}`}
                                strokeDashoffset={`${2 * Math.PI * 8 * (1 - (downloadProgress[p.id] ?? 0) / 100)}`}
                                className="text-accent transition-all duration-300" strokeLinecap="round" />
                            </svg>
                          ) : offlinePodcastIds.includes(p.id) ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            <CloudDownload size={18} />
                          )}
                        </button>
                      )}
                      {/* Bouton lecture */}
                      <button
                        onClick={() => handlePlay(p)}
                        className="w-10 h-10 bg-bg-secondary rounded-full flex items-center justify-center text-text-primary"
                      >
                        {selectedPodcast?.id === p.id && isPlaying
                          ? <Pause size={20} />
                          : <Play size={20} className="ml-0.5" />}
                      </button>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mb-4">
                <Search size={32} className="text-text-tertiary" />
              </div>
              <h3 className="h3 text-text-primary">Aucun podcast trouvé</h3>
              <p className="caption text-text-secondary mt-1 px-8">Nous n'avons trouvé aucun podcast correspondant à "{searchQuery}"</p>
              <Button 
                variant="secondary" 
                className="mt-6"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('Tous');
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Mini-Player */}
      <AnimatePresence>
        {selectedPodcast && !isPlayerOpen && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            onClick={() => setIsPlayerOpen(true)}
            className="fixed bottom-[72px] left-3 right-3 h-[64px] bg-surface-dark rounded-card flex items-center px-3 z-50 shadow-lg cursor-pointer"
          >
            <img 
              src={selectedPodcast.image} 
              alt="" 
              className="w-10 h-10 rounded-lg object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="ml-3 flex-1 min-w-0">
              <h4 className="text-white font-semibold text-sm truncate uppercase tracking-tight">{selectedPodcast.title}</h4>
              <p className="text-text-tertiary text-xs truncate">{selectedPodcast.auteur}</p>
            </div>
            <div className="flex items-center space-x-4 ml-4">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPlaying(!isPlaying);
                }}
                className="text-white"
              >
                {isPlaying ? <Pause size={24} /> : <Play size={24} />}
              </button>
              <button className="text-white">
                <X size={20} onClick={(e) => {
                  e.stopPropagation();
                  setSelectedPodcast(null);
                }} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Player Overlay */}
      <AnimatePresence>
        {isPlayerOpen && selectedPodcast && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-[110] bg-white flex flex-col"
          >
            <div className="h-16 px-space-5 flex items-center justify-between shrink-0">
              <button onClick={() => setIsPlayerOpen(false)}>
                <ChevronDown size={28} />
              </button>
              <span className="caption-bold uppercase tracking-widest text-text-secondary">Lecteur</span>
              <button>
                <MoreHorizontal size={24} />
              </button>
            </div>

            <div className="flex-1 px-space-8 py-4 flex flex-col items-center justify-between min-h-0 pb-8">
              {/* Image Container that shrinks if needed */}
              <div className="w-full flex-1 min-h-0 flex items-center justify-center mb-6">
                <Card className="p-0 overflow-hidden shadow-2xl relative w-full max-w-[320px] aspect-square max-h-full">
                  <img 
                    src={selectedPodcast.image} 
                    alt={selectedPodcast.title} 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-4 left-4">
                    <Badge variant="todo" className="bg-white/90 text-accent border-none shadow-sm backdrop-blur-sm">
                      {selectedPodcast.matiere}
                    </Badge>
                  </div>
                </Card>
              </div>

              {/* Title & Info */}
              <div className="text-center w-full px-2 mb-6 shrink-0">
                <h1 className="display line-clamp-2">{selectedPodcast.title}</h1>
                <p className="caption text-text-secondary mt-1">{selectedPodcast.auteur}</p>
                {audioError && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 p-3 bg-danger/10 text-danger rounded-xl flex items-center gap-2 text-xs text-left"
                  >
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{audioError}</span>
                  </motion.div>
                )}
              </div>

              {/* Progress */}
              <div className="w-full mb-6 shrink-0">
                <input 
                  type="range"
                  min="0"
                  max={duration || 0}
                  step="0.1"
                  value={currentTime}
                  onChange={handleSeek}
                  className="w-full h-1.5 bg-bg-tertiary rounded-full appearance-none accent-accent cursor-pointer mb-2"
                />
                <div className="flex justify-between mt-2">
                  <span className="data-medium text-accent">{formatTime(currentTime)}</span>
                  <span className="data-medium text-text-secondary">{formatTime(duration)}</span>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center justify-around w-full max-w-xs mb-8 shrink-0">
                <button 
                  onClick={() => setPlaybackRate(prev => prev === 1 ? 1.5 : prev === 1.5 ? 2 : 1)}
                  className="h-9 px-3 bg-bg-secondary rounded-full text-xs font-bold w-12"
                >
                  {playbackRate}x
                </button>
                <button onClick={skipBackward}><Rewind size={32} className="fill-current" /></button>
                <button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-[72px] h-[72px] bg-accent rounded-full flex items-center justify-center text-white shadow-xl"
                >
                  {isPlaying ? <Pause size={36} /> : <Play size={36} className="ml-1" />}
                </button>
                <button onClick={skipForward}><FastForward size={32} className="fill-current" /></button>
                <button><List size={24} className="text-text-secondary" /></button>
              </div>

              {/* Download Button */}
              {selectedPodcast.audioUrl && (
                <div className="w-full shrink-0 space-y-2">
                  {/* Barre de progression */}
                  {downloadingIds.includes(selectedPodcast.id) && (
                    <div className="w-full h-1.5 bg-bg-tertiary rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-accent rounded-full"
                        animate={{ width: `${downloadProgress[selectedPodcast.id] ?? 0}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                  )}
                  <Button
                    variant="secondary"
                    fullWidth
                    disabled={downloadingIds.includes(selectedPodcast.id)}
                    className={cn(
                      "flex items-center justify-center space-x-2 transition-all border",
                      offlinePodcastIds.includes(selectedPodcast.id)
                        ? "bg-success/10 text-success border-success/30"
                        : "border-transparent"
                    )}
                    onClick={(e) => handleToggleOffline(e, selectedPodcast)}
                  >
                    {downloadingIds.includes(selectedPodcast.id) ? (
                      <>
                        <Loader2 size={20} className="animate-spin text-accent" />
                        <span>
                          {downloadProgress[selectedPodcast.id] === 100
                            ? 'Finalisation…'
                            : `Téléchargement ${downloadProgress[selectedPodcast.id] ?? 0}%`}
                        </span>
                      </>
                    ) : offlinePodcastIds.includes(selectedPodcast.id) ? (
                      <>
                        <CheckCircle2 size={20} />
                        <span>Disponible hors-ligne · Appuyer pour supprimer</span>
                      </>
                    ) : (
                      <>
                        <Download size={20} />
                        <span>Télécharger pour hors-ligne</span>
                      </>
                    )}
                  </Button>
                  {downloadError[selectedPodcast.id] && (
                    <p className="text-xs text-danger text-center">
                      ⚠ {downloadError[selectedPodcast.id]}
                    </p>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
