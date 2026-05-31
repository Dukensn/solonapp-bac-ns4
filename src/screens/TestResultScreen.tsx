import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertCircle, Home, RefreshCcw } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { useStore } from '../store/useStore';
import { cn } from '@/src/lib/utils';

export const TestResultScreen = () => {
  const { setCurrentView, lastTestResult } = useStore();
  
  if (!lastTestResult) {
    return (
      <div className="flex flex-col h-full bg-bg-secondary items-center justify-center p-space-5">
        <p className="body text-text-secondary">Aucun résultat disponible.</p>
        <Button onClick={() => setCurrentView('main')} className="mt-4">Retour</Button>
      </div>
    );
  }

  const { score, feedback, pointsForts, aRevoir } = lastTestResult;
  const isValidated = score >= 12;

  return (
    <div className="flex flex-col h-full bg-bg-secondary overflow-y-auto pb-safe">
      <div className="p-space-5 pt-12 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 15 }}
          className="flex items-baseline mb-space-2"
        >
          <span className={cn(
            "data-display",
            isValidated ? "text-success" : "text-danger"
          )}>
            {score}
          </span>
          <span className="h2 text-text-secondary ml-1">/20</span>
        </motion.div>
        
        <p className={cn(
          "h2 mb-space-8",
          isValidated ? "text-success" : "text-danger"
        )}>
          {isValidated ? "Sujet validé !" : "Presque ! Continue tes efforts."}
        </p>

        {/* Solon Feedback */}
        <Card className="w-full relative pt-10 mb-space-6">
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full bg-surface-dark border-4 border-bg-secondary flex items-center justify-center text-white font-bold">
            S
          </div>
          <p className="body-medium text-center italic text-text-primary px-2">
            "{feedback}"
          </p>
        </Card>

        {/* Strengths and Improvements */}
        <div className="w-full space-y-space-4">
          <Card>
            <h3 className="caption-bold text-text-secondary uppercase tracking-wider mb-space-3">Points forts</h3>
            <ul className="space-y-space-2">
              {pointsForts.map((p, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <CheckCircle2 size={18} className="text-success shrink-0 mt-0.5" />
                  <span className="body text-text-primary">{p}</span>
                </li>
              ))}
            </ul>
          </Card>

          <Card>
            <h3 className="caption-bold text-text-secondary uppercase tracking-wider mb-space-3">À revoir</h3>
            <ul className="space-y-space-2">
              {aRevoir.map((p, i) => (
                <li key={i} className="flex items-start space-x-2">
                  <AlertCircle size={18} className="text-warning shrink-0 mt-0.5" />
                  <span className="body text-text-primary">{p}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Action Button */}
      <div className="mt-auto p-space-5 pb-space-8">
        <Button 
          fullWidth 
          onClick={() => setCurrentView('main')}
          className="flex items-center space-x-2"
        >
          {isValidated ? (
            <>
              <Home size={20} />
              <span>Retour à l'accueil</span>
            </>
          ) : (
            <>
              <RefreshCcw size={20} />
              <span>Réessayer plus tard</span>
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
