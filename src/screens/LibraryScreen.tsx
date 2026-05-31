import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { BookOpen, Book, FileText, Video, Search, ChevronRight, X, Sparkles, SlidersHorizontal, ExternalLink, Download } from 'lucide-react';

/** Convertit une URL Dropbox en URL de téléchargement direct. */
const toDirectPdfUrl = (url: string): string => {
  if (url.includes('dropbox.com')) {
    let direct = url
      .replace(/([?&])dl=0(&|$)/, '$1')
      .replace(/([?&])raw=0(&|$)/, '$1')
      .replace(/[?&]+$/, '');
    direct += (direct.includes('?') ? '&' : '?') + 'raw=1';
    return direct;
  }
  return url;
};

/** Convertit une URL en URL lisible par Google Docs Viewer. */
const toEmbedPdfUrl = (url: string): string => {
  return `https://docs.google.com/viewer?url=${encodeURIComponent(toDirectPdfUrl(url))}&embedded=true`;
};

import { useStore, TabId, LibraryResource } from '../store/useStore';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { cn } from '@/src/lib/utils';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

// Utility to extract YouTube ID from varied URL formats
const getYouTubeId = (url: string): string | null => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
};

// Liste fixe des matières — toujours affichée même si la bibliothèque est vide
const ALL_MATIERES = [
  'Philosophie', 'Mathématiques', 'SVT', 'Physique',
  'Histoire', 'Géographie', 'Français', 'Espagnol', 'Anglais',
];

