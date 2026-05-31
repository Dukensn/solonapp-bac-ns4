import React, { useState } from 'react';
import { useStore, Filiere } from '../store/useStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { SolonLogo } from '../components/SolonLogo';
import { motion } from 'motion/react';
import { GraduationCap, BookOpen, Calculator, PieChart } from 'lucide-react';

const FILIERES: { id: Filiere; label: string; icon: React.ReactNode }[] = [
  { id: 'SVT', label: 'SVT (Sciences de la Vie et de la Terre)', icon: <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-success"><BookOpen size={24} /></div> },
  { id: 'LLA', label: 'LLA (Lettres, Langues et Arts)', icon: <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-accent"><GraduationCap size={24} /></div> },
  { id: 'SMP', label: 'SMP (Sciences Mathématiques et Physiques)', icon: <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center text-purple-700"><Calculator size={24} /></div> },
  { id: 'SES', label: 'SES (Sciences Économiques et Sociales)', icon: <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-700"><PieChart size={24} /></div> },
];

export const OnboardingScreen: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [selectedFiliere, setSelectedFiliere] = useState<Filiere | null>(null);
  const setFiliere = useStore((state) => state.setFiliere);

  const handleContinue = () => {
    if (selectedFiliere) {
      setFiliere(selectedFiliere);
      onComplete();
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-bg-secondary p-space-5 pb-space-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-space-8 mb-space-7 flex flex-col items-center text-center"
      >
        <SolonLogo size={80} className="mb-space-4" />
        <h1 className="display mb-space-2 text-text-primary">Bienvenue sur SolonApp</h1>
        <p className="body text-text-secondary">Choisissez votre filière du Bac</p>
      </motion.div>

      <div className="flex-1 space-y-space-4">
        {FILIERES.map((f, index) => (
          <motion.div
            key={f.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card
              onClick={() => setSelectedFiliere(f.id)}
              className={selectedFiliere === f.id ? "ring-2 ring-accent border-transparent" : "border border-border"}
            >
              <div className="flex items-center space-x-space-4">
                {f.icon}
                <span className="h2 flex-1">{f.label}</span>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mt-space-6">
        <Button
          fullWidth
          disabled={!selectedFiliere}
          onClick={handleContinue}
        >
          Continuer
        </Button>
      </div>
    </div>
  );
};
