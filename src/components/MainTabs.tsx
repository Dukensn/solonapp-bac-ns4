import React, { useEffect } from 'react';
import { cn } from '@/src/lib/utils';
import { LayoutGrid, MessageSquare, Podcast, TrendingUp, CalendarDays } from 'lucide-react';
import { TabId, useStore } from '../store/useStore';
import { motion } from 'motion/react';

interface MainTabsProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

export const MainTabs = ({ activeTab, onTabChange }: MainTabsProps) => {
  const { lastAdminActivityTimestamp, lastViewedAdminTimestamp, markAdminViewed } = useStore();
  
  const hasNewContent = lastAdminActivityTimestamp > lastViewedAdminTimestamp;

  useEffect(() => {
    if ((activeTab === 'forecast') && hasNewContent) {
      markAdminViewed();
    }
  }, [activeTab, hasNewContent, markAdminViewed]);

  const tabs = [
    { id: 'home', label: 'Accueil', icon: LayoutGrid },
    { id: 'agenda', label: 'Agenda', icon: CalendarDays },
    { id: 'podcast', label: 'Podcast', icon: Podcast },
    { id: 'chat', label: 'Chat', icon: MessageSquare },
    { id: 'forecast', label: 'Pronostics', icon: TrendingUp, hasBadge: hasNewContent },
  ];

  return (
    <div className="h-[64px] bg-white/95 backdrop-blur-md border-t border-border flex items-center justify-around px-2 pb-safe relative">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id as TabId)}
            className="flex flex-col items-center justify-center flex-1 h-full relative"
          >
            <div className="relative flex flex-col items-center justify-center space-y-0.5">
              <div className="relative">
                <Icon 
                  size={22} 
                  className={cn('transition-all duration-300', isActive ? 'text-accent scale-105' : 'text-text-tertiary hover:text-text-secondary')} 
                  strokeWidth={isActive ? 2.25 : 1.75}
                />
                {tab.hasBadge && (
                  <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-danger rounded-full border border-white" />
                )}
              </div>
              <span className={cn(
                'text-[10px] font-semibold tracking-wide transition-colors duration-300',
                isActive ? 'text-accent font-bold' : 'text-text-tertiary'
              )}>
                {tab.label}
              </span>
            </div>
            {isActive && (
              <motion.div 
                layoutId="activeTabDot"
                className="absolute bottom-1 w-5 h-[3px] bg-accent rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
};