export const LibraryScreen = () => {
  const { libraryResources, setInitialChatQuery, setActiveTab, setCurrentView } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<'all' | 'pdf' | 'article' | 'video' | 'book'>('all');
  const [selectedMatiere, setSelectedMatiere] = useState<string>('all');
  const [activeResource, setActiveResource] = useState<LibraryResource | null>(null);

  // Matières présentes dans les ressources + toutes les matières fixes
  const presentMatieres = new Set(libraryResources.map(r => r.matiere));
  const matieres = ['all', ...ALL_MATIERES, ...Array.from(presentMatieres).filter(m => !ALL_MATIERES.includes(m))];

  // Filters logic
  const filteredResources = libraryResources.filter(resource => {
    const matchesSearch = (resource.title?.toLowerCase() || '').includes(searchQuery.toLowerCase()) ||
                          (resource.matiere?.toLowerCase() || '').includes(searchQuery.toLowerCase());
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    const matchesMatiere = selectedMatiere === 'all' || resource.matiere === selectedMatiere;
    return matchesSearch && matchesType && matchesMatiere;
  });

  const handleSendToChat = (resource: LibraryResource) => {
    let prompt = '';
    if (resource.type === 'article') {
      prompt = `Je souhaite étudier l'article de cours intitulé **"${resource.title}"** (${resource.matiere}).\n\nVoici le contenu du sujet :\n\n${resource.content}\n\nPeux-tu m'expliquer ce cours de manière très simple, me donner des exemples d'examen du Bac et me poser une question rapide pour tester ma compréhension ? Et propose-moi si j'ai besoin d'explications en Créole haïtien !`;
    } else {
      prompt = `Je travaille sur le document PDF intitulé **"${resource.title}"** (${resource.matiere}) disponible dans la bibliothèque.\n\nPeux-tu me faire un résumé extrêmement simple des formules ou des notions clés de ce sujet pour le Bac, avec des astuces simples de mémorisation ? Et propose-moi si je préfère une explication en kreyòl.`;
    }

    setInitialChatQuery(prompt);
    setActiveResource(null);
    setActiveTab('chat');
  };

  return (
    <div className="flex flex-col h-full bg-slate-50/50 pb-20">
      {/* Dynamic Header section - Ultra compact to save space, removing big title */}
      <div className="bg-white px-6 pt-5 pb-3 border-b border-border/60">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2">
            <BookOpen size={16} className="text-indigo-600 animate-pulse" />
            <span className="text-xs uppercase font-black tracking-wider text-slate-850">Bibliothèque d'études</span>
          </div>
          <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100/30 px-2 py-0.5 rounded-full">
            {filteredResources.length} ressources
          </span>
        </div>

        {/* Unified Search input - inline & tidy */}
        <div className="relative">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Chercher un sujet, livre, formule, cours..."
            className="w-full h-10 pl-10 pr-4 bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-xl text-xs transition-all outline-none"
            id="library-search-input"
          />
        </div>
      </div>

      {/* Categories & Filter Bar */}
      <div className="bg-white border-b border-border/40 py-2.5 overflow-x-auto no-scrollbar flex items-center gap-2 px-6 shrink-0">
        <button
          onClick={() => setSelectedType('all')}
          className={cn(
            "px-3 py-1 text-[11px] font-bold rounded-full transition-all shrink-0 uppercase tracking-wider",
            selectedType === 'all' ? "bg-slate-900 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
          )}
        >
          Tout
        </button>
        <button
          onClick={() => setSelectedType('pdf')}
          className={cn(
            "px-3 py-1 rounded-full text-[11px] font-bold flex items-center space-x-1 transition-all shrink-0 uppercase tracking-wider",
            selectedType === 'pdf' ? "bg-red-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
          )}
        >
          <FileText size={11} />
          <span>PDFs</span>
        </button>
        <button
          onClick={() => setSelectedType('article')}
          className={cn(
            "px-3 py-1 rounded-full text-[11px] font-bold flex items-center space-x-1 transition-all shrink-0 uppercase tracking-wider",
            selectedType === 'article' ? "bg-amber-600 text-white" : "bg-slate-50 text-slate-500 border border-slate-100"
          )}
        >
          <BookOpen size={11} />
          <span>Articles</span>
        </button>
      </div>

      {/* Matières Filters */}
      <div className="py-2.5 px-6 overflow-x-auto no-scrollbar flex items-center gap-2 border-b border-border/40 bg-slate-50/50 shrink-0">
        <span className="text-[10px] font-bold uppercase tracking-wider text-text-tertiary shrink-0 mr-1 flex items-center gap-1">
          <SlidersHorizontal size={10} />
          <span>Matière :</span>
        </span>
        {matieres.map(m => (
          <button
            key={m}
            onClick={() => setSelectedMatiere(m)}
            className={cn(
              "px-3 py-1 text-[11px] font-medium rounded-full transition-all shrink-0",
              selectedMatiere === m
                ? "bg-indigo-100 text-indigo-700 border border-indigo-200"
                : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
            )}
          >
            {m === 'all' ? 'Toutes' : m}
          </button>
        ))}
      </div>

      {/* Resources grid */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        {filteredResources.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 px-4">
            <BookOpen size={40} className="text-text-tertiary mb-3 stroke-[1.5]" />
            <span className="text-sm font-bold text-slate-900 uppercase tracking-wider">Aucune ressource trouvée</span>
            <p className="text-xs text-text-tertiary mt-1 max-w-xs">
              Essayez de modifier vos filtres ou effectuez une autre recherche.
            </p>
          </div>
        ) : (
          filteredResources.map((res) => {
            const isVideo = res.type === 'video';
            const isPdf = res.type === 'pdf';
            const isArticle = res.type === 'article';
            const isBook = res.type === 'book';

            return (
              <motion.div
                layout
                key={res.id}
                onClick={() => setActiveResource(res)}
                className="group relative bg-white border border-slate-200/80 rounded-2xl overflow-hidden hover:shadow-md hover:border-slate-350 transition-all cursor-pointer p-4 flex gap-4"
                id={`resource-card-${res.id}`}
              >
                {/* Image Cover thumbnail */}
                {res.coverImage && (
                  <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 relative border border-slate-100">
                    <img
                      src={res.coverImage}
                      alt=""
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                  </div>
                )}

                {/* Info block */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 mb-1.5 flex-wrap">
                      <span className="text-[9px] font-black uppercase bg-indigo-50 border border-indigo-100/60 text-indigo-700 px-1.5 py-0.5 rounded-md">
                        {res.matiere}
                      </span>
                      <span className={cn(
                        "text-[9px] font-black uppercase px-1.5 py-0.5 rounded-md flex items-center gap-1",
                        isPdf ? "bg-red-50 text-red-700 border border-red-100/60" :
                        isBook ? "bg-emerald-50 text-emerald-700 border border-emerald-100/60" :
                        isArticle ? "bg-amber-50 text-amber-700 border border-amber-100/60" :
                        "bg-indigo-50 text-indigo-700 border border-indigo-100/60"
                      )}>
                        {isPdf && <FileText size={8} />}
                        {isBook && <Book size={8} />}
                        {isArticle && <BookOpen size={8} />}
                        {isVideo && <Video size={8} />}
                        <span>{res.type === 'book' ? 'livre' : res.type}</span>
                      </span>
                    </div>

                    <h2 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight line-clamp-2">
                      {res.title}
                    </h2>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-50">
                    <span className="text-[10px] text-text-tertiary">
                      {new Date(res.addedAt).toLocaleDateString()}
                    </span>
                    <span className="text-[10px] font-bold text-indigo-600 flex items-center space-x-0.5 group-hover:translate-x-0.5 transition-transform">
                      <span>Ouvrir</span>
                      <ChevronRight size={12} />
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Immersive Full-Screen Reader */}
      <AnimatePresence>
        {activeResource && (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ type: 'spring', damping: 28, stiffness: 240 }}
            className="absolute inset-0 bg-white z-[90] flex flex-col overflow-hidden"
            id={`fullscreen-reader-${activeResource.id}`}
          >
            {/* Sticky Navigation & Action Header */}
            <div className="bg-white border-b border-slate-100 px-4 py-3 shrink-0 flex items-center justify-between sticky top-0 z-10 shadow-sm">
              <button
                onClick={() => setActiveResource(null)}
                className="flex items-center space-x-1 text-slate-650 hover:text-slate-900 transition-colors py-1.5 px-2 rounded-lg hover:bg-slate-50"
              >
                <X size={16} />
                <span className="text-xs font-black uppercase tracking-wider">Fermer</span>
              </button>

              <div className="flex items-center space-x-1.5">
                <span className="text-[10px] font-black uppercase bg-indigo-50 border border-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                  {activeResource.matiere}
                </span>
                <span className="text-[10px] font-bold uppercase bg-slate-50 text-slate-500 border border-slate-200 px-2 py-0.5 rounded-full">
                  {activeResource.type === 'book' ? 'Livre' : activeResource.type}
                </span>
              </div>
            </div>

            {/* PDF layout — iframe plein écran */}
            {activeResource.type === 'pdf' ? (
              <>
                <div className="flex-1 min-h-0 bg-slate-100">
                  {activeResource.url ? (
                    <iframe
                      key={activeResource.id}
                      src={toEmbedPdfUrl(activeResource.url)}
                      title={activeResource.title}
                      className="w-full h-full border-none"
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full p-6">
                      <div className="text-xs text-rose-600 font-bold bg-rose-50/50 p-4 rounded-xl border border-rose-100 text-center">
                        Aucun fichier PDF associé. Étudiez le sujet via l'IA ci-dessous.
                      </div>
                    </div>
                  )}
                </div>

                {/* Barre d'actions PDF */}
                <div className="shrink-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex gap-3 shadow-lg">
                  <button
                    onClick={() => handleSendToChat(activeResource)}
                    className="flex-1 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center space-x-2 font-bold text-xs uppercase tracking-widest shadow-md transition-all"
                  >
                    <Sparkles size={14} className="animate-pulse" />
                    <span>Étudier avec l'IA</span>
                  </button>

                  {activeResource.url && (
                    <a
                      href={toDirectPdfUrl(activeResource.url)}
                      download={`${activeResource.title}.pdf`}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="w-12 h-12 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl flex items-center justify-center transition-all shrink-0"
                      title="Télécharger le PDF pour impression"
                    >
                      <Download size={18} />
                    </a>
                  )}

                  <button
                    onClick={() => setActiveResource(null)}
                    className="w-12 h-12 bg-slate-50 hover:bg-slate-100 text-slate-650 border border-slate-200 rounded-xl flex items-center justify-center transition-all shrink-0"
                    title="Quitter le lecteur"
                  >
                    <X size={18} />
                  </button>
                </div>
              </>
            ) : (
              /* Layout articles / livres / vidéos */
              <>
                <div className="flex-1 overflow-y-auto pb-24">
                  {/* Cover Top Banner */}
                  <div className="relative h-48 bg-slate-900 shrink-0">
                    {activeResource.coverImage ? (
                      <img
                        src={activeResource.coverImage}
                        alt=""
                        className="w-full h-full object-cover opacity-70"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-tr from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center">
                        <BookOpen size={56} className="text-white/10" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-black/35" />

                    <div className="absolute bottom-4 left-6 right-6">
                      <h1 className="text-lg font-black text-white drop-shadow-md leading-tight [text-shadow:_0_1px_4px_rgb(0_0_0_/_80%)]">
                        {activeResource.title}
                      </h1>
                    </div>
                  </div>

                  <div className="p-6">

                    {/* YOUTUBE EMBED */}
                    {activeResource.type === 'video' && (
                      <div className="space-y-4 mb-6">
                        {getYouTubeId(activeResource.url || '') ? (
                          <div className="w-full aspect-video rounded-2xl bg-black overflow-hidden shadow-lg border border-slate-100">
                            <iframe
                              src={`https://www.youtube.com/embed/${getYouTubeId(activeResource.url || '')}?autoplay=0&rel=0`}
                              title={activeResource.title}
                              className="w-full h-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : (
                          <div className="p-6 bg-slate-50 border rounded-2xl flex flex-col items-center justify-center text-center">
                            <Video className="text-rose-500 mb-2" />
                            <span className="text-xs font-bold text-slate-800">Lien vidéo externe</span>
                            <p className="text-[10px] text-text-tertiary mt-1">Lien direct : {activeResource.url}</p>
                          </div>
                        )}

                        <div className="bg-indigo-50/40 p-4 rounded-2xl border border-indigo-100/40 space-y-1">
                          <span className="text-[9px] uppercase tracking-wider font-black text-indigo-800 flex items-center gap-1">
                            <Sparkles size={10} className="text-indigo-600" />
                            <span>Support Pédagogique</span>
                          </span>
                          <p className="text-xs text-indigo-950 leading-relaxed">
                            Cette vidéo interactive a été sélectionnée par Maître Solon pour clarifier les concepts du cours de manière visuelle et efficace.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* ARTICLE / BOOK READER */}
                    {(activeResource.type === 'article' || activeResource.type === 'book') && (
                      <div className="markdown-body text-sm text-text-primary max-w-none leading-relaxed prose prose-slate">
                        <ReactMarkdown
                          remarkPlugins={[remarkMath]}
                          rehypePlugins={[rehypeKatex]}
                        >
                          {activeResource.content || ''}
                        </ReactMarkdown>
                      </div>
                    )}

                  </div>
                </div>

                {/* Footer flottant */}
                <div className="absolute bottom-0 left-0 right-0 p-4 bg-white/95 backdrop-blur-md border-t border-slate-100 flex gap-3 shadow-lg z-20 shrink-0">
                  <button
                    onClick={() => handleSendToChat(activeResource)}
                    className="flex-1 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl flex items-center justify-center space-x-2 font-bold text-xs uppercase tracking-widest shadow-md transition-all shrink-0"
                  >
                    <Sparkles size={14} className="animate-pulse" />
                    <span>Étudier le sujet avec l'IA</span>
                  </button>

                  <button
                    onClick={() => setActiveResource(null)}
                    className="w-12 h-12 bg-slate-50 hover:bg-slate-100 text-slate-650 border border-slate-200 rounded-xl flex items-center justify-center transition-all shrink-0"
                    title="Quitter le lecteur"
                  >
                    <X size={18} />
                  </button>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
