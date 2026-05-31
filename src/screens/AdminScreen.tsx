import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, Users, BarChart3, Settings, Database, PlusCircle, X, Image as ImageIcon, Check, Smartphone, Clock, AlertCircle, FileText, Trash2, Pencil, BookOpen, Upload, Loader2, Search, CheckCircle2, XCircle, Megaphone, Pin, Globe, Music, Video, Link } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { useStore, LibraryResource, Publication, PublicationType, PublicationMediaType } from '../store/useStore';
import { getSubjectStudyGuide } from '../data/subjectStudyGuides';
import { cn } from '@/src/lib/utils';
import { uploadToStorage, syncPaymentsFromDB, updatePaymentStatus, upsertPublication, deletePublication, upsertPodcast, deletePodcast, toDirectUrl, upsertProfile } from '../services/supabaseService';

const ConfirmationModal = ({ 
  isOpen, 
  onClose, 
  onConfirm, 
  title, 
  message, 
  confirmText = "Supprimer", 
  cancelText = "Annuler",
  type = 'danger'
}: { 
  isOpen: boolean; 
  onClose: () => void; 
  onConfirm: () => void; 
  title: string; 
  message: string; 
  confirmText?: string;
  cancelText?: string;
  type?: 'danger' | 'warning' | 'info';
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[110] bg-black/60 flex items-center justify-center p-space-5 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          className="bg-white w-full max-w-md rounded-3xl p-space-6 shadow-2xl"
          onClick={e => e.stopPropagation()}
        >
          <div className={cn(
            "w-12 h-12 rounded-2xl flex items-center justify-center mb-space-4",
            type === 'danger' ? "bg-danger/10 text-danger" : 
            type === 'warning' ? "bg-amber-100 text-amber-600" : 
            "bg-blue-100 text-blue-600"
          )}>
            <AlertCircle size={24} />
          </div>
          
          <h3 className="h3 mb-2">{title}</h3>
          <p className="body text-text-secondary mb-space-6">
            {message}
          </p>
          
          <div className="flex gap-3">
            <Button 
              variant="secondary" 
              fullWidth 
              onClick={onClose}
              className="h-12"
            >
              {cancelText}
            </Button>
            <Button 
              fullWidth 
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className={cn(
                "h-12",
                type === 'danger' ? "bg-danger hover:bg-danger/90" : 
                type === 'warning' ? "bg-amber-500 hover:bg-amber-600" : 
                ""
              )}
            >
              {confirmText}
            </Button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const ALL_MATIERES = [
  "Philosophie", 
  "Mathématiques", 
  "SVT", 
  "Géographie", 
  "Histoire", 
  "Physique", 
  "Chimie", 
  "Créole", 
  "Français", 
  "Économie", 
  "Anglais", 
  "Citoyenneté", 
  "Espagnol", 
  "EPS", 
  "Informatique"
].sort();

export const AdminScreen = () => {
  const { setCurrentView, pendingPayments } = useStore();
  const [activeForm, setActiveForm] = useState<'none' | 'podcast' | 'forecast' | 'payments' | 'annales' | 'past_exams' | 'subjects' | 'library_resources' | 'publications' | 'payment_config'>('none');

  const pendingCount = pendingPayments.filter(p => p.status === 'pending').length;

  const stats = [
    { label: 'Utilisateurs', value: '1,240', icon: Users, color: 'bg-blue-100 text-blue-600' },
    { label: 'Tests Réussis', value: '856', icon: BarChart3, color: 'bg-green-100 text-green-600' },
    { label: 'Questions AI', value: '4,210', icon: Database, color: 'bg-purple-100 text-purple-600' },
  ];

  return (
    <div className="flex flex-col h-full bg-bg-secondary overflow-y-auto">
      {/* Header */}
      <div className="p-space-5 pt-12 flex items-center gap-space-3 bg-white border-b border-border sticky top-0 z-10 transition-shadow">
        <button 
          onClick={() => setCurrentView('main')}
          className="p-2 hover:bg-bg-tertiary rounded-full transition-colors"
        >
          <ChevronLeft className="w-6 h-6 text-text-primary" />
        </button>
        <h1 className="h1">Espace Admin</h1>
      </div>

      <div className="p-space-5 space-y-space-5 pb-safe">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 gap-space-3">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-space-3 flex flex-col items-center text-center">
              <div className={`p-2 rounded-lg ${stat.color} mb-2`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <span className="data-medium text-text-primary">{stat.value}</span>
              <span className="small text-text-tertiary mt-1">{stat.label}</span>
            </Card>
          ))}
        </div>

        {/* Content Management */}
        <div className="space-y-space-3">
          <h2 className="h2 px-1">Gestion du Contenu</h2>
          
          <Card 
            onClick={() => setActiveForm('podcast')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-accent"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <PlusCircle className="w-6 h-6 text-accent" />
                <div>
                  <h3 className="body-medium">Publier un Podcast</h3>
                  <p className="small text-text-secondary">Ajouter un épisode de révision</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('forecast')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-accent"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <Database className="w-6 h-6 text-accent" />
                <div>
                  <h3 className="body-medium">Nouveau Pronostic</h3>
                  <p className="small text-text-secondary">Mettre à jour les sujets probables</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('annales')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-accent"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <FileText className="w-6 h-6 text-accent" />
                <div>
                  <h3 className="body-medium">Gestion des Annales</h3>
                  <p className="small text-text-secondary">Publier des archives (PDF/DOC)</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('past_exams')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-indigo-600"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <BookOpen className="w-6 h-6 text-indigo-600" />
                <div>
                  <h3 className="body-medium">Examens Passés LS</h3>
                  <p className="small text-text-secondary">Publier les sujets officiels PDF</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('subjects')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-emerald-600"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <BookOpen className="w-6 h-6 text-emerald-600" />
                <div>
                  <h3 className="body-medium">Lier des Ressources</h3>
                  <p className="small text-text-secondary">Lier PDF/Atik/Podcast aux sujets</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('library_resources')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-indigo-700"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <BookOpen className="w-6 h-6 text-indigo-700 shadow-sm" />
                <div>
                  <h3 className="body-medium">Bibliothèque de Ressources</h3>
                  <p className="small text-text-secondary">Publier fiches, PDFs et vidéos d'étude</p>
                </div>
              </div>
            </div>
          </Card>

          <Card 
            onClick={() => setActiveForm('payments')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-accent relative"
          >
            {pendingCount > 0 && (
              <div className="absolute -top-2 -right-2 bg-danger text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shadow-lg animate-bounce">
                {pendingCount}
              </div>
            )}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <Smartphone className="w-6 h-6 text-accent" />
                <div>
                  <h3 className="body-medium">Gestion des Paiements</h3>
                  <p className="small text-text-secondary">Valider MonCash & NatCash</p>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* Paramètres de paiement */}
        <div className="space-y-space-3">
          <h2 className="h2 px-1">Paramètres de Paiement</h2>
          <Card
            onClick={() => setActiveForm('payment_config')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-emerald-500"
          >
            <div className="flex items-center gap-space-3">
              <Settings className="w-6 h-6 text-emerald-600" />
              <div>
                <h3 className="body-medium">Numéros & Prix</h3>
                <p className="small text-text-secondary">Modifier MonCash, NatCash et les tarifs</p>
              </div>
            </div>
          </Card>
        </div>

        {/* System Status */}
        <div className="space-y-space-3">
          <h2 className="h2 px-1">État du Système</h2>
          <Card className="p-0 overflow-hidden">
            <div className="p-space-4 flex items-center justify-between border-b border-border">
              <div className="flex items-center gap-space-3">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="body">API Gemini</span>
              </div>
              <span className="caption text-text-secondary">Opérationnel</span>
            </div>
            <div className="p-space-4 flex items-center justify-between">
              <div className="flex items-center gap-space-3">
                <Settings className="w-5 h-5 text-text-secondary" />
                <span className="body">Configuration App</span>
              </div>
              <Button variant="secondary" className="h-9 px-4 text-sm">
                Gérer
              </Button>
            </div>
          </Card>
        </div>

        {/* Publications */}
        <div className="space-y-space-3">
          <h2 className="h2 px-1">Publications</h2>
          <Card
            onClick={() => setActiveForm('publications')}
            className="p-space-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-rose-500"
          >
            <div className="flex items-center gap-space-3">
              <Megaphone className="w-6 h-6 text-rose-500" />
              <div>
                <h3 className="body-medium">Publier une annonce</h3>
                <p className="small text-text-secondary">Conseils, infos, motivations pour les élèves</p>
              </div>
            </div>
          </Card>
        </div>

        <div className="pt-space-4">
          <Button variant="secondary" fullWidth onClick={() => setCurrentView('main')}>
            Quitter l'Admin
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {activeForm === 'podcast' && (
          <PodcastForm onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'forecast' && (
          <ForecastForm onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'payments' && (
          <PaymentManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'annales' && (
          <AnnaleManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'past_exams' && (
          <PastExamManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'subjects' && (
          <SubjectManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'library_resources' && (
          <LibraryManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'publications' && (
          <PublicationsManagementView onClose={() => setActiveForm('none')} />
        )}
        {activeForm === 'payment_config' && (
          <PaymentConfigView onClose={() => setActiveForm('none')} />
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── Paramètres de paiement (numéros + prix) ──────────────────────────────────
const PaymentConfigView = ({ onClose }: { onClose: () => void }) => {
  const { paymentConfig, setPaymentConfig } = useStore();
  const [form, setForm] = useState({
    moncash_number: paymentConfig.moncash.number,
    moncash_agent:  paymentConfig.moncash.agent,
    natcash_number: paymentConfig.natcash.number,
    natcash_agent:  paymentConfig.natcash.agent,
    monthlyPrice:   paymentConfig.monthlyPrice,
    yearlyPrice:    paymentConfig.yearlyPrice,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setPaymentConfig({
      moncash: { number: form.moncash_number.trim(), agent: form.moncash_agent.trim() },
      natcash: { number: form.natcash_number.trim(), agent: form.natcash_agent.trim() },
      monthlyPrice: form.monthlyPrice.trim(),
      yearlyPrice:  form.yearlyPrice.trim(),
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const field = (label: string, key: keyof typeof form, placeholder: string, hint?: string) => (
    <div className="space-y-1.5">
      <label className="text-[10px] font-black uppercase tracking-widest text-text-tertiary">{label}</label>
      {hint && <p className="text-[10px] text-text-tertiary -mt-1">{hint}</p>}
      <Input
        value={form[key]}
        onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
        placeholder={placeholder}
      />
    </div>
  );

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <h2 className="h2 font-bold">Numéros & Tarifs</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-6 pb-32">

        {/* MonCash */}
        <Card className="p-5 border-l-4 border-[#ffcc00] space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-[#ffcc00] flex items-center justify-center font-black text-black text-xs">MC</div>
            <h3 className="font-black text-sm uppercase tracking-wide">MonCash</h3>
          </div>
          {field('Numéro MonCash', 'moncash_number', 'Ex : 44556677', "Numéro affiché aux élèves")}
          {field("Nom de l'agent", 'moncash_agent', 'Ex : Dukens Mathieu')}
        </Card>

        {/* NatCash */}
        <Card className="p-5 border-l-4 border-[#00a651] space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-[#00a651] flex items-center justify-center">
              <Smartphone size={14} className="text-white" />
            </div>
            <h3 className="font-black text-sm uppercase tracking-wide">NatCash</h3>
          </div>
          {field('Numéro NatCash', 'natcash_number', 'Ex : 33445566', "Numéro affiché aux élèves")}
          {field("Nom de l'agent", 'natcash_agent', 'Ex : Dukens Mathieu')}
        </Card>

        {/* Prix */}
        <Card className="p-5 border-l-4 border-accent space-y-4">
          <h3 className="font-black text-sm uppercase tracking-wide text-accent">Prix des abonnements</h3>
          {field('Prix mensuel', 'monthlyPrice', 'Ex : 500 HTG', "Affiché sur l'écran d'abonnement")}
          {field('Prix annuel', 'yearlyPrice', 'Ex : 2500 HTG', "Affiché sur l'écran d'abonnement")}
        </Card>

        {/* Aperçu */}
        <div className="p-4 bg-bg-secondary rounded-2xl border border-border space-y-2">
          <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">Aperçu des changements</p>
          <div className="grid grid-cols-2 gap-y-1 text-xs">
            <span className="text-text-tertiary">MonCash</span>
            <span className="font-bold text-right">{form.moncash_number} · {form.moncash_agent}</span>
            <span className="text-text-tertiary">NatCash</span>
            <span className="font-bold text-right">{form.natcash_number} · {form.natcash_agent}</span>
            <span className="text-text-tertiary">Mensuel</span>
            <span className="font-bold text-accent text-right">{form.monthlyPrice}</span>
            <span className="text-text-tertiary">Annuel</span>
            <span className="font-bold text-accent text-right">{form.yearlyPrice}</span>
          </div>
        </div>

        <Button fullWidth onClick={handleSave} className={saved ? 'bg-success' : ''}>
          {saved ? (
            <><Check size={16} className="mr-2" /> Sauvegardé !</>
          ) : (
            'Enregistrer les modifications'
          )}
        </Button>
      </div>
    </motion.div>
  );
};

const AnnaleManagementView = ({ onClose }: { onClose: () => void }) => {
  const { annales, addAnnale, updateAnnale, removeAnnale } = useStore();
  const [isSuccess, setIsSuccess] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    year: '2025',
    matiere: 'SVT',
    title: '',
    type: 'PDF' as 'PDF' | 'DOC' | 'Autre',
    url: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updateAnnale(editingId, formData);
    } else {
      addAnnale(formData);
    }
    setIsSuccess(true);
    setFormData({ ...formData, title: '' });
    setEditingId(null);
    setTimeout(() => setIsSuccess(false), 2000);
  };

  const startEdit = (annale: any) => {
    setFormData({
      year: annale.year,
      matiere: annale.matiere,
      title: annale.title,
      type: annale.type,
      url: annale.url || ''
    });
    setEditingId(annale.id);
    setUploadError(null);
    document.querySelector('.management-view-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setUploadError(null);
    setFormData({
      year: '2025',
      matiere: 'SVT',
      title: '',
      type: 'PDF',
      url: ''
    });
  };

  const handlePdfFileChange = async (file: File) => {
    setUploadError(null);
    setIsUploading(true);
    const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
    const { url, error } = await uploadToStorage('media', file, 'pdfs');
    setIsUploading(false);
    if (url) {
      setFormData(prev => ({ ...prev, url, title: prev.title || cleanTitle }));
    } else {
      if (error) setUploadError(`⚠️ Upload échoué : ${error}. Entrez l'URL manuellement.`);
    }
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <h2 className="h2 font-bold">Archives & Annales</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-space-6 pb-24 management-view-content">
        {/* Add/Edit Form */}
        <Card className="p-5 shadow-sm border-2 border-accent/10">
          <h3 className="h3 mb-4 flex items-center gap-2">
            {editingId ? <Pencil size={20} className="text-accent" /> : <PlusCircle size={20} className="text-accent" />}
            {editingId ? "Modifier l'annale" : "Publier un nouveau sujet"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Année</label>
                <Input 
                  required
                  placeholder="Ex. 2024"
                  value={formData.year}
                  onChange={e => setFormData({...formData, year: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Format</label>
                <select 
                  className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                  value={formData.type}
                  onChange={e => setFormData({...formData, type: e.target.value as any})}
                >
                  <option value="PDF">PDF</option>
                  <option value="DOC">Word (.doc)</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
              <select 
                className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                value={formData.matiere}
                onChange={e => setFormData({...formData, matiere: e.target.value})}
              >
                {ALL_MATIERES.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Titre / Nom du fichier</label>
              <Input 
                required
                placeholder="Ex. Cahier d'épreuve Session Ordinaire"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Fichier Annale</label>
              <div className="relative">
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePdfFileChange(f); }}
                  className="hidden"
                  id="annale-file-upload"
                  disabled={isUploading}
                />
                <label
                  htmlFor="annale-file-upload"
                  className={cn(
                    "w-full p-4 border-2 border-dashed rounded-xl flex flex-col items-center justify-center text-center space-y-2 transition-colors cursor-pointer",
                    isUploading ? "border-accent/40 bg-accent/5 cursor-wait" : "border-border hover:bg-bg-tertiary",
                    formData.url ? "border-success/30 bg-success/5" : ""
                  )}
                >
                  {isUploading ? (
                    <>
                      <Loader2 size={22} className="text-accent animate-spin" />
                      <p className="small text-accent font-semibold">Upload en cours...</p>
                    </>
                  ) : formData.url ? (
                    <>
                      <CheckCircle2 size={22} className="text-success" />
                      <p className="small text-success font-semibold">Fichier uploadé avec succès</p>
                      <p className="text-[10px] text-text-tertiary truncate max-w-full px-2">{formData.url}</p>
                      <p className="text-[10px] text-text-tertiary">Cliquez pour remplacer</p>
                    </>
                  ) : (
                    <>
                      <div className="p-2 bg-accent/10 rounded-full text-accent">
                        <Upload size={20} />
                      </div>
                      <div>
                        <p className="body-medium font-bold text-text-primary uppercase tracking-widest text-[10px]">
                          Uploader le fichier
                        </p>
                        <p className="small text-text-tertiary">PDF, Word ou Document</p>
                      </div>
                    </>
                  )}
                </label>
              </div>
              {uploadError && (
                <p className="small text-amber-600 bg-amber-50 rounded-lg p-2">{uploadError}</p>
              )}
              <div className="space-y-1">
                <label className="caption-bold text-text-secondary uppercase tracking-wider text-[9px]">
                  Ou entrez l'URL directement (Dropbox, Drive…)
                </label>
                <Input
                  placeholder="https://dropbox.com/.../fichier.pdf"
                  value={formData.url}
                  onChange={e => setFormData({ ...formData, url: e.target.value })}
                  className="text-xs h-10"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              {editingId && (
                <Button variant="secondary" fullWidth onClick={cancelEdit} type="button">
                  Annuler
                </Button>
              )}
              <Button fullWidth type="submit" disabled={isUploading} className={cn(isSuccess && "bg-success hover:bg-success")}>
                {isUploading ? (
                  <><Loader2 className="mr-2 animate-spin" size={16} />Upload en cours...</>
                ) : isSuccess ? (
                  <><Check className="mr-2" /> {editingId ? 'Mis à jour' : 'Publié'} avec succès</>
                ) : (
                  editingId ? "Enregistrer les modifications" : "Publier l'Annale"
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Existing Archives List */}
        <div className="space-y-4">
          <h3 className="h3 px-1 text-text-primary">Annales publiées</h3>
          {annales.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-border border-dashed shadow-sm">
              <p className="small text-text-tertiary">Aucune annale publiée pour le moment.</p>
            </div>
          ) : (
            annales.map(annale => (
              <Card key={annale.id} className="p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                    annale.type === 'PDF' ? "bg-rose-100 text-rose-600" : "bg-blue-100 text-blue-600"
                  )}>
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="body-bold text-text-primary leading-none truncate">{annale.year} - {annale.title}</h4>
                    <p className="small text-text-tertiary mt-1 truncate">{annale.matiere} • {annale.type}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button 
                    onClick={() => startEdit(annale)}
                    className="p-2 text-text-tertiary hover:text-accent hover:bg-accent/5 rounded-full transition-all"
                    title="Modifier"
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => setConfirmDeleteId(annale.id)}
                    className="p-2 text-text-tertiary hover:text-danger hover:bg-danger/5 rounded-full transition-all"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <ConfirmationModal 
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) removeAnnale(confirmDeleteId);
        }}
        title="Supprimer l'annale ?"
        message="Cette action est irréversible. Le fichier ne sera plus accessible pour les élèves."
      />
    </motion.div>
  );
};


const PodcastForm = ({ onClose }: { onClose: () => void }) => {
  const { podcasts, addPodcast, updatePodcast, removePodcast } = useStore();
  const [sourceType, setSourceType] = useState<'link' | 'upload'>('link');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    matiere: 'SVT',
    auteur: 'Maître Solon',
    duree: '',
    audioUrl: '',
    image: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=200&h=200&fit=crop'
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // ── Détection automatique de la durée d'un fichier/URL audio ──────────────
  const detectDuration = (src: string): Promise<string> =>
    new Promise((resolve) => {
      const audio = new Audio(src);
      const timeout = setTimeout(() => resolve(''), 8000); // abandon après 8s
      audio.addEventListener('loadedmetadata', () => {
        clearTimeout(timeout);
        const total = Math.floor(audio.duration);
        if (!isFinite(total) || total <= 0) { resolve(''); return; }
        const m = Math.floor(total / 60);
        const s = total % 60;
        resolve(`${m}:${s.toString().padStart(2, '0')}`);
      });
      audio.addEventListener('error', () => { clearTimeout(timeout); resolve(''); });
    });

  const handleAudioFileChange = async (file: File) => {
    setSelectedFile(file);
    setUploadError(null);

    // Détecter la durée depuis le fichier local (avant upload)
    const objectUrl = URL.createObjectURL(file);
    const detectedDuree = await detectDuration(objectUrl);
    if (detectedDuree) setFormData(prev => ({ ...prev, duree: detectedDuree }));

    setIsUploading(true);
    const { url, error } = await uploadToStorage('media', file, 'podcasts');
    setIsUploading(false);
    if (url) {
      setFormData(prev => ({ ...prev, audioUrl: url }));
    } else {
      setFormData(prev => ({ ...prev, audioUrl: objectUrl }));
      if (error) setUploadError('⚠️ Upload Supabase échoué — lien temporaire utilisé.');
    }
  };

  // Détecter la durée depuis une URL lien (Dropbox, etc.) au blur du champ
  const handleUrlBlur = async (url: string) => {
    if (!url || formData.duree) return; // ne pas écraser une durée déjà connue
    const directUrl = url.includes('dropbox.com')
      ? url.replace(/([?&])dl=0(&|$)/, '$1').replace(/[?&]+$/, '') + (url.includes('?') ? '&' : '?') + 'raw=1'
      : url;
    const detected = await detectDuration(directUrl);
    if (detected) setFormData(prev => ({ ...prev, duree: detected }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingId ?? `p-${Date.now()}`;
    const podcastData = { ...formData, sourceType };

    // 1. Sauvegarder dans Supabase (source de vérité)
    const ok = await upsertPodcast({
      id,
      title:       podcastData.title,
      matiere:     podcastData.matiere,
      auteur:      podcastData.auteur,
      duree:       podcastData.duree,
      image:       podcastData.image,
      audio_url:   podcastData.audioUrl,
      source_type: podcastData.sourceType,
    });

    if (!ok) {
      setUploadError('⚠️ Erreur Supabase — podcast non sauvegardé en base.');
      return;
    }

    // 2. Mettre à jour le store local
    if (editingId) {
      updatePodcast(editingId, { ...podcastData, id });
    } else {
      addPodcast({ ...podcastData, id } as any);
    }

    setIsSuccess(true);
    setFormData({ ...formData, title: '', duree: '', audioUrl: '' });
    setEditingId(null);
    setSelectedFile(null);
    setTimeout(() => setIsSuccess(false), 2000);
  };

  const startEdit = (podcast: any) => {
    setFormData({
      title: podcast.title,
      matiere: podcast.matiere,
      auteur: podcast.auteur,
      duree: podcast.duree,
      audioUrl: podcast.audioUrl || '',
      image: podcast.image
    });
    setSourceType(podcast.sourceType || 'link');
    setEditingId(podcast.id);
    document.querySelector('.podcast-form-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: '',
      matiere: 'SVT',
      auteur: 'Maître Solon',
      duree: '',
      audioUrl: '',
      image: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=200&h=200&fit=crop'
    });
    setSourceType('link');
    setSelectedFile(null);
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-white flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between border-b border-border shrink-0">
        <h2 className="h2 font-bold">{editingId ? 'Modifier le Podcast' : 'Publier un Podcast'}</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-space-5 podcast-form-content">
        <Card className="p-5 shadow-sm border-2 border-accent/10">
          {isSuccess ? (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-8">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600">
                <Check size={40} />
              </div>
              <h3 className="h2">{editingId ? 'Podcast mis à jour !' : 'Podcast publié !'}</h3>
              <p className="body text-text-secondary">L'épisode a été enregistré avec succès.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-space-5 pb-safe">
              <div className="flex p-1 bg-bg-secondary rounded-xl">
                <button
                  type="button"
                  onClick={() => setSourceType('link')}
                  className={cn(
                    "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
                    sourceType === 'link' ? "bg-white text-accent shadow-sm" : "text-text-tertiary"
                  )}
                >
                  Lien Dropbox/Web
                </button>
                <button
                  type="button"
                  onClick={() => setSourceType('upload')}
                  className={cn(
                    "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
                    sourceType === 'upload' ? "bg-white text-accent shadow-sm" : "text-text-tertiary"
                  )}
                >
                  Upload Fichier
                </button>
              </div>

              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Titre</label>
                <Input 
                  required
                  placeholder="Ex. Les enzymes digestives" 
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                />
              </div>

              {sourceType === 'link' ? (
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Lien Dropbox ou URL audio</label>
                  <Input
                    required
                    placeholder="https://www.dropbox.com/s/..."
                    value={formData.audioUrl}
                    onChange={e => setFormData({...formData, audioUrl: e.target.value})}
                    onBlur={e => handleUrlBlur(e.target.value)}
                  />
                </div>
              ) : (
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Fichier Audio</label>
                  <div className="relative">
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => { const f = e.target.files?.[0]; if (f) handleAudioFileChange(f); }}
                      className="hidden"
                      id="audio-upload"
                      disabled={isUploading}
                    />
                    <label
                      htmlFor="audio-upload"
                      className={cn(
                        "w-full flex items-center justify-center gap-3 p-8 border-2 border-dashed rounded-2xl cursor-pointer transition-colors",
                        isUploading ? "border-accent/40 bg-accent/5 cursor-wait" : "border-border hover:bg-bg-tertiary"
                      )}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="text-accent animate-spin" />
                          <span className="body-medium text-accent">Upload en cours...</span>
                        </>
                      ) : (
                        <>
                          <Upload className="text-accent" />
                          <span className="body-medium">
                            {selectedFile ? selectedFile.name : (formData.audioUrl ? "Fichier uploadé ✓ (cliquez pour changer)" : "Cliquez pour uploader (.mp3, .wav)")}
                          </span>
                        </>
                      )}
                    </label>
                  </div>
                  {uploadError && (
                    <p className="small text-amber-600 bg-amber-50 rounded-lg p-2 mt-1">{uploadError}</p>
                  )}
                  {formData.audioUrl && !isUploading && (
                    <p className="small text-success bg-success/5 rounded-lg px-3 py-1.5 truncate">
                      ✓ {formData.audioUrl}
                    </p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
                  <select
                    className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                    value={formData.matiere}
                    onChange={e => setFormData({...formData, matiere: e.target.value})}
                  >
                    {ALL_MATIERES.map(m => (
                      <option key={m} value={m}>{m}</option>
                    ))}
                  </select>
                </div>
                {/* Durée auto-détectée — lecture seule */}
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Durée</label>
                  <div className="h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border flex items-center gap-2">
                    {formData.duree ? (
                      <>
                        <span className="text-sm font-bold text-text-primary">{formData.duree}</span>
                        <span className="text-[10px] text-success font-bold uppercase tracking-wider">✓ Auto</span>
                      </>
                    ) : (
                      <span className="text-sm text-text-tertiary italic">Détection auto…</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Auteur</label>
                <Input 
                  required
                  placeholder="Ex. Solon Podcast" 
                  value={formData.auteur}
                  onChange={e => setFormData({...formData, auteur: e.target.value})}
                />
              </div>
              
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Image de couverture</label>
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-16 bg-bg-tertiary rounded-xl flex items-center justify-center overflow-hidden">
                    <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files ? e.target.files[0] : null;
                        if (file) {
                          setFormData({ ...formData, image: URL.createObjectURL(file) });
                        }
                      }}
                      className="hidden" 
                      id="image-upload" 
                    />
                    <label 
                      htmlFor="image-upload"
                      className="h-10 px-4 bg-bg-secondary rounded-xl flex items-center justify-center text-sm font-medium cursor-pointer hover:bg-bg-tertiary transition-colors border border-border"
                    >
                      <ImageIcon size={16} className="mr-2 text-accent" />
                      Modifier
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                {editingId && (
                  <Button variant="secondary" fullWidth onClick={cancelEdit} type="button">
                    Annuler
                  </Button>
                )}
                <Button fullWidth type="submit" disabled={isUploading || (sourceType === 'upload' && !formData.audioUrl)}>
                  {isUploading ? (
                    <><Loader2 className="mr-2 animate-spin" size={16} /> Upload en cours...</>
                  ) : isSuccess ? "Enregistré !" : (editingId ? "Mettre à jour" : "Publier maintenant")}
                </Button>
              </div>
            </form>
          )}
        </Card>

        {/* Existing Podcasts List */}
        <div className="mt-8 space-y-4 pb-20">
          <h3 className="h3 px-1 text-text-primary">Podcasts publiés</h3>
          {podcasts.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-border border-dashed shadow-sm">
              <p className="small text-text-tertiary">Aucun podcast publié pour le moment.</p>
            </div>
          ) : (
            podcasts.map(p => (
              <Card key={p.id} className="p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 overflow-hidden">
                  <img src={p.image} alt="" className="w-10 h-10 rounded-lg object-cover shrink-0" />
                  <div className="min-w-0">
                    <h4 className="body-bold text-text-primary leading-none truncate">{p.title}</h4>
                    <p className="small text-text-tertiary mt-1 truncate">{p.matiere} • {p.duree}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button 
                    onClick={() => startEdit(p)}
                    className="p-2 text-text-tertiary hover:text-accent hover:bg-accent/5 rounded-full transition-all"
                    title="Modifier"
                  >
                    <Pencil size={18} />
                  </button>
                  <button 
                    onClick={() => setConfirmDeleteId(p.id)}
                    className="p-2 text-text-tertiary hover:text-danger hover:bg-danger/5 rounded-full transition-all"
                    title="Supprimer"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (confirmDeleteId) {
            await deletePodcast(confirmDeleteId);
            removePodcast(confirmDeleteId);
          }
        }}
        title="Supprimer le podcast ?"
        message="Cette action est irréversible. L'épisode audio ne sera plus disponible pour les élèves."
      />
    </motion.div>
  );
};


const ForecastForm = ({ onClose }: { onClose: () => void }) => {
  const { addFrequentForecast, addAngleMortForecast } = useStore();
  const [type, setType] = useState<'frequent' | 'angle_mort'>('frequent');
  
  const [formDataFrequent, setFormDataFrequent] = useState({
    theme: '',
    matiere: 'SVT',
    frequence_pct: 80,
    tendance: 'stable' as 'stable' | 'hausse' | 'baisse',
    format: 'Dissertation',
    difficulty: 'moyen' as 'facile' | 'moyen' | 'difficile',
    summaryPoints: ['', '', '']
  });

  const [formDataAngleMort, setFormDataAngleMort] = useState({
    theme: '',
    matiere: 'SVT',
    risque: 'élevé' as 'élevé' | 'modéré' | 'faible',
    derniere_apparition: '2018',
    justification: '',
    difficulty: 'difficile' as 'facile' | 'moyen' | 'difficile',
    summaryPoints: ['', '', '']
  });

  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (type === 'frequent') {
      addFrequentForecast(formDataFrequent);
    } else {
      addAngleMortForecast(formDataAngleMort);
    }
    setIsSuccess(true);
    setTimeout(() => {
      onClose();
    }, 1500);
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-white flex flex-col"
    >
      <div className="p-space-5 flex items-center justify-between border-b border-border shrink-0">
        <h2 className="h2 font-bold">Nouveau Pronostic</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>
      
      <div className="flex-1 overflow-y-auto p-space-5">
        {isSuccess ? (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center text-green-600">
              <Check size={40} />
            </div>
            <h3 className="h2">Pronostic ajouté !</h3>
            <p className="body text-text-secondary">Il est maintenant visible par tous les élèves.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-space-5">
            <div className="flex p-1 bg-bg-secondary rounded-xl">
              <button
                type="button"
                onClick={() => setType('frequent')}
                className={cn(
                  "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
                  type === 'frequent' ? "bg-white text-accent shadow-sm" : "text-text-tertiary"
                )}
              >
                Incontournable
              </button>
              <button
                type="button"
                onClick={() => setType('angle_mort')}
                className={cn(
                  "flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all",
                  type === 'angle_mort' ? "bg-white text-accent shadow-sm" : "text-text-tertiary"
                )}
              >
                Angle Mort
              </button>
            </div>

            {type === 'frequent' ? (
              <>
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Thème / Chapitre</label>
                  <Input 
                    required
                    placeholder="Ex. Photosynthèse" 
                    value={formDataFrequent.theme}
                    onChange={e => setFormDataFrequent({...formDataFrequent, theme: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Probabilité (%)</label>
                  <div className="flex items-center gap-4">
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      className="flex-1 accent-accent"
                      value={formDataFrequent.frequence_pct}
                      onChange={e => setFormDataFrequent({...formDataFrequent, frequence_pct: parseInt(e.target.value)})}
                    />
                    <span className="body-medium w-12 text-right">{formDataFrequent.frequence_pct}%</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataFrequent.matiere}
                      onChange={e => setFormDataFrequent({...formDataFrequent, matiere: e.target.value})}
                    >
                      {ALL_MATIERES.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Tendance</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataFrequent.tendance}
                      onChange={e => setFormDataFrequent({...formDataFrequent, tendance: e.target.value as any})}
                    >
                      <option value="stable">Stable</option>
                      <option value="hausse">En hausse</option>
                      <option value="baisse">En baisse</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Format probable</label>
                    <Input 
                      required
                      placeholder="Ex. Schéma" 
                      value={formDataFrequent.format}
                      onChange={e => setFormDataFrequent({...formDataFrequent, format: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Difficulté</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataFrequent.difficulty}
                      onChange={e => setFormDataFrequent({...formDataFrequent, difficulty: e.target.value as any})}
                    >
                      <option value="facile">Facile</option>
                      <option value="moyen">Moyen</option>
                      <option value="difficile">Difficile</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">3 Points clés (Dernière minute)</label>
                  <div className="space-y-2">
                    {[0, 1, 2].map(idx => (
                      <Input 
                        key={idx}
                        placeholder={`Point n°${idx + 1}`}
                        value={formDataFrequent.summaryPoints?.[idx] || ''}
                        onChange={e => {
                          const newPoints = [...(formDataFrequent.summaryPoints || [])];
                          newPoints[idx] = e.target.value;
                          setFormDataFrequent({...formDataFrequent, summaryPoints: newPoints});
                        }}
                      />
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Sujet "Angle Mort"</label>
                  <Input 
                    required
                    placeholder="Ex. La tectonique des plaques" 
                    value={formDataAngleMort.theme}
                    onChange={e => setFormDataAngleMort({...formDataAngleMort, theme: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataAngleMort.matiere}
                      onChange={e => setFormDataAngleMort({...formDataAngleMort, matiere: e.target.value})}
                    >
                      {ALL_MATIERES.map(m => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Difficulté</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataAngleMort.difficulty}
                      onChange={e => setFormDataAngleMort({...formDataAngleMort, difficulty: e.target.value as any})}
                    >
                      <option value="facile">Facile</option>
                      <option value="moyen">Moyen</option>
                      <option value="difficile">Difficile</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">Risque</label>
                    <select 
                      className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                      value={formDataAngleMort.risque}
                      onChange={e => setFormDataAngleMort({...formDataAngleMort, risque: e.target.value as any})}
                    >
                      <option value="élevé">Élevé</option>
                      <option value="modéré">Modéré</option>
                      <option value="faible">Faible</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="caption-bold text-text-secondary uppercase tracking-wider">An. Apparition</label>
                    <Input 
                      required
                      placeholder="Ex. 2012" 
                      value={formDataAngleMort.derniere_apparition}
                      onChange={e => setFormDataAngleMort({...formDataAngleMort, derniere_apparition: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">3 Points clés (Dernière minute)</label>
                  <div className="space-y-2">
                    {[0, 1, 2].map(idx => (
                      <Input 
                        key={idx}
                        placeholder={`Point n°${idx + 1}`}
                        value={formDataAngleMort.summaryPoints?.[idx] || ''}
                        onChange={e => {
                          const newPoints = [...(formDataAngleMort.summaryPoints || [])];
                          newPoints[idx] = e.target.value;
                          setFormDataAngleMort({...formDataAngleMort, summaryPoints: newPoints});
                        }}
                      />
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Justification</label>
                  <textarea 
                    className="w-full min-h-[100px] p-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 text-text-primary body"
                    placeholder="Pourquoi ce risque ?"
                    value={formDataAngleMort.justification}
                    onChange={e => setFormDataAngleMort({...formDataAngleMort, justification: e.target.value})}
                  />
                </div>
              </>
            )}

            <div className="pt-4">
              <Button fullWidth type="submit">Publier le pronostic</Button>
            </div>
          </form>
        )}
      </div>
    </motion.div>
  );
};

const PaymentManagementView = ({ onClose }: { onClose: () => void }) => {
  const { pendingPayments, approvePayment, rejectPayment } = useStore();
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [zoomedImage, setZoomedImage] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [dbPayments, setDbPayments] = useState<typeof pendingPayments>([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Chargement depuis Supabase au montage
  React.useEffect(() => {
    const load = async () => {
      setIsSyncing(true);
      const data = await syncPaymentsFromDB();
      if (data) setDbPayments(data as typeof pendingPayments);
      setIsSyncing(false);
    };
    load();
  }, []);

  // Fusion local + Supabase (sans doublons)
  const allPayments = React.useMemo(() => {
    const map = new Map<string, (typeof pendingPayments)[number]>();
    [...dbPayments, ...pendingPayments].forEach(p => map.set(p.id, p));
    return Array.from(map.values()).sort((a, b) => b.date - a.date);
  }, [pendingPayments, dbPayments]);

  const handleApprove = async (id: string) => {
    // approvePayment(id); // Retiré pour ne pas activer le premium de l'admin
    await updatePaymentStatus(id, 'approved');
    
    const payment = allPayments.find(p => p.id === id);
    if (payment && payment.userId) {
       // 750 HTG → 'basic' (10 msgs), 1000 HTG → 'premium' (1000 msgs/mois)
       const plan = payment.amount.includes('1000') ? 'premium' : 'basic';
       await upsertProfile(payment.userId, { is_premium: true, subscription_plan: plan });
    }

    setDbPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'approved' } : p));
  };

  const handleReject = async (id: string) => {
    // rejectPayment(id); // Retiré pour éviter les conflits
    await updatePaymentStatus(id, 'rejected');
    setDbPayments(prev => prev.map(p => p.id === id ? { ...p, status: 'rejected' } : p));
  };

  const stats = React.useMemo(() => ({
    pending: allPayments.filter(p => p.status === 'pending').length,
    approved: allPayments.filter(p => p.status === 'approved').length,
    rejected: allPayments.filter(p => p.status === 'rejected').length,
    total: allPayments.length,
  }), [allPayments]);

  const filteredPayments = React.useMemo(() => {
    let list = filter === 'pending'
      ? allPayments.filter(p => p.status === 'pending')
      : allPayments;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.userName?.toLowerCase().includes(q) ||
        p.phone?.toLowerCase().includes(q) ||
        p.transactionId?.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allPayments, filter, search]);

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <h2 className="h2 font-bold">Paiements Reçus</h2>
          {isSyncing && <Loader2 size={16} className="text-accent animate-spin" />}
        </div>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      {/* Statistiques */}
      <div className="px-space-5 py-3 bg-white border-b border-border shrink-0">
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-amber-50 rounded-xl p-2.5 text-center">
            <p className="text-lg font-black text-amber-600">{stats.pending}</p>
            <p className="text-[9px] font-bold text-amber-500 uppercase">En attente</p>
          </div>
          <div className="bg-success/10 rounded-xl p-2.5 text-center">
            <p className="text-lg font-black text-success">{stats.approved}</p>
            <p className="text-[9px] font-bold text-success/80 uppercase">Validés</p>
          </div>
          <div className="bg-danger/10 rounded-xl p-2.5 text-center">
            <p className="text-lg font-black text-danger">{stats.rejected}</p>
            <p className="text-[9px] font-bold text-danger/80 uppercase">Rejetés</p>
          </div>
          <div className="bg-bg-tertiary rounded-xl p-2.5 text-center">
            <p className="text-lg font-black text-text-primary">{stats.total}</p>
            <p className="text-[9px] font-bold text-text-tertiary uppercase">Total</p>
          </div>
        </div>
      </div>

      {/* Filtres + Recherche */}
      <div className="p-space-5 bg-white border-b border-border flex flex-col gap-2 shrink-0">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
          <input
            type="text"
            placeholder="Rechercher par nom, téléphone, ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-4 bg-bg-secondary rounded-xl border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent/20"
          />
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter('pending')}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-bold transition-all",
              filter === 'pending' ? "bg-accent text-white shadow-sm" : "bg-bg-tertiary text-text-secondary"
            )}
          >
            En attente ({stats.pending})
          </button>
          <button
            onClick={() => setFilter('all')}
            className={cn(
              "px-4 py-2 rounded-full text-xs font-bold transition-all",
              filter === 'all' ? "bg-accent text-white shadow-sm" : "bg-bg-tertiary text-text-secondary"
            )}
          >
            Tous ({stats.total})
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-space-5 space-y-4 pb-safe">
        {filteredPayments.length === 0 ? (
          <div className="py-20 text-center space-y-4">
            <div className="w-16 h-16 bg-bg-tertiary rounded-full flex items-center justify-center mx-auto text-text-tertiary">
              <Clock size={32} />
            </div>
            <p className="body text-text-tertiary">Aucun paiement trouvé.</p>
          </div>
        ) : (
          filteredPayments.map((payment) => (
            <Card key={payment.id} className="p-0 overflow-hidden">
              <div className="p-4 border-b border-border flex justify-between items-start">
                <div>
                  <h3 className="body-bold text-text-primary">{payment.userName}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={cn(
                      "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                      payment.method === 'moncash' ? "bg-[#ffcc00]/20 text-[#cca300]" : "bg-[#00a651]/20 text-[#00803e]"
                    )}>
                      {payment.method}
                    </span>
                    <span className="text-[10px] text-text-tertiary">
                      {new Date(payment.date).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <p className="body-bold text-accent">{payment.amount}</p>
                  <span className={cn(
                    "text-[9px] font-bold px-1.5 py-0.5 rounded uppercase mt-1 inline-block",
                    payment.status === 'pending' ? "bg-amber-100 text-amber-700" :
                    payment.status === 'approved' ? "bg-success/10 text-success" :
                    "bg-danger/10 text-danger"
                  )}>
                    {payment.status === 'pending' ? 'Attente' : 
                     payment.status === 'approved' ? 'Validé' : 'Rejeté'}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-bg-secondary grid grid-cols-2 gap-4">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="caption-bold text-text-tertiary uppercase tracking-wider text-[8px]">Téléphone</p>
                    <p className="body-medium text-text-primary">{payment.phone}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="caption-bold text-text-tertiary uppercase tracking-wider text-[8px]">ID Trans.</p>
                    <p className="body-medium text-text-primary font-mono truncate">{payment.transactionId || 'N/A'}</p>
                  </div>
                </div>
                
                {payment.proofImage && (
                  <div className="space-y-1">
                    <p className="caption-bold text-text-tertiary uppercase tracking-wider text-[8px]">Preuve Image</p>
                    <button 
                      onClick={() => setZoomedImage(payment.proofImage!)}
                      className="w-full aspect-square rounded-lg border border-border overflow-hidden group relative"
                    >
                      <img src={payment.proofImage} alt="Proof" className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <ImageIcon size={16} className="text-white" />
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {payment.status === 'pending' && (
                <div className="p-3 bg-white grid grid-cols-2 gap-3 border-t border-border">
                  <Button
                    variant="secondary"
                    className="h-10 text-danger border-danger/20 hover:bg-danger/5"
                    onClick={() => handleReject(payment.id)}
                  >
                    <XCircle size={16} className="mr-1.5" />
                    Rejeter
                  </Button>
                  <Button
                    className="h-10 bg-success hover:bg-success/90"
                    onClick={() => handleApprove(payment.id)}
                  >
                    <CheckCircle2 size={16} className="mr-1.5" />
                    Valider
                  </Button>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImage(null)}
            className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-space-5"
          >
            <button 
              onClick={() => setZoomedImage(null)}
              className="absolute top-12 right-6 p-2 bg-white/10 text-white rounded-full"
            >
              <X size={24} />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-4xl h-full flex items-center justify-center"
            >
              <img 
                src={zoomedImage} 
                alt="Proof Full" 
                className="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              />
            </motion.div>
            <p className="text-white/60 text-sm mt-4">Cliquez n'importe où pour fermer</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

const PastExamManagementView = ({ onClose }: { onClose: () => void }) => {
  const { pastExams, addPastExam, updatePastExam, removePastExam } = useStore();
  const [isSuccess, setIsSuccess] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    year: '2024',
    matiere: 'SVT',
    title: '',
    filiere: [] as string[],
    url: ''
  });

  const FILIERES = ['SVT', 'LLA', 'SMP', 'SES'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updatePastExam(editingId, formData as any);
    } else {
      addPastExam(formData as any);
    }
    setIsSuccess(true);
    setFormData({ ...formData, title: '', url: '' });
    setEditingId(null);
    setTimeout(() => setIsSuccess(false), 2000);
  };

  const toggleFiliere = (f: string) => {
    setFormData(prev => ({
      ...prev,
      filiere: prev.filiere.includes(f) 
        ? prev.filiere.filter(item => item !== f)
        : [...prev.filiere, f]
    }));
  };

  const startEdit = (exam: any) => {
    setFormData({
      year: exam.year,
      matiere: exam.matiere,
      title: exam.title,
      filiere: exam.filiere,
      url: exam.url || ''
    });
    setEditingId(exam.id);
    document.querySelector('.management-view-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <h2 className="h2 font-bold text-indigo-600">Examens Passés LS</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-space-6 pb-24 management-view-content">
        <Card className="p-5 shadow-sm border-2 border-indigo-600/10">
          <h3 className="h3 mb-4 flex items-center gap-2">
            {editingId ? <Pencil size={20} className="text-indigo-600" /> : <PlusCircle size={20} className="text-indigo-600" />}
            {editingId ? "Modifier l'examen" : "Publier un sujet officiel"}
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Année</label>
                <Input 
                  required
                  placeholder="Ex. 2024"
                  value={formData.year}
                  onChange={e => setFormData({...formData, year: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
                <select 
                  className="w-full h-[52px] px-4 bg-bg-secondary rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                  value={formData.matiere}
                  onChange={e => setFormData({...formData, matiere: e.target.value})}
                >
                  {ALL_MATIERES.map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Titre de l'examen</label>
              <Input 
                required
                placeholder="Ex. Sujet Officiel SVT - Session Ordinaire"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
              />
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Filières concernées</label>
              <div className="flex flex-wrap gap-2">
                {FILIERES.map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => toggleFiliere(f)}
                    className={cn(
                      "px-3 py-1.5 rounded-lg border text-xs font-bold transition-all",
                      formData.filiere.includes(f) ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-text-secondary border-border"
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">URL du PDF</label>
              <Input 
                required
                placeholder="https://dropbox.com/.../sujet.pdf"
                value={formData.url}
                onChange={e => setFormData({...formData, url: e.target.value})}
              />
            </div>

            <div className="flex gap-3 pt-2">
              {editingId && (
                <Button variant="secondary" fullWidth onClick={() => setEditingId(null)} type="button">
                  Annuler
                </Button>
              )}
              <Button fullWidth type="submit" className={cn(isSuccess && "bg-success hover:bg-success")}>
                {isSuccess ? <><Check className="mr-2" /> Succès</> : (editingId ? "Enregistrer" : "Publier l'Examen")}
              </Button>
            </div>
          </form>
        </Card>

        <div className="space-y-4">
          <h3 className="h3 px-1 text-text-primary">Examens LS publiés</h3>
          {pastExams.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-border border-dashed shadow-sm">
              <p className="small text-text-tertiary">Aucun examen publié pour le moment.</p>
            </div>
          ) : (
            pastExams.map(exam => (
              <Card key={exam.id} className="p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    <BookOpen size={20} />
                  </div>
                  <div className="min-w-0">
                    <h4 className="body-bold text-text-primary leading-none truncate">{exam.year} • {exam.title}</h4>
                    <p className="small text-text-tertiary mt-1 truncate">{exam.matiere} • {exam.filiere.join(', ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button onClick={() => startEdit(exam)} className="p-2 text-text-tertiary hover:text-indigo-600"><Pencil size={18} /></button>
                  <button onClick={() => setConfirmDeleteId(exam.id)} className="p-2 text-text-tertiary hover:text-danger"><Trash2 size={18} /></button>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>

      <ConfirmationModal 
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) removePastExam(confirmDeleteId);
        }}
        title="Supprimer l'examen ?"
        message="Cette action supprimera définitivement le sujet PDF pour les élèves."
      />
    </motion.div>
  );
};

const SubjectManagementView = ({ onClose }: { onClose: () => void }) => {
  const { subjects, updateSubject, podcasts } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMatiere, setSelectedMatiere] = useState('Tous');
  const [editingSubjectId, setEditingSubjectId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    articleUrl: '',
    podcastId: '',
    pdfUrl: '',
    studyGuideEssentiel: '',
    studyGuidePointsClefs: '',
    studyGuideReperesBac: '',
    studyGuideQuizQ1: '',
    studyGuideQuizA1: '',
    studyGuideQuizQ2: '',
    studyGuideQuizA2: ''
  });

  const filteredSubjects = subjects.filter(s => {
    const matchesSearch = s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         s.matiere.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMatiere = selectedMatiere === 'Tous' || s.matiere === selectedMatiere;
    return matchesSearch && matchesMatiere;
  });

  const handleEdit = (subject: any) => {
    setEditingSubjectId(subject.id);
    const staticG = getSubjectStudyGuide(subject.id, subject.title, subject.matiere);
    setFormData({
      title: subject.title || '',
      description: subject.description || '',
      articleUrl: subject.articleUrl || '',
      podcastId: subject.podcastId || '',
      pdfUrl: subject.pdfUrl || '',
      studyGuideEssentiel: subject.studyGuideEssentiel !== undefined ? subject.studyGuideEssentiel : staticG.essentiel,
      studyGuidePointsClefs: subject.studyGuidePointsClefs !== undefined ? subject.studyGuidePointsClefs.join('\n') : staticG.pointsClefs.join('\n'),
      studyGuideReperesBac: subject.studyGuideReperesBac !== undefined ? subject.studyGuideReperesBac : staticG.reperesBac,
      studyGuideQuizQ1: subject.studyGuideQuiz?.[0]?.question || staticG.quiz?.[0]?.question || '',
      studyGuideQuizA1: subject.studyGuideQuiz?.[0]?.rps || staticG.quiz?.[0]?.rps || '',
      studyGuideQuizQ2: subject.studyGuideQuiz?.[1]?.question || staticG.quiz?.[1]?.question || '',
      studyGuideQuizA2: subject.studyGuideQuiz?.[1]?.rps || staticG.quiz?.[1]?.rps || '',
    });
    document.querySelector('.subject-list-container')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingSubjectId) {
      updateSubject(editingSubjectId, {
        title: formData.title,
        description: formData.description,
        articleUrl: formData.articleUrl,
        podcastId: formData.podcastId,
        pdfUrl: formData.pdfUrl,
        studyGuideEssentiel: formData.studyGuideEssentiel,
        studyGuidePointsClefs: formData.studyGuidePointsClefs.split('\n').filter(line => line.trim().length > 0),
        studyGuideReperesBac: formData.studyGuideReperesBac,
        studyGuideQuiz: [
          { question: formData.studyGuideQuizQ1, rps: formData.studyGuideQuizA1 },
          { question: formData.studyGuideQuizQ2, rps: formData.studyGuideQuizA2 }
        ]
      });
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setEditingSubjectId(null);
      }, 1500);
    }
  };

  // Image Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImageFile(file);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      processImageFile(file);
    }
  };

  const processImageFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64Data = e.target?.result as string;
      const imgMarkdown = `\n\n![Image administrative](${base64Data})\n\n`;
      setFormData(prev => ({
        ...prev,
        studyGuideEssentiel: prev.studyGuideEssentiel + imgMarkdown
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <h2 className="h2 font-bold">Modifier les Sujets & Ressources</h2>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-6 subject-list-container pb-24">
        {editingSubjectId ? (
          <Card className="p-5 border-2 border-indigo-600/20 max-w-2xl mx-auto bg-white shadow-xl">
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 mb-1 inline-block">Éditeur de Sujet</span>
                <h3 className="h3 font-extrabold text-slate-800">Sujet : {subjects.find(s => s.id === editingSubjectId)?.title}</h3>
              </div>
              <button onClick={() => setEditingSubjectId(null)} className="text-text-tertiary hover:text-slate-800 transition-colors"><X size={20} /></button>
            </div>
            
            <form onSubmit={handleSave} className="space-y-5">
              {/* Core Information */}
              <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-150 space-y-3">
                <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">Identité du Sujet</h4>
                
                <div className="space-y-1">
                  <label className="caption-bold text-slate-700">Titre de révision</label>
                  <Input 
                    placeholder="Entrez le titre du sujet" 
                    value={formData.title}
                    onChange={e => setFormData({...formData, title: e.target.value})}
                    className="bg-white"
                    required
                  />
                </div>

                <div className="space-y-1">
                  <label className="caption-bold text-slate-700">Description (Résumé en bref)</label>
                  <textarea 
                    className="w-full min-h-[70px] p-3 text-sm bg-white rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                    placeholder="Entrez une brève description du sujet"
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    required
                  />
                </div>
              </div>

              {/* Study Guide Markdown Sheets */}
              <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-150 space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">Fiche de Révision (Markdown + LaTeX)</h4>
                  <span className="text-[9px] font-bold bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded">Formules $...$ autorisées</span>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-baseline">
                    <label className="caption-bold text-slate-700">Contenu Essentiel du Cours</label>
                    <span className="text-[10px] text-text-tertiary">Utilise du Markdown</span>
                  </div>
                  <textarea 
                    className="w-full min-h-[220px] p-3 text-sm font-mono bg-white rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20 leading-relaxed"
                    placeholder="Écrivez le cours en détail. Exemple de formule math: $$\int_{a}^{b} f(x) dx$$. Exemple grec: $\phi\iota\lambda\epsilon\hat{\iota}\nu$"
                    value={formData.studyGuideEssentiel}
                    onChange={e => setFormData({...formData, studyGuideEssentiel: e.target.value})}
                    required
                  />
                </div>

                {/* Drag and Drop Image Zone */}
                <div 
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={cn(
                    "border-2 border-dashed rounded-xl p-space-4 text-center cursor-pointer transition-colors",
                    isDragging ? "bg-indigo-50 border-indigo-500" : "bg-white border-border hover:border-slate-400"
                  )}
                  onClick={() => document.getElementById('admin-image-input-subject')?.click()}
                >
                  <input 
                    type="file" 
                    id="admin-image-input-subject" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={handleImageSelect}
                  />
                  <ImageIcon className="w-8 h-8 text-indigo-600 mx-auto mb-2" />
                  <span className="caption-bold text-indigo-700 block text-xs">Fichiers multimédias : Glissez ou cliquez pour insérer une image</span>
                  <span className="text-[10px] text-text-tertiary block mt-1">L'image sera transformée en code Markdown persistant dans le texte n'importe où !</span>
                </div>
              </div>

              {/* Revision Points, Advice, and Quiz */}
              <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-150 space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider font-bold">Méthodologie & Exercices de Test</h4>

                <div className="space-y-1">
                  <label className="caption-bold text-slate-700">Points Clés de Maîtrise (Une ligne par point)</label>
                  <textarea 
                    className="w-full min-h-[90px] p-3 text-xs font-semibold text-slate-800 bg-white rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                    placeholder="Points clés importants, séparés par un retour à la ligne"
                    value={formData.studyGuidePointsClefs}
                    onChange={e => setFormData({...formData, studyGuidePointsClefs: e.target.value})}
                  />
                </div>

                <div className="space-y-1">
                  <label className="caption-bold text-slate-700">Astuces et Conseils d'Examen (Repères Bac)</label>
                  <textarea 
                    className="w-full min-h-[85px] p-3 text-xs text-slate-800 bg-white rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                    placeholder="Note méthodologique ou pièges fréquents à l'examen..."
                    value={formData.studyGuideReperesBac}
                    onChange={e => setFormData({...formData, studyGuideReperesBac: e.target.value})}
                  />
                </div>

                <div className="border-t border-slate-200/65 pt-3 space-y-3">
                  <span className="caption-bold text-slate-600 block uppercase text-[10px] tracking-wider">Mini-Quiz Interactif d'Évaluation</span>
                  
                  <div className="space-y-2.5">
                    <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                      <span className="text-[9px] font-black text-slate-400">QUESTION 1</span>
                      <Input 
                        placeholder="Question 1 ?" 
                        value={formData.studyGuideQuizQ1}
                        onChange={e => setFormData({...formData, studyGuideQuizQ1: e.target.value})}
                        className="bg-slate-50/50 focus:bg-white text-xs h-9"
                      />
                      <Input 
                        placeholder="Réponse attendue 1 ?" 
                        value={formData.studyGuideQuizA1}
                        onChange={e => setFormData({...formData, studyGuideQuizA1: e.target.value})}
                        className="bg-slate-50/50 focus:bg-white text-xs h-9"
                      />
                    </div>

                    <div className="bg-white p-3 rounded-xl border border-slate-150 space-y-2">
                      <span className="text-[9px] font-black text-slate-400">QUESTION 2</span>
                      <Input 
                        placeholder="Question 2 ?" 
                        value={formData.studyGuideQuizQ2}
                        onChange={e => setFormData({...formData, studyGuideQuizQ2: e.target.value})}
                        className="bg-slate-50/50 focus:bg-white text-xs h-9"
                      />
                      <Input 
                        placeholder="Réponse attendue 2 ?" 
                        value={formData.studyGuideQuizA2}
                        onChange={e => setFormData({...formData, studyGuideQuizA2: e.target.value})}
                        className="bg-slate-50/50 focus:bg-white text-xs h-9"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* External linked resources */}
              <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-150 space-y-3">
                <h4 className="text-xs font-black uppercase text-slate-500 tracking-wider">Liens de Ressources</h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="caption-bold text-slate-700 text-xs">Lien de l'Article</label>
                    <Input 
                      placeholder="https://exemple.com/article" 
                      value={formData.articleUrl}
                      onChange={e => setFormData({...formData, articleUrl: e.target.value})}
                      className="bg-white text-xs h-10"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="caption-bold text-slate-700 text-xs">Lien du PDF d'études</label>
                    <Input 
                      placeholder="https://dropbox.com/s/fichier.pdf" 
                      value={formData.pdfUrl}
                      onChange={e => setFormData({...formData, pdfUrl: e.target.value})}
                      className="bg-white text-xs h-10"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="caption-bold text-slate-700 text-xs">Podcast lié</label>
                  <select 
                    className="w-full h-10 px-3 bg-white text-xs rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                    value={formData.podcastId}
                    onChange={e => setFormData({...formData, podcastId: e.target.value})}
                  >
                    <option value="">Aucun Podcast lié</option>
                    {podcasts.map(p => (
                      <option key={p.id} value={p.id}>{p.title} ({p.matiere})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <Button variant="secondary" fullWidth onClick={() => setEditingSubjectId(null)} type="button" className="h-12">
                  Annuler
                </Button>
                <Button fullWidth type="submit" className={cn("h-12 bg-indigo-600 hover:bg-indigo-700 text-white", isSuccess && "bg-success hover:bg-success")}>
                  {isSuccess ? <><Check className="mr-2 animate-bounce" /> Enregistré !</> : "Enregistrer les modifications"}
                </Button>
              </div>
            </form>
          </Card>
        ) : (
          <>
            <div className="space-y-4">
              <div className="flex flex-col gap-3">
                <Input 
                  placeholder="Rechercher yon sujet..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="bg-white"
                />
                <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {['Tous', ...ALL_MATIERES].map(m => (
                    <button
                      key={m}
                      onClick={() => setSelectedMatiere(m)}
                      className={cn(
                        "px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border",
                        selectedMatiere === m ? "bg-accent text-white border-accent" : "bg-white text-text-secondary border-border"
                      )}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                {filteredSubjects.map(subject => (
                  <Card 
                    key={subject.id} 
                    className="p-4 flex items-center justify-between hover:shadow-md transition-shadow group"
                  >
                    <div className="min-w-0 pr-4">
                      <h4 className="body-bold text-text-primary font-bold truncate">{subject.title}</h4>
                      <p className="small text-text-tertiary shrink-0">{subject.matiere}</p>
                      <div className="flex gap-2 mt-2">
                        {subject.pdfUrl && <span className="text-[8px] px-1.5 py-0.5 bg-rose-100 text-rose-600 rounded font-black uppercase">PDF</span>}
                        {subject.articleUrl && <span className="text-[8px] px-1.5 py-0.5 bg-blue-100 text-blue-600 rounded font-black uppercase">Atik</span>}
                        {subject.podcastId && <span className="text-[8px] px-1.5 py-0.5 bg-amber-100 text-amber-600 rounded font-black uppercase">Podcast</span>}
                        {subject.studyGuideEssentiel && <span className="text-[8px] px-1.5 py-0.5 bg-indigo-100 text-indigo-700 rounded font-black uppercase">Fiche Personnalisée</span>}
                      </div>
                    </div>
                    <Button 
                      variant="secondary" 
                      onClick={() => handleEdit(subject)}
                      className="shrink-0 group-hover:bg-indigo-600 group-hover:text-white transition-all h-10 px-4"
                    >
                      <Pencil size={14} className="mr-2" />
                      Modifier
                    </Button>
                  </Card>
                ))}
                {filteredSubjects.length === 0 && (
                  <div className="text-center py-10 opacity-50">
                    <p className="body-medium">Aucun sujet trouvé.</p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
};


export const LibraryManagementView = ({ onClose }: { onClose: () => void }) => {
  const { libraryResources, addLibraryResource, updateLibraryResource, removeLibraryResource } = useStore();
  const [isSuccess, setIsSuccess] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [pdfSourceType, setPdfSourceType] = useState<'link' | 'upload'>('link');

  const [type, setType] = useState<'pdf' | 'article' | 'video' | 'book'>('article');
  const [title, setTitle] = useState('');
  const [matiere, setMatiere] = useState('Mathématiques');
  const [url, setUrl] = useState('');
  const [content, setContent] = useState('');
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=300&fit=crop');

  // Presets of beautiful covers to let admin click to select instantly
  const COVER_PRESETS = [
    { name: 'Littérature / Philo', url: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=300&fit=crop' },
    { name: 'Maths / Sciences', url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=400&h=300&fit=crop' },
    { name: 'Biologie / SVT', url: 'https://images.unsplash.com/photo-1530210124550-912dc1381cb8?w=400&h=300&fit=crop' },
    { name: 'Physique / Chimie', url: 'https://images.unsplash.com/photo-1507668077129-56e32842fceb?w=400&h=300&fit=crop' },
    { name: 'Socio-économie / Histoire', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=400&h=300&fit=crop' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const resourceData = {
      title,
      type,
      matiere,
      coverImage,
      url: type === 'article' ? undefined : url,
      content: type === 'article' ? content : undefined,
    };

    if (editingId) {
      updateLibraryResource(editingId, resourceData);
    } else {
      addLibraryResource(resourceData);
    }

    setIsSuccess(true);
    resetForm();
    setTimeout(() => setIsSuccess(false), 2000);
  };

  const startEdit = (res: LibraryResource) => {
    setEditingId(res.id);
    setType(res.type);
    setTitle(res.title);
    setMatiere(res.matiere);
    setUrl(res.url || '');
    setContent(res.content || '');
    setCoverImage(res.coverImage || '');
    document.querySelector('.library-management-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setUrl('');
    setContent('');
    setUploadError(null);
    setPdfSourceType('link');
    setCoverImage(COVER_PRESETS[0].url);
  };

  const handlePdfLibraryUpload = async (file: File) => {
    setUploadError(null);
    setIsUploading(true);
    const { url: uploadedUrl, error } = await uploadToStorage('media', file, 'library-pdfs');
    setIsUploading(false);
    if (uploadedUrl) {
      setUrl(uploadedUrl);
      if (!title) setTitle(file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' '));
    } else {
      setUploadError(`⚠️ Upload échoué : ${error}. Entrez l'URL manuellement.`);
    }
  };

  return (
    <motion.div 
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      {/* Header */}
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <div className="flex items-center space-x-2">
          <BookOpen className="text-indigo-600 w-5 h-5" />
          <h2 className="h2 font-bold text-text-primary">Publier dans la Bibliothèque</h2>
        </div>
        <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-full transition-colors">
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-space-6 pb-24 library-management-content">
        {/* Editor Card */}
        <Card className="p-5 shadow-sm border-2 border-indigo-100">
          <h3 className="h3 mb-4 flex items-center gap-2 text-indigo-950">
            {editingId ? <Pencil size={18} className="text-indigo-650" /> : <PlusCircle size={18} className="text-indigo-650" />}
            {editingId ? "Modifier la ressource" : "Nouvelle publication académique"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Type selector */}
            <div className="space-y-1.5">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Format de la ressource</label>
              <div className="flex p-1 bg-bg-secondary rounded-xl border border-border">
                <button
                  type="button"
                  onClick={() => { setType('article'); setUrl(''); }}
                  className={cn(
                    "flex-1 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                    type === 'article' ? "bg-white text-indigo-700 shadow-sm" : "text-text-tertiary"
                  )}
                >
                  Article / Fiche
                </button>
                <button
                  type="button"
                  onClick={() => { setType('pdf'); setContent(''); }}
                  className={cn(
                    "flex-1 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                    type === 'pdf' ? "bg-white text-indigo-700 shadow-sm" : "text-text-tertiary"
                  )}
                >
                  Document PDF
                </button>
                <button
                  type="button"
                  onClick={() => { setType('video'); setContent(''); }}
                  className={cn(
                    "flex-1 py-2 px-3 rounded-lg text-xs font-black uppercase tracking-wider transition-all",
                    type === 'video' ? "bg-white text-indigo-700 shadow-sm" : "text-text-tertiary"
                  )}
                >
                  Vidéo Youtube
                </button>
              </div>
            </div>

            {/* Title / Matter */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Titre de la publication</label>
              <Input 
                required
                placeholder="Ex. Résumé complet de thermodynamique"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Matière</label>
              <select 
                className="w-full h-[52px] px-4 bg-white rounded-radius-input border border-border focus:outline-none focus:ring-2 focus:ring-accent/20"
                value={matiere}
                onChange={e => setMatiere(e.target.value)}
              >
                {ALL_MATIERES.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            {/* Dynamic content option */}
            {type === 'article' ? (
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="caption-bold text-text-secondary uppercase tracking-wider">Contenu de la fiche (Markdown supporté)</label>
                  <span className="text-[10px] text-text-tertiary font-medium">Formules LaTeX: $...$ et $$...$$</span>
                </div>
                <textarea
                  required
                  rows={8}
                  placeholder={`Utilisez Markdown pour formater :\n# Titre principal\n## Sous-titre\n- Un point clé\n- Un autre point...\n\nUtilisez des balises mathématiques si besoin.`}
                  className="w-full p-4 bg-white border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 text-sm font-sans"
                  value={content}
                  onChange={e => setContent(e.target.value)}
                />
              </div>
            ) : type === 'pdf' ? (
              <div className="space-y-3">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">Fichier PDF</label>
                {/* Source toggle */}
                <div className="flex p-1 bg-bg-secondary rounded-xl border border-border">
                  <button type="button" onClick={() => setPdfSourceType('link')}
                    className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                      pdfSourceType === 'link' ? "bg-white text-indigo-700 shadow-sm" : "text-text-tertiary")}>
                    Lien URL
                  </button>
                  <button type="button" onClick={() => setPdfSourceType('upload')}
                    className={cn("flex-1 py-2 rounded-lg text-xs font-bold transition-all",
                      pdfSourceType === 'upload' ? "bg-white text-indigo-700 shadow-sm" : "text-text-tertiary")}>
                    Uploader un fichier
                  </button>
                </div>

                {pdfSourceType === 'link' ? (
                  <Input
                    required
                    placeholder="https://example.com/cours.pdf"
                    value={url}
                    onChange={e => setUrl(e.target.value)}
                  />
                ) : (
                  <div className="space-y-2">
                    <input type="file" accept=".pdf" className="hidden" id="lib-pdf-upload"
                      disabled={isUploading}
                      onChange={e => { const f = e.target.files?.[0]; if (f) handlePdfLibraryUpload(f); }}
                    />
                    <label htmlFor="lib-pdf-upload"
                      className={cn(
                        "w-full p-5 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-colors",
                        isUploading ? "border-indigo-300 bg-indigo-50 cursor-wait" :
                          url ? "border-success/30 bg-success/5" : "border-border hover:bg-bg-tertiary"
                      )}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 size={24} className="text-indigo-600 animate-spin" />
                          <span className="small text-indigo-600 font-semibold">Upload en cours…</span>
                        </>
                      ) : url ? (
                        <>
                          <CheckCircle2 size={24} className="text-success" />
                          <span className="small text-success font-semibold">PDF uploadé avec succès ✓</span>
                          <span className="text-[10px] text-text-tertiary truncate max-w-full px-2">{url}</span>
                          <span className="text-[10px] text-text-tertiary">Cliquez pour remplacer</span>
                        </>
                      ) : (
                        <>
                          <Upload size={24} className="text-indigo-600" />
                          <span className="body-medium text-text-secondary">Cliquez pour uploader le PDF</span>
                          <span className="small text-text-tertiary">Format .pdf uniquement</span>
                        </>
                      )}
                    </label>
                    {uploadError && (
                      <p className="small text-amber-600 bg-amber-50 rounded-lg p-2">{uploadError}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <label className="caption-bold text-text-secondary uppercase tracking-wider">
                  Lien de la vidéo YouTube
                </label>
                <Input
                  required
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={url}
                  onChange={e => setUrl(e.target.value)}
                />
              </div>
            )}

            {/* Cover photo selection presets */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Image de couverture</label>
              
              {/* Presets Grid */}
              <div className="grid grid-cols-5 gap-2">
                {COVER_PRESETS.map((preset, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setCoverImage(preset.url)}
                    className={cn(
                      "aspect-video rounded-lg overflow-hidden border-2 relative group",
                      coverImage === preset.url ? "border-indigo-600 scale-95 shadow-sm" : "border-transparent opacity-80 hover:opacity-100"
                    )}
                    title={preset.name}
                  >
                    <img src={preset.url} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 py-0.5 bg-black/55 text-white text-[7px] text-center truncate">
                      {preset.name.split(' ')[0]}
                    </div>
                  </button>
                ))}
              </div>

              {/* Custom Cover URL */}
              <div className="pt-2">
                <Input 
                  placeholder="Ou entrez une URL d'image personnalisée"
                  value={coverImage}
                  onChange={e => setCoverImage(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-3 pt-3">
              {editingId && (
                <Button variant="secondary" fullWidth onClick={resetForm} type="button">
                  Annuler
                </Button>
              )}
              <Button fullWidth type="submit" className={cn(isSuccess && "bg-success hover:bg-success")}>
                {isSuccess ? <><Check className="mr-2" /> {editingId ? 'Ressource modifiée !' : 'Ressource publiée !'}</> : (editingId ? "Mettre à jour la ressource" : "Publier maintenant")}
              </Button>
            </div>
          </form>
        </Card>

        {/* List of current library resources in Admin View */}
        <div className="space-y-4">
          <h3 className="h3 px-1 text-slate-900 flex items-center justify-between">
            <span>Ressources de la bibliothèque</span>
            <span className="text-xs bg-slate-200 px-2 py-0.5 rounded-full text-slate-700 font-bold">{libraryResources.length}</span>
          </h3>

          {libraryResources.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-border shadow-sm">
              <p className="small text-text-tertiary">La bibliothèque est vide.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {libraryResources.map(res => (
                <Card key={res.id} className="p-3.5 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 overflow-hidden">
                    <img src={res.coverImage} alt="" className="w-12 h-12 rounded-xl object-cover shrink-0 border" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[8px] font-black uppercase text-indigo-700 max-w-[80px] truncate">{res.matiere}</span>
                        <span className="text-[7px] font-semibold bg-slate-100 uppercase text-slate-600 px-1 rounded">{res.type}</span>
                      </div>
                      <h4 className="body-bold text-text-primary mt-0.5 leading-snug truncate">{res.title}</h4>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <button 
                      onClick={() => startEdit(res)}
                      className="p-2 text-text-tertiary hover:text-indigo-650 hover:bg-indigo-50/50 rounded-full transition-all"
                      title="Modifier"
                    >
                      <Pencil size={18} />
                    </button>
                    <button 
                      onClick={() => setConfirmDeleteId(res.id)}
                      className="p-2 text-text-tertiary hover:text-danger hover:bg-danger/5 rounded-full transition-all"
                      title="Supprimer"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal 
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) removeLibraryResource(confirmDeleteId);
        }}
        title="Supprimer la ressource ?"
        message="Cette action supprimera définitivement le document ou la vidéo de la bibliothèque d'étude des élèves."
      />
    </motion.div>
  );
};


// ── Publications Management ───────────────────────────────────────────────────
const PUB_TYPES: { value: PublicationType; label: string; color: string; bg: string }[] = [
  { value: 'annonce',    label: '📢 Annonce',    color: 'text-rose-600',   bg: 'bg-rose-50 border-rose-200'   },
  { value: 'conseil',    label: '💡 Conseil',    color: 'text-amber-600',  bg: 'bg-amber-50 border-amber-200' },
  { value: 'motivation', label: '🔥 Motivation', color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
  { value: 'info',       label: 'ℹ️ Info',       color: 'text-blue-600',   bg: 'bg-blue-50 border-blue-200'   },
];

const MEDIA_TYPES: { value: PublicationMediaType; label: string; icon: React.ReactNode; accept?: string; hint: string }[] = [
  { value: 'none',  label: 'Texte seul',  icon: <FileText size={16}/>,    hint: 'Juste du texte/markdown' },
  { value: 'pdf',   label: 'PDF / Doc',   icon: <FileText size={16}/>,    accept: '.pdf,.doc,.docx', hint: 'Cours, annales, exercices…' },
  { value: 'audio', label: 'Podcast',     icon: <Music size={16}/>,       accept: 'audio/*',         hint: 'Audio MP3, WAV, AAC…' },
  { value: 'video', label: 'Vidéo',       icon: <Video size={16}/>,       accept: 'video/*',         hint: 'Fichier vidéo ou lien YouTube' },
  { value: 'link',  label: 'Lien web',    icon: <Link size={16}/>,        hint: 'Site, article, ressource externe' },
];

const FILIERES_LIST = ['SVT', 'LLA', 'SMP', 'SES'] as const;

const PublicationsManagementView = ({ onClose }: { onClose: () => void }) => {
  const { publications, addPublication, updatePublication, removePublication, user } = useStore();
  const [editingId, setEditingId]           = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isSuccess, setIsSuccess]           = useState(false);
  const [isSaving, setIsSaving]             = useState(false);
  const [saveError, setSaveError]           = useState<string | null>(null);
  const [isUploading, setIsUploading]       = useState<'cover' | 'media' | null>(null);
  const [uploadError, setUploadError]       = useState<string | null>(null);

  const emptyForm = {
    title:      '',
    content:    '',
    type:       'annonce' as PublicationType,
    author:     user?.name || 'Admin Solon',
    coverImage: '',
    filieres:   [] as string[],
    isPinned:   false,
    mediaType:  'none' as PublicationMediaType,
    mediaUrl:   '',
    mediaLabel: '',
  };
  const [form, setForm] = useState(emptyForm);

  // ── Handlers ────────────────────────────────────────────────────────────────
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    setIsSaving(true);

    try {
      // Préparer l'ID et la date
      const now       = Date.now();
      const pubId     = editingId ?? `pub-${now}`;
      const createdAt = editingId
        ? (publications.find(p => p.id === editingId)?.createdAt ?? now)
        : now;

      // Construire l'objet Supabase
      const supaPub = {
        id:          pubId,
        title:       form.title,
        content:     form.content,
        type:        form.type,
        author:      form.author,
        cover_image: form.coverImage  || null,
        filieres:    form.filieres,
        is_pinned:   form.isPinned,
        created_at:  new Date(createdAt).toISOString(),
        media_type:  form.mediaType !== 'none' ? form.mediaType : 'none',
        media_url:   form.mediaUrl   ? toDirectUrl(form.mediaUrl) : null,
        media_label: form.mediaLabel || null,
      };

      // ── Écriture dans Supabase (source de vérité) ──
      const ok = await upsertPublication(supaPub);
      if (!ok) throw new Error('Supabase upsert retourné false');

      // ── Mise à jour du store local ──
      const localPub = {
        title:      form.title,
        content:    form.content,
        type:       form.type,
        author:     form.author,
        coverImage: form.coverImage   || undefined,
        filieres:   form.filieres     as any,
        isPinned:   form.isPinned,
        mediaType:  form.mediaType    !== 'none' ? form.mediaType : undefined,
        mediaUrl:   form.mediaUrl     ? toDirectUrl(form.mediaUrl) : undefined,
        mediaLabel: form.mediaLabel   || undefined,
      };

      if (editingId) {
        updatePublication(editingId, localPub);
      } else {
        addPublication({ ...localPub, id: pubId, createdAt });
      }

      setIsSuccess(true);
      setForm(emptyForm);
      setEditingId(null);
      setTimeout(() => setIsSuccess(false), 2500);
    } catch (err: any) {
      console.error('[Publications] handleSubmit error:', err);
      setSaveError('Erreur de publication. Vérifiez votre connexion et réessayez.');
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (pub: Publication) => {
    setForm({
      title:      pub.title,
      content:    pub.content,
      type:       pub.type,
      author:     pub.author,
      coverImage: pub.coverImage  || '',
      filieres:   pub.filieres as string[],
      isPinned:   pub.isPinned,
      mediaType:  pub.mediaType   || 'none',
      mediaUrl:   pub.mediaUrl    || '',
      mediaLabel: pub.mediaLabel  || '',
    });
    setEditingId(pub.id);
    document.querySelector('.pub-view-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => { setEditingId(null); setForm(emptyForm); };

  const toggleFiliere = (f: string) =>
    setForm(prev => ({
      ...prev,
      filieres: prev.filieres.includes(f)
        ? prev.filieres.filter(x => x !== f)
        : [...prev.filieres, f],
    }));

  const handleUpload = async (file: File, slot: 'cover' | 'media') => {
    setIsUploading(slot);
    setUploadError(null);
    const folder = slot === 'cover' ? 'publications/covers' : 'publications/media';
    const { url, error } = await uploadToStorage('media', file, folder);
    setIsUploading(null);
    if (!url) {
      setUploadError(`Échec de l'upload : ${error ?? 'erreur inconnue'}`);
      return;
    }
    if (slot === 'cover') {
      setForm(p => ({ ...p, coverImage: url }));
    } else {
      setForm(p => ({ ...p, mediaUrl: url, mediaLabel: p.mediaLabel || file.name }));
    }
  };

  // ── Rendu liste ──────────────────────────────────────────────────────────────
  const mediaIcon = (mt?: PublicationMediaType) => {
    if (mt === 'pdf')   return <FileText size={13} className="text-rose-500" />;
    if (mt === 'audio') return <Music     size={13} className="text-purple-500" />;
    if (mt === 'video') return <Video     size={13} className="text-blue-500" />;
    if (mt === 'link')  return <Link      size={13} className="text-teal-500" />;
    return null;
  };

  const sortedPublications = [...publications].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.createdAt - a.createdAt;
  });

  const selectedMediaDef = MEDIA_TYPES.find(m => m.value === form.mediaType)!;

  return (
    <motion.div
      initial={{ y: '100%' }}
      animate={{ y: 0 }}
      exit={{ y: '100%' }}
      className="fixed inset-0 z-50 bg-bg-secondary flex flex-col"
    >
      {/* Header */}
      <div className="p-space-5 pt-12 flex items-center justify-between bg-white border-b border-border shrink-0">
        <div className="flex items-center gap-3">
          <Megaphone size={22} className="text-rose-500" />
          <h2 className="h2 font-bold">Publications</h2>
        </div>
        <button onClick={onClose} className="p-1"><X /></button>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-space-6 pb-24 pub-view-content">

        {/* ── Formulaire ─────────────────────────────────────────────────────── */}
        <Card className="p-5 shadow-sm border-2 border-rose-100">
          <h3 className="h3 mb-4 flex items-center gap-2">
            {editingId
              ? <Pencil size={20} className="text-rose-500" />
              : <PlusCircle size={20} className="text-rose-500" />}
            {editingId ? 'Modifier la publication' : 'Nouvelle publication'}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* ── Type de publication ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Type</label>
              <div className="grid grid-cols-2 gap-2">
                {PUB_TYPES.map(pt => (
                  <button key={pt.value} type="button"
                    onClick={() => setForm(p => ({ ...p, type: pt.value }))}
                    className={cn(
                      'py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all text-left',
                      form.type === pt.value
                        ? `${pt.bg} ${pt.color} border-current`
                        : 'bg-white border-border text-text-tertiary',
                    )}
                  >{pt.label}</button>
                ))}
              </div>
            </div>

            {/* ── Titre ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Titre</label>
              <Input required placeholder="Ex. Nouveau podcast SVT disponible !"
                value={form.title}
                onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
            </div>

            {/* ── Contenu texte (optionnel si média) ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">
                Description / Message{' '}
                <span className="normal-case font-normal text-text-tertiary">(Markdown — optionnel si média joint)</span>
              </label>
              <textarea
                rows={4}
                placeholder={"Écris ton message ici...\n**Gras**, *italique*, listes, etc."}
                value={form.content}
                onChange={e => setForm(p => ({ ...p, content: e.target.value }))}
                className="w-full p-4 bg-bg-secondary rounded-xl border border-border focus:outline-none focus:ring-2 focus:ring-rose-300 text-sm text-text-primary resize-none"
              />
            </div>

            {/* ── Auteur ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">Auteur</label>
              <Input placeholder="Admin Solon" value={form.author}
                onChange={e => setForm(p => ({ ...p, author: e.target.value }))} />
            </div>

            {/* ─────────────────────────────────────────────────────────────── */}
            {/* ── Section MÉDIA ── */}
            <div className="space-y-3 p-4 bg-bg-secondary rounded-2xl border border-border">
              <label className="caption-bold text-text-secondary uppercase tracking-wider block">
                Média joint (optionnel)
              </label>

              {/* Sélecteur de type de média */}
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {MEDIA_TYPES.map(mt => (
                  <button key={mt.value} type="button"
                    onClick={() => setForm(p => ({ ...p, mediaType: mt.value, mediaUrl: '', mediaLabel: '' }))}
                    className={cn(
                      'flex flex-col items-center gap-1 py-2.5 px-2 rounded-xl border text-[11px] font-semibold transition-all',
                      form.mediaType === mt.value
                        ? 'bg-accent text-white border-accent'
                        : 'bg-white border-border text-text-tertiary hover:border-accent/40',
                    )}
                  >
                    {mt.icon}
                    {mt.label}
                  </button>
                ))}
              </div>

              {/* Zone d'upload / URL selon le type */}
              {form.mediaType !== 'none' && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 overflow-hidden"
                  >
                    <p className="text-[11px] text-text-tertiary">{selectedMediaDef.hint}</p>

                    {/* Bouton upload fichier (PDF, audio, video) */}
                    {form.mediaType !== 'link' && (
                      <>
                        <input
                          type="file"
                          id="pub-media-upload"
                          accept={selectedMediaDef.accept}
                          className="hidden"
                          disabled={!!isUploading}
                          onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'media'); e.target.value = ''; }}
                        />
                        <label htmlFor="pub-media-upload"
                          className={cn(
                            'flex items-center gap-3 p-4 border-2 border-dashed rounded-xl cursor-pointer transition-colors',
                            isUploading === 'media'   ? 'border-accent/40 bg-accent/5 cursor-wait' :
                            uploadError               ? 'border-danger/40 bg-danger/5' :
                            form.mediaUrl             ? 'border-success/40 bg-success/5' :
                                                        'border-border hover:bg-white',
                          )}
                        >
                          {isUploading === 'media' ? (
                            <><Loader2 size={20} className="text-accent animate-spin shrink-0" />
                              <span className="text-sm font-medium text-accent">Upload en cours…</span></>
                          ) : uploadError ? (
                            <><AlertCircle size={20} className="text-danger shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-danger">Échec de l'upload</p>
                                <p className="text-[10px] text-danger/70 truncate">{uploadError}</p>
                              </div></>
                          ) : form.mediaUrl ? (
                            <><CheckCircle2 size={20} className="text-success shrink-0" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-success">Fichier prêt ✓</p>
                                <p className="text-[10px] text-text-tertiary truncate">{form.mediaUrl}</p>
                              </div></>
                          ) : (
                            <><Upload size={20} className="text-accent shrink-0" />
                              <div>
                                <p className="text-sm font-semibold text-text-primary">Cliquer pour uploader</p>
                                <p className="text-[11px] text-text-tertiary">{selectedMediaDef.accept || 'Tous fichiers'}</p>
                              </div></>
                          )}
                        </label>

                        {/* Aide Dropbox spécifique aux podcasts */}
                        {form.mediaType === 'audio' && (
                          <div className="p-3 bg-purple-50 border border-purple-100 rounded-xl">
                            <p className="text-[11px] font-bold text-purple-700 mb-1">🎙 Utiliser un lien Dropbox</p>
                            <p className="text-[10px] text-purple-600 leading-relaxed">
                              Sur Dropbox → clic droit sur le fichier → <strong>Copier le lien</strong> → coller ci-dessous.<br/>
                              Le lien sera automatiquement converti pour la lecture.
                            </p>
                          </div>
                        )}

                        <p className="text-[10px] text-text-tertiary text-center">— ou coller une URL directement ci-dessous —</p>
                      </>
                    )}

                    {/* Champ URL */}
                    <Input
                      placeholder={
                        form.mediaType === 'link'  ? 'https://site.com/ressource' :
                        form.mediaType === 'audio' ? 'https://www.dropbox.com/scl/fi/…/podcast.mp3?rlkey=…&dl=0' :
                        form.mediaType === 'video' ? 'https://youtube.com/watch?v=…  ou URL directe' :
                        'https://www.dropbox.com/scl/fi/…/cours.pdf?rlkey=…&dl=0'
                      }
                      value={form.mediaUrl}
                      onChange={e => setForm(p => ({ ...p, mediaUrl: e.target.value }))}
                    />

                    {/* Label affiché */}
                    <Input
                      placeholder={
                        form.mediaType === 'audio' ? 'Ex. Podcast – Photosynthèse (12min)' :
                        form.mediaType === 'pdf'   ? 'Ex. Cours SVT – Chapitre 3.pdf' :
                        form.mediaType === 'video' ? 'Ex. Vidéo – Les enzymes digestives' :
                        'Ex. Lire l\'article complet'
                      }
                      value={form.mediaLabel}
                      onChange={e => setForm(p => ({ ...p, mediaLabel: e.target.value }))}
                    />
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* ── Image de couverture ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider">
                Image de couverture <span className="normal-case font-normal text-text-tertiary">(optionnel)</span>
              </label>
              <div className="flex gap-3 items-start">
                {form.coverImage && (
                  <img src={form.coverImage} alt="cover" className="w-16 h-16 rounded-xl object-cover border border-border shrink-0" />
                )}
                <div className="flex-1 space-y-2">
                  <input type="file" accept="image/*" id="pub-cover-upload" className="hidden"
                    disabled={!!isUploading}
                    onChange={e => { const f = e.target.files?.[0]; if (f) handleUpload(f, 'cover'); }} />
                  <label htmlFor="pub-cover-upload"
                    className="flex items-center gap-2 px-4 py-2.5 bg-bg-secondary border border-dashed border-border rounded-xl cursor-pointer hover:bg-white transition-colors text-sm text-text-secondary font-medium"
                  >
                    {isUploading === 'cover'
                      ? <><Loader2 size={15} className="animate-spin text-rose-500" /> Upload image…</>
                      : <><Upload size={15} /> Choisir une image</>}
                  </label>
                  <Input placeholder="Ou coller une URL image…" value={form.coverImage}
                    onChange={e => setForm(p => ({ ...p, coverImage: e.target.value }))}
                    className="text-xs h-9" />
                </div>
              </div>
            </div>

            {/* ── Filières ciblées ── */}
            <div className="space-y-2">
              <label className="caption-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                <Globe size={13} /> Filières ciblées
                <span className="text-[10px] normal-case font-normal text-text-tertiary ml-1">(vide = toutes)</span>
              </label>
              <div className="flex gap-2 flex-wrap">
                {FILIERES_LIST.map(f => (
                  <button key={f} type="button" onClick={() => toggleFiliere(f)}
                    className={cn(
                      'px-3 py-1.5 rounded-lg border text-xs font-bold transition-all',
                      form.filieres.includes(f) ? 'bg-rose-500 text-white border-rose-500' : 'bg-white text-text-secondary border-border',
                    )}
                  >{f}</button>
                ))}
              </div>
            </div>

            {/* ── Épingler ── */}
            <button type="button"
              onClick={() => setForm(p => ({ ...p, isPinned: !p.isPinned }))}
              className={cn(
                'w-full flex items-center gap-3 p-3.5 rounded-xl border transition-all',
                form.isPinned ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-white border-border text-text-secondary',
              )}
            >
              <Pin size={18} className={form.isPinned ? 'text-amber-500' : ''} />
              <span className="text-sm font-semibold">
                {form.isPinned ? '📌 Épinglée en haut du fil' : 'Épingler cette publication'}
              </span>
            </button>

            {/* ── Message d'erreur ── */}
            {saveError && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-600">
                <AlertCircle size={16} className="shrink-0" />
                {saveError}
              </div>
            )}

            {/* ── Boutons ── */}
            <div className="flex gap-3 pt-2">
              {editingId && (
                <Button variant="secondary" fullWidth onClick={cancelEdit} type="button" className="h-12">Annuler</Button>
              )}
              <Button fullWidth type="submit"
                disabled={!!isUploading || isSaving}
                className={cn('h-12', isSuccess && 'bg-success hover:bg-success')}
              >
                {isSuccess ? (
                  <><Check size={16} className="mr-2" />{editingId ? 'Mis à jour !' : 'Publié !'}</>
                ) : isSaving ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" />Publication en cours…</>
                ) : isUploading ? (
                  <><Loader2 size={16} className="mr-2 animate-spin" />Upload…</>
                ) : editingId ? 'Enregistrer les modifications' : '📢 Publier maintenant'}
              </Button>
            </div>
          </form>
        </Card>

        {/* ── Liste ───────────────────────────────────────────────────────── */}
        <div className="space-y-4">
          <h3 className="h3 px-1">Publications publiées ({publications.length})</h3>
          {sortedPublications.length === 0 ? (
            <div className="text-center py-10 bg-white rounded-2xl border border-dashed border-border">
              <Megaphone size={32} className="text-text-tertiary mx-auto mb-2" />
              <p className="small text-text-tertiary">Aucune publication pour l'instant.</p>
            </div>
          ) : (
            sortedPublications.map(pub => {
              const pt = PUB_TYPES.find(t => t.value === pub.type)!;
              return (
                <Card key={pub.id} className="p-4 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      {/* Badges */}
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <span className={cn('text-[10px] font-bold px-2 py-0.5 rounded-full border', pt.bg, pt.color)}>
                          {pt.label}
                        </span>
                        {pub.isPinned && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center gap-1">
                            <Pin size={9} /> Épinglé
                          </span>
                        )}
                        {pub.mediaType && pub.mediaType !== 'none' && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-bg-tertiary border border-border text-text-secondary flex items-center gap-1">
                            {mediaIcon(pub.mediaType)}
                            {MEDIA_TYPES.find(m => m.value === pub.mediaType)?.label}
                          </span>
                        )}
                        {pub.filieres.length > 0 && (
                          <span className="text-[10px] text-text-tertiary">{pub.filieres.join(' · ')}</span>
                        )}
                      </div>
                      <h4 className="body-bold text-text-primary truncate">{pub.title}</h4>
                      {pub.content && (
                        <p className="small text-text-tertiary mt-0.5 line-clamp-1">{pub.content.replace(/[*_#`]/g, '')}</p>
                      )}
                      {pub.mediaLabel && (
                        <p className="text-[11px] text-accent mt-0.5 flex items-center gap-1 truncate">
                          {mediaIcon(pub.mediaType)}{pub.mediaLabel}
                        </p>
                      )}
                      <p className="text-[10px] text-text-tertiary mt-1">
                        {pub.author} · {new Date(pub.createdAt).toLocaleDateString('fr-FR')}
                      </p>
                    </div>
                    {pub.coverImage && (
                      <img src={pub.coverImage} alt="" className="w-14 h-14 rounded-xl object-cover shrink-0 border border-border" />
                    )}
                  </div>
                  <div className="flex gap-2 mt-3 pt-3 border-t border-border">
                    <button onClick={() => startEdit(pub)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-bg-secondary text-text-secondary hover:bg-bg-tertiary transition-colors text-sm font-medium"
                    ><Pencil size={14} /> Modifier</button>
                    <button onClick={() => setConfirmDeleteId(pub.id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-danger/5 text-danger hover:bg-danger/10 transition-colors text-sm font-medium"
                    ><Trash2 size={14} /> Supprimer</button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={!!confirmDeleteId}
        onClose={() => setConfirmDeleteId(null)}
        onConfirm={async () => {
          if (!confirmDeleteId) return;
          const id = confirmDeleteId;
          setConfirmDeleteId(null);
          // Supprimer de Supabase en premier (source de vérité)
          const ok = await deletePublication(id);
          if (ok) {
            removePublication(id);
          } else {
            setSaveError('Erreur lors de la suppression. Réessayez.');
          }
        }}
        title="Supprimer la publication ?"
        message="Elle disparaîtra immédiatement du fil d'actualité des élèves."
      />
    </motion.div>
  );
};
