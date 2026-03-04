import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { FileUpload, ProcessingStatus, ResultsPage, ErrorDisplay } from './components';
import { useGrantProcessor } from './hooks/useGrantProcessor';

function App() {
  const { step, progress, result, error, processFile, reset } = useGrantProcessor();

  const isIdle = step === 'idle';
  const isProcessing = !['idle', 'complete', 'error'].includes(step);
  const isComplete = step === 'complete' && result;
  const hasError = step === 'error';

  return (
    <div className="min-h-screen bg-midnight-950 text-white overflow-hidden">
      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-noise opacity-[0.02]" />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-midnight-800/50 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/25">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="font-display font-bold text-xl text-white">Grant Agent</h1>
                <p className="text-xs text-midnight-400">AI-Powered Grant Management</p>
              </div>
            </div>
            <div className="text-sm text-midnight-500">
              For Nonprofits
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">
          {isIdle && (
            <motion.div
              key="upload"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-12"
            >
              {/* Hero */}
              <div className="text-center max-w-2xl mx-auto">
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl md:text-5xl font-display font-bold mb-4"
                >
                  Transform Your{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-500">
                    Grant Letters
                  </span>{' '}
                  Into Action
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-lg text-midnight-400"
                >
                  Upload your grant acceptance letter and instantly generate workplans, 
                  budgets, and progress report templates.
                </motion.p>
              </div>

              {/* Upload Area */}
              <FileUpload onFileSelect={processFile} isProcessing={false} />

              {/* Features */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid md:grid-cols-3 gap-6 mt-16"
              >
                {[
                  {
                    emoji: '📋',
                    title: 'Smart Workplans',
                    description: 'AI-generated timelines with tasks, milestones, and calendar integration',
                  },
                  {
                    emoji: '💰',
                    title: 'Budget Templates',
                    description: 'Detailed Excel spreadsheets with disbursement tracking',
                  },
                  {
                    emoji: '📄',
                    title: 'Report Templates',
                    description: 'Professional Word documents ready for your progress updates',
                  },
                ].map((feature, i) => (
                  <div
                    key={i}
                    className="
                      p-6 rounded-2xl bg-midnight-800/30 border border-midnight-700/50
                      hover:border-midnight-600 hover:bg-midnight-800/50
                      transition-all duration-300
                    "
                  >
                    <div className="text-3xl mb-3">{feature.emoji}</div>
                    <h3 className="text-lg font-display font-semibold text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-midnight-400">{feature.description}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>
          )}

          {isProcessing && (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12"
            >
              <ProcessingStatus step={step} progress={progress} />
            </motion.div>
          )}

          {isComplete && result && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <ResultsPage result={result} onReset={reset} />
            </motion.div>
          )}

          {hasError && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-12"
            >
              <ErrorDisplay message={error || 'An unexpected error occurred'} onRetry={reset} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-midnight-800/50 mt-auto">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between text-sm text-midnight-500">
            <p>Built for nonprofit organizations</p>
            <p>Powered by AI</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
