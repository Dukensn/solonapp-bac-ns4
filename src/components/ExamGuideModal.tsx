import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, BookOpen, ShieldCheck, HelpCircle, ChevronRight } from 'lucide-react';
import { Button } from './ui/Button';

interface ExamGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const sections = [
  {
    id: 'preparasyon',
    title: 'Preparasyon ak Metòd',
    icon: <BookOpen size={20} className="text-accent" />,
    items: [
      'Sèvi ak app sa a pou w wè ki sijè ki tonbe pi souvan (Pronostics).',
      'Koute "Podcasts" yo pou w ka konprann leson yo pandan w ap deplase.',
      'Pa sèlman aprann pa kè, chèche konprann lojik dèyè chak kesyon.',
      'Fè rale (fiches de synthèse) pou chak matyè ak fòmil ak definisyon kle yo.',
      'Sèvi ak metòd "80/20": 80% pwen yo soti nan 20% pi gwo chapit yo.'
    ]
  },
  {
    id: 'mantal',
    title: 'Sante Mantal ak Moral',
    icon: <ShieldCheck size={20} className="text-success" />,
    items: [
      'Pratike vizyalizasyon: Imajine tèt ou nan sal la, poze, k ap reponn kesyon yo.',
      'Si w gen yon "blan", respire 3 fwa, pase nan lòt kesyon an, w ap sonje pita.',
      'Evite moun ki toujou ap bay strès oswa k ap predi sijè ki twò difisil.',
      'Dòmi omwen 8 èdtan. Sèvo a bezwen repoze pou l ka klase enfòmasyon yo.'
    ]
  },
  {
    id: 'demarches',
    title: 'Demach ak Papye Ofisyèl',
    icon: <ShieldCheck size={20} className="text-primary" />,
    items: [
      'Tcheke si non w byen ekri nan sistèm BUNEXE la (menm jan ak batistè w).',
      'Fè 2 kopi "Fich egzamen" an (Youn pou ou, youn pou w kite lakay).',
      'Pa janm plastifye fich orijinal la, siveyan yo dwe siyen l.',
      'Prepare yon pyès idantite (CIN oswa kat idantifikasyon fiskal).',
      'Prepare rad ou: Inifòm lekòl obligatwa ak yon rad desan.'
    ]
  },
  {
    id: 'faq',
    title: 'Kesyon ak Repons (FAQ)',
    icon: <HelpCircle size={20} className="text-warning" />,
    items: [
      'Pèdi fich? Ale vit nan DDE ak yon pyès idantite ak atestasyon lekòl ou.',
      'Telefòn nan sal la? Tout aparèy elektwonik entèdi nèt ale.',
      'Reta? Si w gen plis pase 15 minit reta, yo ka pa kite w antre.',
      'Ki plim pou m sèvi? Sèvi ak yon plim ble oswa nwa ki pa "bave".',
      'Liquid Paper? Evite l. Reye sa k pa bon an pwòp, sa pi bon pou escanè a.'
    ]
  },
  {
    id: 'checklist',
    title: 'Checklist pou Lavèy',
    icon: <ChevronRight size={20} className="text-text-tertiary" />,
    items: [
      'Prepare tout materyèl: Plim, kreyon, gonm, rèl ak kalkilatris.',
      'Verifye kote sant egzamen an ye pou w pa pèdi tan nan transport.',
      'Bwè anpil dlo: Dezidratasyon bay fatig ak maltèt.',
      'Manje yon bagay lejè jou maten an (pa pran twòp sik ak grès).'
    ]
  }
];

export const ExamGuideModal: React.FC<ExamGuideModalProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
          />
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 max-w-lg mx-auto bg-white rounded-t-[32px] p-space-6 z-[101] max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="h2 text-text-primary">Gid pou w Reyisi</h2>
                <p className="caption text-text-secondary">Prepare w ak tout lespri w pou Bak la</p>
              </div>
              <button 
                onClick={onClose}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-bg-secondary hover:bg-bg-tertiary transition-colors"
              >
                <X size={20} className="text-text-primary" />
              </button>
            </div>

            <div className="space-y-space-6">
              {sections.map((section) => (
                <div key={section.id}>
                  <div className="flex items-center space-x-2 mb-4">
                    {section.icon}
                    <h3 className="caption-bold text-text-primary">{section.title}</h3>
                  </div>
                  <div className="space-y-3">
                    {section.items.map((item, index) => (
                      <div key={index} className="flex items-start space-x-3 p-3 bg-bg-secondary rounded-xl">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <p className="data-regular text-text-secondary leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <Button onClick={onClose} fullWidth>Mwen konprann</Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
