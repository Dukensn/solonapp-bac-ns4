import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Mic, X, SquareCheckBig } from 'lucide-react';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { useStore } from '../store/useStore';

interface MasteryConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectTitle: string;
  onConfirm: () => void;
}

export const MasteryConfirmModal: React.FC<MasteryConfirmModalProps> = ({ 
  isOpen, 
  onClose, 
  subjectTitle,
  onConfirm
}) => {
  const { setCurrentView } = useStore();

  const handleStartTest = () => {
    onConfirm();
    onClose();
    setCurrentView('oral_test');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-space-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="w-full max-w-sm"
          >
            <Card className="p-0 overflow-hidden shadow-2xl bg-white/90 backdrop-blur-xl border border-white/20">
              <div className="bg-accent p-space-6 flex flex-col items-center text-center text-white">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-space-4">
                  <Trophy size={32} />
                </div>
                <h2 className="display text-[22px] mb-1">Félicitations !</h2>
                <p className="caption text-white/80">Tu as presque maîtrisé ce sujet</p>
              </div>
              
              <div className="p-space-6 space-y-space-6 bg-white">
                <div className="text-center">
                  <p className="body text-text-secondary">
                    Tu souhaites valider la maîtrise de <span className="body-bold text-text-primary">"{subjectTitle}"</span>.
                  </p>
                  <p className="body-medium text-accent mt-space-4">
                    Es-tu prêt à passer le test audio pour confirmer tes connaissances ?
                  </p>
                </div>

                <div className="space-y-space-3">
                  <Button 
                    fullWidth 
                    className="flex items-center justify-center space-x-2"
                    onClick={handleStartTest}
                  >
                    <Mic size={20} />
                    <span>Passer le test audio</span>
                  </Button>
                  <Button 
                    variant="secondary" 
                    fullWidth 
                    className="flex items-center justify-center space-x-2"
                    onClick={() => {
                      onConfirm();
                      onClose();
                    }}
                  >
                    <SquareCheckBig size={20} />
                    <span>Valider sans test (pour l'instant)</span>
                  </Button>
                  <button 
                    onClick={onClose}
                    className="w-full text-center h-12 flex items-center justify-center rounded-button text-sm font-medium text-text-tertiary hover:text-text-secondary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
