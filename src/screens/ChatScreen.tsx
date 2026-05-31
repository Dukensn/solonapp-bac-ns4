import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, User, Sparkles, HelpCircle, FileText, ArrowLeft, History, Paperclip, X, Image as ImageIcon, File, Camera, MessagesSquare, Trash2, Plus, Clock, Globe, Search, Menu } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { useStore } from '../store/useStore';
import { useGemini } from '../hooks/useGemini';
import svtData from '../data/subjects.json';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  sources?: Array<{ title: string; uri: string }>;
}

export const ChatScreen = () => {
  const { chatSubjectContextId, setChatSubjectContext, initialChatQuery, setInitialChatQuery, setActiveTab, chatHistory, saveChat, deleteChat, completeDailyGoal } = useStore();
  
  const [currentChatId, setCurrentChatId] = useState<string>(Date.now().toString());
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: "Bonjour ! Je suis Maître Solon. Je suis là pour t'accompagner dans tes révisions du Bac. Quel sujet souhaites-tu approfondir aujourd'hui ?",
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [attachments, setAttachments] = useState<{ id: string, file: File, preview: string, type: 'image' | 'doc' }[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const { text, loading: aiLoading, error: aiError } = useGemini();
  
  const lastProcessedContextRef = useRef<string | null>(null);
  const lastProcessedQueryRef = useRef<string | null>(null);
  const processedQueriesRef = useRef<Set<string>>(new Set());

  // Save chat to history whenever messages change
  useEffect(() => {
    if (messages.length > 1) {
      // Find a good title from the first user message or subject context
      const firstUserMsg = messages.find(m => m.role === 'user')?.content || "Nouvelle conversation";
      const title = firstUserMsg.length > 30 ? firstUserMsg.substring(0, 30) + "..." : firstUserMsg;
      
      saveChat({
        id: currentChatId,
        title,
        matiere: null, // Could be enriched 
        messages: messages
      });
    }
  }, [messages, currentChatId]);

  // Handle subject context from store
  useEffect(() => {
    if (chatSubjectContextId && chatSubjectContextId !== lastProcessedContextRef.current) {
      lastProcessedContextRef.current = chatSubjectContextId;
      const subject = svtData.find(s => s.id === chatSubjectContextId);
      if (subject) {
        const contextMsg = "Je souhaite étudier le sujet : **" + subject.title + "** (" + subject.matiere + ").\n\n*Contexte examens passés : " + (subject.exam_context || "Non spécifié") + "*";
        handleAutoSend(contextMsg);
      }
      setChatSubjectContext(null);
    } else if (initialChatQuery && initialChatQuery !== lastProcessedQueryRef.current) {
      lastProcessedQueryRef.current = initialChatQuery;
      handleAutoSend(initialChatQuery);
      setInitialChatQuery(null);
    }
  }, [chatSubjectContextId, initialChatQuery]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, aiLoading]);

  const handleAutoSend = async (content: string) => {
    if (processedQueriesRef.current.has(content)) return;
    processedQueriesRef.current.add(content);

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    completeDailyGoal('chat');

    const result = await text(content, messages);

    if (result) {
      const textVal = typeof result === 'string' ? result : (result.text || '');
      const sourcesVal = typeof result === 'string' ? [] : (result.sources || []);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: textVal,
        sources: sourcesVal,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
      // Afficher l'erreur dans le chat pour que l'utilisateur sache ce qui s'est passé
      const errMsg = aiError ?? "Impossible de joindre Maître Solon. Vérifie ta connexion et réessaie.";
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ **Erreur** : ${errMsg}`,
        timestamp: new Date()
      }]);
    }
    setIsTyping(false);
  };

  const handleSend = async () => {
    if ((!input.trim() && attachments.length === 0) || aiLoading) return;

    // Convert attachments to background data for Gemini
    const attachmentData = await Promise.all(attachments.map(async (att) => {
      const reader = new FileReader();
      return new Promise<{ data: string, mimeType: string }>((resolve) => {
        reader.onloadend = () => {
          const base64 = (reader.result as string).split(',')[1];
          resolve({ data: base64, mimeType: att.file.type });
        };
        reader.readAsDataURL(att.file);
      });
    }));

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input || (attachments.length > 0 ? "[Fichier(s) joint(s)]" : ""),
      timestamp: new Date()
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setAttachments([]);
    setIsTyping(true);
    completeDailyGoal('chat');

    const result = await text(input || "Analyse ces fichiers joints.", messages, attachmentData);

    if (result) {
      const textVal = typeof result === 'string' ? result : (result.text || '');
      const sourcesVal = typeof result === 'string' ? [] : (result.sources || []);

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: textVal,
        sources: sourcesVal,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } else {
      const errMsg = aiError ?? "Impossible de joindre Maître Solon. Vérifie ta connexion et réessaie.";
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ **Erreur** : ${errMsg}`,
        timestamp: new Date()
      }]);
    }
    setIsTyping(false);
  };

  const startNewChat = () => {
    setCurrentChatId(Date.now().toString());
    setMessages([{
      id: '1',
      role: 'assistant',
      content: "Bonjour ! Je suis Maître Solon. Je suis là pour t'accompagner dans tes révisions du Bac. Quel sujet souhaites-tu approfondir aujourd'hui ?",
      timestamp: new Date()
    }]);
    setShowHistory(false);
  };

  const loadChat = (chat: any) => {
    setCurrentChatId(chat.id);
    // Convert timestamp strings back to Date if they were persisted as strings
    const formattedMessages = chat.messages.map((m: any) => ({
      ...m,
      timestamp: new Date(m.timestamp)
    }));
    setMessages(formattedMessages);
    setShowHistory(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach(file => {
      const isImage = file.type.startsWith('image/');
      const preview = isImage ? URL.createObjectURL(file) : '';
      
      setAttachments(prev => [...prev, {
        id: Math.random().toString(36).substr(2, 9),
        file,
        preview,
        type: isImage ? 'image' : 'doc'
      }]);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeAttachment = (id: string) => {
    setAttachments(prev => prev.filter(a => a.id !== id));
  };

  return (
    <div className="flex flex-col h-full bg-bg-secondary relative overflow-hidden">
      {/* History Sidebar/Overlay */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="absolute inset-0 bg-black/40 z-30"
            />
            <motion.div 
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 bottom-0 left-0 w-[85%] max-w-[320px] bg-white z-40 shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-border flex items-center justify-between">
                <h3 className="h3 text-text-primary flex items-center gap-2">
                  <MessagesSquare size={20} className="text-accent" />
                  Historique
                </h3>
                <button 
                  onClick={() => setShowHistory(false)}
                  className="p-2 text-text-tertiary"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar">
                <button 
                  onClick={startNewChat}
                  className="w-full p-4 rounded-2xl border-2 border-dashed border-border flex items-center justify-center gap-2 text-text-tertiary hover:border-accent hover:text-accent transition-all group"
                >
                  <Plus size={18} className="group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold">Nouvelle Discussion</span>
                </button>

                {chatHistory.length === 0 ? (
                  <div className="flex flex-col items-center justify-center pt-20 text-center opacity-40">
                    <Clock size={40} className="mb-4" />
                    <p className="text-xs font-medium">Aucun historique pour le moment</p>
                  </div>
                ) : (
                  chatHistory.map((chat) => (
                    <div 
                      key={chat.id}
                      className={cn(
                        "group relative p-4 rounded-2xl border transition-all cursor-pointer",
                        currentChatId === chat.id 
                          ? "bg-accent/5 border-accent shadow-sm" 
                          : "bg-bg-secondary border-transparent hover:bg-white hover:shadow-md"
                      )}
                      onClick={() => loadChat(chat)}
                    >
                      <div className="pr-8">
                        <p className={cn("text-xs font-bold truncate", currentChatId === chat.id ? "text-accent" : "text-text-primary")}>
                          {chat.title}
                        </p>
                        <p className="text-[10px] text-text-tertiary mt-1">
                          {new Date(chat.updatedAt).toLocaleDateString()} • {chat.messages.length} messages
                        </p>
                      </div>
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteChat(chat.id);
                          if (currentChatId === chat.id) startNewChat();
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 opacity-0 group-hover:opacity-100 text-error hover:bg-error/10 rounded-lg transition-all"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="p-6 bg-bg-secondary border-t border-border">
                <p className="text-[10px] text-text-tertiary text-center leading-relaxed">
                  Tes conversations sont sauvegardées pour que tu puisses reprendre tes révisions à tout moment.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="sticky top-0 z-10 h-16 bg-white border-b border-border px-space-5 flex items-center shrink-0">
        <button 
          onClick={() => setShowHistory(true)}
          className="p-2 -ml-2 text-text-tertiary hover:text-accent transition-colors mr-2"
          title="Historique des discussions"
        >
          <Menu size={24} />
        </button>

        <div className="flex items-center flex-1">
          <div>
            <h2 className="text-sm font-black text-accent uppercase tracking-wider">Maître Solon</h2>
            <p className="caption text-text-tertiary font-medium">Bac NS4 Expert • Mentor d'études</p>
          </div>
        </div>
        
        <button 
          onClick={() => setActiveTab('home')}
          className="p-2 text-text-tertiary hover:text-accent transition-colors"
        >
          <X size={20} />
        </button>
      </div>

      {/* Messages */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-6 md:px-12 py-8 space-y-10 no-scrollbar bg-white"
      >
        {messages.map((msg) => (
          <div 
            key={msg.id}
            className="w-full transition-all duration-200"
          >
            {msg.role === 'assistant' ? (
              <div className="w-full flex flex-col">
                {msg.sources && msg.sources.length > 0 && (
                  <div className="flex items-center space-x-2 mb-3">
                    <span className="text-[9px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Globe size={10} className="text-emerald-600 shrink-0" />
                      <span>Recherche en ligne effectuée</span>
                    </span>
                  </div>
                )}
                
                {/* Full-width elegant Markdown display */}
                <div className="markdown-body text-base md:text-[17px] leading-relaxed text-text-primary w-full">
                  <ReactMarkdown 
                    remarkPlugins={[remarkMath]} 
                    rehypePlugins={[rehypeKatex]}
                  >
                    {msg.content}
                  </ReactMarkdown>
                </div>

                {/* Grounding Sources */}
                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-6 pt-4 border-t border-border/80">
                    <div className="flex items-center space-x-1.5 text-text-secondary text-xs font-bold mb-3">
                      <Globe size={13} className="text-indigo-600 shrink-0" />
                      <span>Sources académiques & références explorées :</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.map((src, idx) => (
                        <a 
                          key={idx} 
                          href={src.uri} 
                          target="_blank" 
                          rel="noreferrer noopener"
                          className="inline-flex items-center space-x-1.5 bg-bg-secondary hover:bg-slate-100 border border-border hover:border-slate-300 text-[9px] font-bold text-text-secondary px-2.5 py-1 rounded-full transition-all"
                        >
                          <Search size={10} className="text-indigo-600 shrink-0" />
                          <span className="max-w-[150px] truncate">{src.title}</span>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* User Block - Simple elegant question styling with zero bubble */
              <div className="w-full flex flex-col pb-4 border-b border-slate-100">
                <p className="text-base font-bold text-slate-900 leading-relaxed whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            )}
          </div>
        ))}
        {isTyping && (
          <div className="flex items-center space-x-2 text-text-secondary italic caption">
            <span>Formulation de l'explication…</span>
            <div className="flex space-x-1">
              <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0 }} className="w-1 h-1 bg-text-secondary rounded-full" />
              <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1 h-1 bg-text-secondary rounded-full" />
              <motion.div animate={{ opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1 h-1 bg-text-secondary rounded-full" />
            </div>
          </div>
        )}
      </div>

      {/* Quick Actions */}
      {!isTyping && messages.length > 1 && (
        <div className="px-space-5 pb-space-3 flex gap-2 overflow-x-auto no-scrollbar">
          <button 
            onClick={() => handleAutoSend("Peux-tu simplifier l'explication et me donner les points clés ?")}
            className="shrink-0 flex items-center space-x-2 py-2 px-4 bg-white border border-border shadow-sm rounded-full text-xs font-bold text-text-secondary hover:text-accent hover:border-accent transition-colors"
          >
            <Sparkles size={14} className="text-warning" />
            <span>Simplifier l'explication</span>
          </button>
        </div>
      )}

      {/* Footer Area */}
      <div className="bg-white border-t border-border p-space-4 pb-safe shrink-0">
        {/* Attachment Previews */}
        <AnimatePresence>
          {attachments.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="flex gap-3 mb-4 overflow-x-auto no-scrollbar py-1"
            >
              {attachments.map((att) => (
                <div key={att.id} className="relative shrink-0">
                  <div className="w-16 h-16 rounded-xl border border-border overflow-hidden bg-bg-secondary flex items-center justify-center">
                    {att.type === 'image' ? (
                      <img src={att.preview} alt="preview" className="w-full h-full object-cover" />
                    ) : (
                      <File className="text-text-tertiary" size={24} />
                    )}
                  </div>
                  <button 
                    onClick={() => removeAttachment(att.id)}
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-surface-dark text-white flex items-center justify-center shadow-lg"
                  >
                    <X size={14} />
                  </button>
                  <p className="text-[10px] text-text-tertiary truncate w-16 mt-1">{att.file.name}</p>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex items-end space-x-3">
          <input 
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            multiple
            hidden
            accept="image/*,.pdf,.doc,.docx,.txt"
          />
          <input 
            type="file"
            ref={cameraInputRef}
            onChange={handleFileChange}
            capture="environment"
            accept="image/*"
            className="camera-trigger-chat"
            hidden
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="w-10 h-10 rounded-full flex items-center justify-center border border-border text-text-tertiary hover:text-accent transition-colors shrink-0"
          >
            <Paperclip size={20} />
          </button>
          
          <div className="flex-1 flex items-end space-x-2">
            <textarea
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Écris ton message..."
              className="flex-1 max-h-32 bg-bg-secondary rounded-[24px] px-4 py-3 text-body outline-none resize-none no-scrollbar"
            />
            <button
              onClick={handleSend}
              disabled={(!input.trim() && attachments.length === 0) || aiLoading}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-colors shrink-0",
                (input.trim() || attachments.length > 0) && !aiLoading ? "bg-accent text-white" : "bg-bg-tertiary text-text-tertiary"
              )}
            >
              <Send size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
