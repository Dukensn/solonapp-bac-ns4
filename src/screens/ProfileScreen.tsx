import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { User, GraduationCap, Settings, CreditCard, LogOut, ChevronRight, Check, ChevronLeft, Database } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useStore } from '../store/useStore';
import { cn } from '@/src/lib/utils';

export const ProfileScreen = () => {
  const { user, filiere, examDate, isPremium, subscriptionPlan, logout, setCurrentView, isAdmin } = useStore();

  const formattedExamDate = examDate ? new Intl.DateTimeFormat('fr-FR', { 
    day: 'numeric', 
    month: 'short', 
    year: 'numeric' 
  }).format(new Date(examDate)) : 'Non définie';

  return (
    <div className="flex flex-col h-full bg-bg-secondary">
      {/* Header */}
      <div className="p-space-5 pt-space-8 bg-white shrink-0">
        <h1 className="display">Profil</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-space-5 py-space-6 space-y-space-6 pb-24">
        {/* User Card */}
        <Card className="flex items-center space-x-space-4">
          <div className="w-16 h-16 rounded-full bg-accent flex items-center justify-center text-white text-2xl font-bold">
            {user?.name?.[0] || 'E'}
          </div>
          <div>
            <h1 className="h1 text-text-primary">{user?.name || 'Élève Solon'}</h1>
            <p className="caption text-text-secondary">{user?.email || 'eleve@solon.ht'}</p>
          </div>
          {isPremium && (
            <Badge variant="done" className="ml-auto bg-amber-100 text-amber-700 border-amber-200">
              PREMIUM
            </Badge>
          )}
        </Card>

        {/* Sections */}
        <section className="space-y-space-3">
          <h3 className="caption-bold text-text-secondary uppercase tracking-widest px-1">Mes études</h3>
          <Card className="divide-y divide-border p-0 overflow-hidden">
            <div className="flex items-center justify-between p-space-4">
              <div className="flex items-center space-x-3">
                <GraduationCap size={20} className="text-text-secondary" />
                <span className="body text-text-primary">Filière</span>
              </div>
              <span className="body-medium text-accent">{filiere}</span>
            </div>
            <div className="flex items-center justify-between p-space-4">
              <div className="flex items-center space-x-3">
                <Settings size={20} className="text-text-secondary" />
                <span className="body text-text-primary">Date de l'épreuve</span>
              </div>
              <span className="body-medium text-accent">{formattedExamDate}</span>
            </div>
          </Card>
        </section>

        <section className="space-y-space-3">
          <h3 className="caption-bold text-text-secondary uppercase tracking-widest px-1">Préférences</h3>
          <Card className="divide-y divide-border p-0 overflow-hidden">
            <button 
              onClick={() => setCurrentView('subscription')}
              className="w-full flex items-center justify-between p-space-4 hover:bg-bg-secondary transition-colors"
            >
              <div className="flex items-center space-x-3">
                <CreditCard size={20} className="text-text-secondary" />
                <span className="body text-text-primary">Mon abonnement</span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge variant={isPremium ? "done" : "ongoing"}>
                  {isPremium ? (subscriptionPlan === 'premium' ? 'Complet' : 'Essentiel') : 'Gratuit'}
                </Badge>
                <ChevronRight size={20} className="text-text-tertiary" />
              </div>
            </button>
            {isAdmin && (
              <button
                onClick={() => setCurrentView('admin')}
                className="w-full flex items-center justify-between p-space-4 hover:bg-bg-secondary transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <Database size={20} className="text-text-secondary" />
                  <span className="body text-text-primary">Espace Admin</span>
                </div>
                <ChevronRight size={20} className="text-text-tertiary" />
              </button>
            )}
            <div className="flex items-center justify-between p-space-4">
              <div className="flex items-center space-x-3">
                <Settings size={20} className="text-text-secondary" />
                <span className="body text-text-primary">Notifications</span>
              </div>
              <div className="w-10 h-6 bg-accent rounded-full relative p-1 cursor-pointer">
                <div className="w-4 h-4 bg-white rounded-full absolute right-1" />
              </div>
            </div>
          </Card>
        </section>

        <Button 
          variant="danger" 
          fullWidth 
          onClick={logout}
          className="flex items-center justify-center space-x-2"
        >
          <LogOut size={20} />
          <span>Se déconnecter</span>
        </Button>
      </div>
    </div>
  );
};
