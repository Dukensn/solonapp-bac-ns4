import { useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ChevronLeft, Smartphone, Copy, CheckCircle2, AlertCircle,
  Send, Camera, X, Loader2
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';
import { supabase } from '../lib/supabase';
import { addPayment, uploadToStorage } from '../services/supabaseService';

export const PaymentScreen = () => {
  const { setCurrentView, addPendingPayment, user, paymentConfig, selectedPlan } = useStore();

  const [method, setMethod] = useState<'moncash' | 'natcash'>('moncash');
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState(1);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Montant selon le forfait choisi ────────────────────────────────────────
  const amount = selectedPlan === 'premium'
    ? paymentConfig.yearlyPrice
    : paymentConfig.monthlyPrice;

  const planLabel = selectedPlan === 'premium' ? 'Complet · 1 000 msg/mois' : 'Essentiel · 10 messages';

  const paymentInfo = {
    moncash: {
      name: 'MonCash',
      number: paymentConfig.moncash.number,
      agent: paymentConfig.moncash.agent,
      instructions: [
        "Composez *202# ou utilisez l'app MonCash",
        'Choisissez "Transférer de l\'argent"',
        `Entrez le numéro ${paymentConfig.moncash.number}`,
        `Entrez le montant : ${amount}`,
        'Confirmez la transaction et prenez une capture d\'écran',
      ],
      color: 'bg-[#ffcc00] text-black',
      borderColor: 'border-[#ffcc00]',
    },
    natcash: {
      name: 'NatCash',
      number: paymentConfig.natcash.number,
      agent: paymentConfig.natcash.agent,
      instructions: [
        "Composez *202# ou utilisez l'app NatCash",
        'Choisissez "Transférer de l\'argent"',
        `Entrez le numéro ${paymentConfig.natcash.number}`,
        `Entrez le montant : ${amount}`,
        'Confirmez la transaction et prenez une capture d\'écran',
      ],
      color: 'bg-[#00a651] text-white',
      borderColor: 'border-[#00a651]',
    },
  };

  const currentInfo = paymentInfo[method];

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProofFile(file);
    const reader = new FileReader();
    reader.onloadend = () => setProofImage(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!proofImage && !proofFile) return;
    setIsSubmitting(true);
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      const userId   = authUser?.id   || 'unknown';
      const userName = user?.name      || authUser?.user_metadata?.name || 'Élève Solon';

      let finalProofUrl = '';
      if (proofFile) {
        const { url, error } = await uploadToStorage('media', proofFile, 'payments');
        if (!error && url) finalProofUrl = url;
      }

      await addPayment({
        id:             `pay-${Date.now()}`,
        user_id:        userId,
        user_name:      userName,
        phone:          '',               // non collecté côté utilisateur
        transaction_id: `auto-${Date.now()}`,
        method,
        amount,
        proof_image:    finalProofUrl || undefined,
      });

      addPendingPayment({
        userName,
        phone:         '',
        transactionId: '',
        method,
        amount,
        userId,
        proofImage: finalProofUrl || proofImage || undefined,
      });

      setStep(3);
    } catch (err) {
      console.error('[Payment] Erreur:', err);
      alert("Une erreur s'est produite. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-bg-secondary">
      {/* Header */}
      <div className="h-16 px-space-5 bg-white border-b border-border flex items-center shrink-0">
        <button
          onClick={() => {
            if (step > 1 && step < 3) setStep(step - 1);
            else setCurrentView('subscription');
          }}
          className="p-2 -ml-2"
        >
          <ChevronLeft size={24} className="text-text-primary" />
        </button>
        <div className="ml-2">
          <span className="h2">Paiement Manuel</span>
          {selectedPlan && (
            <span className="ml-2 text-[10px] font-bold uppercase tracking-wide text-accent bg-accent/10 px-2 py-0.5 rounded-full">
              {selectedPlan === 'premium' ? `Complet · ${paymentConfig.yearlyPrice}` : `Essentiel · ${paymentConfig.monthlyPrice}`}
            </span>
          )}
        </div>
      </div>

      {/* Indicateur d'étapes */}
      {step < 3 && (
        <div className="flex items-center gap-2 px-6 py-3 bg-white border-b border-border shrink-0">
          {[1, 2].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={cn(
                "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black transition-all",
                step >= s ? "bg-accent text-white" : "bg-bg-tertiary text-text-tertiary"
              )}>
                {s}
              </div>
              {s < 2 && <div className={cn("flex-1 h-0.5 w-8", step > s ? "bg-accent" : "bg-bg-tertiary")} />}
            </div>
          ))}
          <span className="ml-2 text-xs text-text-tertiary font-medium">
            {step === 1 ? 'Choisir le service' : 'Envoyer la preuve'}
          </span>
        </div>
      )}

      <div className="flex-1 overflow-y-auto p-space-5 pb-32">
        <AnimatePresence mode="wait">

          {/* ── Étape 1 : Choisir méthode + instructions ───────────────────── */}
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="h3 font-bold">Choisissez votre service</h3>
                <p className="body text-text-tertiary text-sm">Sélectionnez le service mobile money que vous utilisez.</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => setMethod('moncash')}
                  className={cn(
                    "p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    method === 'moncash' ? "border-[#ffcc00] bg-[#ffcc00]/5 shadow-sm" : "border-border bg-white"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-[#ffcc00] flex items-center justify-center font-black text-black text-xs">MC</div>
                  <span className="caption-bold uppercase text-xs">MonCash</span>
                </button>
                <button
                  onClick={() => setMethod('natcash')}
                  className={cn(
                    "p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-3",
                    method === 'natcash' ? "border-[#00a651] bg-[#00a651]/5 shadow-sm" : "border-border bg-white"
                  )}
                >
                  <div className="w-10 h-10 rounded-full bg-[#00a651] flex items-center justify-center">
                    <Smartphone size={18} className="text-white" />
                  </div>
                  <span className="caption-bold uppercase text-xs">NatCash</span>
                </button>
              </div>

              {/* Numéro + instructions */}
              <Card className={cn("p-6 border-l-4", currentInfo.borderColor)}>
                <div className="flex justify-between items-center mb-5">
                  <div className="space-y-0.5">
                    <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">Envoyer à</p>
                    <p className="text-3xl font-black text-text-primary tracking-wide">{currentInfo.number}</p>
                    <p className="text-xs text-text-secondary">{currentInfo.agent}</p>
                  </div>
                  <button
                    onClick={() => copyToClipboard(currentInfo.number)}
                    className="p-3 bg-bg-secondary rounded-xl hover:bg-bg-tertiary transition-colors relative"
                  >
                    {copied
                      ? <CheckCircle2 size={22} className="text-success" />
                      : <Copy size={22} className="text-text-primary" />}
                    {copied && (
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-black text-white text-[10px] px-2 py-1 rounded whitespace-nowrap">
                        Copié !
                      </span>
                    )}
                  </button>
                </div>

                <div className="space-y-1">
                  <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest mb-3">Instructions</p>
                  <ul className="space-y-2.5">
                    {currentInfo.instructions.map((inst, i) => (
                      <li key={i} className="flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-bg-tertiary text-text-secondary text-[10px] flex items-center justify-center shrink-0 mt-0.5 font-bold">
                          {i + 1}
                        </span>
                        <span className="text-sm text-text-secondary leading-snug">{inst}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>

              <Button fullWidth onClick={() => setStep(2)}>
                J'ai effectué le transfert →
              </Button>
            </motion.div>
          )}

          {/* ── Étape 2 : Photo de preuve uniquement ───────────────────────── */}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-1">
                <h3 className="h3 font-bold">Envoyez votre preuve</h3>
                <p className="text-sm text-text-tertiary">
                  Prenez une capture d'écran de la confirmation de votre transfert et envoyez-la ici.
                  Votre nom (<strong>{user?.name || 'Votre nom'}</strong>) sera automatiquement joint à la demande.
                </p>
              </div>

              {/* Zone upload photo */}
              {proofImage ? (
                <div className="relative w-full rounded-2xl overflow-hidden border-2 border-accent/30 shadow-md">
                  <img src={proofImage} alt="Preuve de paiement" className="w-full object-contain max-h-72" />
                  <button
                    onClick={() => { setProofImage(null); setProofFile(null); }}
                    className="absolute top-3 right-3 p-1.5 bg-black/60 text-white rounded-full hover:bg-black/80 transition-colors"
                  >
                    <X size={16} />
                  </button>
                  <div className="absolute bottom-0 inset-x-0 bg-success/90 text-white text-xs font-bold text-center py-2 flex items-center justify-center gap-1.5">
                    <CheckCircle2 size={14} />
                    Photo reçue — prête à envoyer
                  </div>
                </div>
              ) : (
                <label className="w-full flex flex-col items-center justify-center gap-4 p-10 border-2 border-dashed border-accent/30 rounded-2xl cursor-pointer hover:bg-accent/5 transition-colors bg-white">
                  <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center">
                    <Camera size={28} className="text-accent" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-text-primary text-sm">Ajouter la capture d'écran</p>
                    <p className="text-xs text-text-tertiary mt-1">Appuyez ici pour choisir une image de votre galerie</p>
                  </div>
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              )}

              {/* Résumé de la transaction */}
              <div className="p-4 bg-bg-secondary rounded-2xl border border-border space-y-2">
                <p className="text-[9px] font-black text-text-tertiary uppercase tracking-widest">Résumé de votre demande</p>
                <div className="grid grid-cols-2 gap-y-1.5 text-sm">
                  <span className="text-text-tertiary">Nom</span>
                  <span className="font-bold text-text-primary text-right">{user?.name || '—'}</span>
                  <span className="text-text-tertiary">Service</span>
                  <span className="font-bold text-text-primary text-right capitalize">{method}</span>
                  <span className="text-text-tertiary">Montant</span>
                  <span className="font-bold text-accent text-right">{amount}</span>
                  <span className="text-text-tertiary">Forfait</span>
                  <span className="font-bold text-text-primary text-right">{planLabel}</span>
                </div>
              </div>

              <Button
                fullWidth
                onClick={handleSubmit}
                disabled={!proofImage || isSubmitting}
                className={cn(!proofImage && "opacity-50")}
              >
                {isSubmitting ? (
                  <><Loader2 className="mr-2 animate-spin" size={16} /> Envoi en cours…</>
                ) : (
                  <><Send size={16} className="mr-2" /> Envoyer pour validation</>
                )}
              </Button>

              {!proofImage && (
                <p className="text-center text-xs text-text-tertiary">
                  ⚠️ La photo de preuve est obligatoire pour valider votre paiement.
                </p>
              )}
            </motion.div>
          )}

          {/* ── Étape 3 : Confirmation ─────────────────────────────────────── */}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="py-12 space-y-8 text-center"
            >
              <div className="w-24 h-24 bg-success/10 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 size={48} className="text-success" />
              </div>

              <div className="space-y-3 px-4">
                <h2 className="text-2xl font-black">Demande envoyée !</h2>
                <p className="body text-text-secondary">
                  Merci <strong>{user?.name?.split(' ')[0] || 'Élève'}</strong> !
                  Votre preuve de paiement a été reçue et est en cours de vérification par notre équipe.
                </p>
                <Card className="p-4 bg-bg-secondary border-dashed text-left mt-2">
                  <p className="text-[9px] font-black text-text-tertiary uppercase tracking-wider mb-2">Récapitulatif</p>
                  <div className="space-y-1 text-sm">
                    <p>Méthode : <span className="font-bold capitalize">{currentInfo.name}</span></p>
                    <p>Montant : <span className="font-bold text-accent">{amount}</span></p>
                    <p>Forfait : <span className="font-bold">{planLabel}</span></p>
                  </div>
                </Card>
              </div>

              <div className="p-4 bg-amber-50 rounded-xl flex gap-3 text-left">
                <AlertCircle size={20} className="text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-700 leading-relaxed">
                  L'activation peut prendre jusqu'à 24h. Vous recevrez une notification dès que votre compte sera Premium.
                </p>
              </div>

              <Button fullWidth variant="secondary" onClick={() => setCurrentView('main')}>
                Retour à l'accueil
              </Button>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
};
