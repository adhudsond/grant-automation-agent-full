import { motion } from 'framer-motion';
import { 
  Upload, 
  FileSearch, 
  Calendar, 
  DollarSign, 
  FileText, 
  CheckCircle,
  Loader2 
} from 'lucide-react';
import type { ProcessingStep } from '../types';

interface ProcessingStatusProps {
  step: ProcessingStep;
  progress: number;
}

const steps = [
  { key: 'uploading', label: 'Uploading File', icon: Upload },
  { key: 'extracting', label: 'Extracting Grant Info', icon: FileSearch },
  { key: 'generating-workplan', label: 'Creating Workplan', icon: Calendar },
  { key: 'generating-budget', label: 'Building Budget', icon: DollarSign },
  { key: 'generating-report', label: 'Writing Report', icon: FileText },
];

export function ProcessingStatus({ step, progress }: ProcessingStatusProps) {
  const currentIndex = steps.findIndex((s) => s.key === step);
  const isComplete = step === 'complete';

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-midnight-800/50 backdrop-blur-sm rounded-2xl p-8 border border-midnight-700"
      >
        {/* Progress bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm text-midnight-400 mb-2">
            <span>Processing</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-midnight-700 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Steps */}
        <div className="space-y-4">
          {steps.map((s, index) => {
            const Icon = s.icon;
            const isActive = s.key === step;
            const isPast = currentIndex > index || isComplete;
            const isFuture = currentIndex < index && !isComplete;

            return (
              <motion.div
                key={s.key}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`
                  flex items-center gap-4 p-4 rounded-xl transition-all duration-300
                  ${isActive ? 'bg-emerald-500/10 border border-emerald-500/30' : ''}
                  ${isPast ? 'opacity-100' : ''}
                  ${isFuture ? 'opacity-40' : ''}
                `}
              >
                <div
                  className={`
                    w-10 h-10 rounded-lg flex items-center justify-center transition-colors
                    ${isPast ? 'bg-emerald-500/20 text-emerald-400' : ''}
                    ${isActive ? 'bg-emerald-500 text-white' : ''}
                    ${isFuture ? 'bg-midnight-700 text-midnight-500' : ''}
                  `}
                >
                  {isPast && !isActive ? (
                    <CheckCircle className="w-5 h-5" />
                  ) : isActive ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                </div>
                <div>
                  <p
                    className={`
                      font-medium transition-colors
                      ${isPast || isActive ? 'text-white' : 'text-midnight-500'}
                    `}
                  >
                    {s.label}
                  </p>
                  {isActive && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-sm text-emerald-400"
                    >
                      In progress...
                    </motion.p>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Complete state */}
        {isComplete && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center gap-3"
          >
            <CheckCircle className="w-6 h-6 text-emerald-400" />
            <p className="text-emerald-400 font-medium">
              All documents generated successfully!
            </p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
