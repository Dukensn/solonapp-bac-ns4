import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Mic, Square } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useStore } from '../store/useStore';
import { useGemini } from '../hooks/useGemini';
import svtData from '../data/subjects.json';
import { cn } from '@/src/lib/utils';

export const OralTestScreen = () => {
  const { selectedSubjectId, setCurrentView, setLastTestResult } = useStore();
  const { audio: evaluateAudio, loading: aiLoading, error: aiError } = useGemini();
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const mRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const subject = svtData.find(s => s.id === selectedSubjectId);

  useEffect(() => {
    if (isRecording) {
      intervalRef.current = setInterval(() => {
        setTimer(prev => {
          if (prev >= 180) { // 3 min max
            handleStop();
            return 180;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRecording]);

  const handleToggle = async () => {
    if (isRecording) {
      handleStop();
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const recorder = new MediaRecorder(stream);
        mRecorderRef.current = recorder;
        audioChunksRef.current = [];

        recorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        recorder.onstop = async () => {
          // Logic moved to onSubmit to wait for user
        };

        recorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Microphone error:', err);
        alert('Impossible d’accéder au microphone.');
      }
    }
  };

  const handleStop = () => {
    if (mRecorderRef.current && isRecording) {
      mRecorderRef.current.stop();
      mRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const blobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  };

  const handleSubmit = async () => {
    if (audioChunksRef.current.length === 0 || !subject) return;

    setSubmitError(null);
    const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
    const base64 = await blobToBase64(audioBlob);

    const result = await evaluateAudio(base64, 'audio/webm', subject.title);

    if (result) {
      setLastTestResult(result);
      setCurrentView('test_result');
    } else {
      setSubmitError(aiError ?? "Évaluation impossible. Vérifie ta connexion et réessaie.");
    }
  };

  if (!subject) return null;

  return (
    <div className="flex flex-col h-full bg-white relative">
      {/* Header */}
      <div className="h-16 px-space-5 flex items-center shrink-0">
        <button 
          onClick={() => setCurrentView('subject_detail')}
          className="p-2 -ml-2"
        >
          <X size={24} className="text-text-primary" />
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-space-5 -mt-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-space-8"
        >
          <h1 className="h1 text-text-secondary uppercase tracking-widest mb-2">Explique à voix haute</h1>
          <span className="display block">{subject.title}</span>
        </motion.div>

        {/* Recording Circle */}
        <div className="relative flex flex-col items-center">
          <motion.button
            onClick={handleToggle}
            className={cn(
              "w-[96px] h-[96px] rounded-full flex items-center justify-center text-white shadow-xl relative z-10 transition-colors duration-300",
              isRecording ? "bg-accent" : "bg-surface-dark"
            )}
            animate={isRecording ? { scale: [1, 1.05, 1] } : {}}
            transition={isRecording ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
          >
            {isRecording ? <Square size={32} fill="white" /> : <Mic size={32} />}
          </motion.button>
          
          <AnimatePresence>
            {isRecording && (
              <motion.div
                initial={{ scale: 1, opacity: 0.5 }}
                animate={{ scale: 1.5, opacity: 0 }}
                exit={{ scale: 1, opacity: 0 }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
                className="absolute inset-0 bg-accent rounded-full -z-0"
              />
            )}
          </AnimatePresence>

          <span className="data-display mt-8 text-text-primary">
            {formatTime(timer)}
          </span>
          {timer > 0 && timer < 5 && !isRecording && (
            <p className="text-xs text-red-500 font-medium mt-2 text-center">
              Enregistre au moins 5 secondes pour pouvoir soumettre ton explication.
            </p>
          )}
        </div>
      </div>

      {/* Erreur évaluation */}
      {submitError && (
        <div className="mx-space-5 mb-2 p-3 rounded-xl bg-red-50 border border-red-200">
          <p className="text-xs text-red-600 font-medium text-center">⚠️ {submitError}</p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="p-space-5 pb-space-8 flex flex-col space-y-space-3">
        <Button 
          fullWidth 
          disabled={timer < 5 || isRecording || aiLoading}
          onClick={handleSubmit}
          loading={aiLoading}
        >
          {aiLoading ? "Analyse en cours..." : "Soumettre pour évaluation"}
        </Button>
        <Button 
          variant="tertiaire" 
          fullWidth
          disabled={aiLoading}
          onClick={() => setCurrentView('subject_detail')}
        >
          Annuler
        </Button>
      </div>
    </div>
  );
};
