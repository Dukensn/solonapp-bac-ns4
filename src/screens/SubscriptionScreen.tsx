import { motion } from 'motion/react';
import { ChevronLeft, Check, Star, Zap, ShieldCheck, MessageSquare } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { cn } from '../lib/utils';

export const SubscriptionScreen = () => {
  const { setCurrentView, setSelectedPlan, paymentConfig } = useStore();

  const plans = [
    {
      id: 'basic' as const,
      name: 'Essentiel',
      price: paymentConfig.monthlyPrice,
      period: 'paiement unique (Bac 2026)',
      aiQuota: '10 messages IA inclus',
      features: [
        'Tous les sujets probables (SVT, HG, Philo…)',
        'Podcasts audio illimités',
        'Bibliothèque & annales complètes',
        'Planificateur & alarmes d\'étude',
        'Fiches de révision & pronostics',
        '10 messages IA au total',
      ],
      icon: Zap,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      popular: false,
    },
    {
      id: 'premium' as const,
      name: 'Complet',
      price: paymentConfig.yearlyPrice,
      period: 'paiement unique (Bac 2026)',
      aiQuota: '1 000 messages IA / mois',
      features: [
        'Tout le contenu du plan Essentiel',
        'Chat IA illimité (1 000 msg/mois)',
        'Entraînement oral avec correction IA',
        'Support prioritaire',
        'Accès anticipé aux nouveaux pronostics',
      ],
      icon: Star,
      color: 'text-amber-500',
      bgColor: 'bg-amber-50',
      popular: true,
    },
  ];

  const handleSelectPlan = (planId: 'basic' | 'premium') => {
    setSelectedPlan(planId);
    setCurrentView('payment');
  };

  return (
    <div className="flex flex-col h-full bg-bg-secondary">
      <div className="h-16 px-space-5 bg-white border-b border-border flex items-center shrink-0">
        <button onClick={() => setCurrentView('main')} className="p-2 -ml-2">
          <ChevronLeft size={24} className="text-text-primary" />
        </button>
        <span className="h2 ml-2">Abonnement Premium</span>
      </div>

      <div className="flex-1 overflow-y-auto p-space-5 space-y-8 pb-32">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent/10 rounded-full text-accent font-bold text-xs uppercase tracking-wider mb-2">
            <ShieldCheck size={14} />
            Sécurisé &amp; Garanti
          </div>
          <h1 className="display font-bold">Passez au niveau supérieur</h1>
          <p className="body text-text-secondary max-w-[280px] mx-auto">
            Accédez à toutes les ressources exclusives pour réussir votre Bac avec Solon.
          </p>
        </div>

        {/* Essai gratuit banner */}
        <div className="bg-success/10 border border-success/30 rounded-2xl p-4 text-center">
          <p className="body-medium font-semibold text-success">🎁 3 jours d'essai gratuit</p>
          <p className="caption text-text-secondary mt-1">
            Profite de l'IA et de toutes les fonctionnalités sans payer pendant 3 jours.
          </p>
        </div>

        <div className="space-y-6">
          {plans.map((plan, idx) => (
            <motion.div
              key={plan.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <Card className={cn(
                "relative p-6 transition-all border-2",
                plan.popular ? "border-accent shadow-lg scale-[1.02]" : "border-transparent"
              )}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-white px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest shadow-md">
                    Le plus populaire
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div className={cn("p-3 rounded-2xl", plan.bgColor)}>
                    <plan.icon className={plan.color} size={28} />
                  </div>
                  <div className="text-right">
                    <div className="h2 font-black text-text-primary">{plan.price}</div>
                    <div className="caption text-text-tertiary">{plan.period}</div>
                  </div>
                </div>

                {/* AI quota badge */}
                <div className="flex items-center gap-2 mb-5 px-3 py-2 bg-bg-secondary rounded-xl">
                  <MessageSquare size={15} className="text-accent shrink-0" />
                  <span className="body-medium font-semibold text-accent">{plan.aiQuota}</span>
                </div>

                <div className="mb-8">
                  <h3 className="h3 font-bold mb-4">{plan.name}</h3>
                  <ul className="space-y-3">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex gap-3 items-start">
                        <Check size={18} className="text-success shrink-0 mt-0.5" />
                        <span className="body-medium text-text-secondary">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  fullWidth
                  variant={plan.popular ? "primary" : "secondary"}
                  onClick={() => handleSelectPlan(plan.id)}
                >
                  Choisir ce forfait
                </Button>
              </Card>
            </motion.div>
          ))}
        </div>

        <p className="caption text-center text-text-tertiary px-4">
          Le paiement est effectué manuellement via MonCash ou NatCash. Votre compte sera activé dans les 24h après validation.
        </p>
      </div>
    </div>
  );
};
