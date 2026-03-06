import { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileText, X, CheckCircle, AlertCircle } from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isProcessing: boolean;
  acceptedTypes?: string[];
}

export function FileUpload({
  onFileSelect,
  isProcessing,
  acceptedTypes = ['.pdf', '.docx'],
}: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const validateFile = useCallback(
    (file: File): boolean => {
      const extension = '.' + file.name.split('.').pop()?.toLowerCase();
      if (!acceptedTypes.includes(extension)) {
        setError(`Invalid file type. Please upload ${acceptedTypes.join(' or ')} files.`);
        return false;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return false;
      }
      setError(null);
      return true;
    },
    [acceptedTypes]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file && validateFile(file)) {
        setSelectedFile(file);
      }
    },
    [validateFile]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && validateFile(file)) {
        setSelectedFile(file);
      }
    },
    [validateFile]
  );

  const handleSubmit = useCallback(() => {
    if (selectedFile) {
      onFileSelect(selectedFile);
    }
  }, [selectedFile, onFileSelect]);

  const clearFile = useCallback(() => {
    setSelectedFile(null);
    setError(null);
  }, []);

  return (
    <div className="w-full max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={`
          relative border-2 border-dashed rounded-2xl p-8 transition-all duration-300
          ${isDragging
            ? 'border-emerald-400 bg-emerald-500/10'
            : selectedFile
            ? 'border-emerald-500/50 bg-midnight-800/50'
            : 'border-midnight-600 bg-midnight-800/30 hover:border-midnight-500 hover:bg-midnight-800/50'
          }
        `}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
      >
        <input
          type="file"
          accept={acceptedTypes.join(',')}
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isProcessing}
        />

        <AnimatePresence mode="wait">
          {selectedFile ? (
            <motion.div
              key="selected"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center gap-4"
            >
              <div className="w-16 h-16 rounded-xl bg-emerald-500/20 flex items-center justify-center">
                <FileText className="w-8 h-8 text-emerald-400" />
              </div>
              <div className="text-center">
                <p className="text-lg font-medium text-white truncate max-w-xs">
                  {selectedFile.name}
                </p>
                <p className="text-sm text-midnight-400 mt-1">
                  {(selectedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
              {!isProcessing && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    clearFile();
                  }}
                  className="absolute top-4 right-4 p-2 rounded-lg bg-midnight-700 hover:bg-midnight-600 transition-colors"
                >
                  <X className="w-4 h-4 text-midnight-300" />
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="flex flex-col items-center gap-4"
            >
              <motion.div
                animate={isDragging ? { scale: 1.1 } : { scale: 1 }}
                className="w-16 h-16 rounded-xl bg-midnight-700 flex items-center justify-center"
              >
                <Upload className={`w-8 h-8 ${isDragging ? 'text-emerald-400' : 'text-midnight-400'}`} />
              </motion.div>
              <div className="text-center">
                <p className="text-lg font-medium text-white">
                  Drop your grant acceptance letter here
                </p>
                <p className="text-sm text-midnight-400 mt-1">
                  or click to browse • PDF or DOCX up to 10MB
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute -bottom-12 left-0 right-0 flex items-center justify-center gap-2 text-coral-400 text-sm"
            >
              <AlertCircle className="w-4 h-4" />
              {error}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <AnimatePresence>
        {selectedFile && !isProcessing && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-6 flex justify-center"
          >
            <button
              onClick={handleSubmit}
              className="
                px-8 py-3 rounded-xl font-semibold text-white
                bg-gradient-to-r from-emerald-500 to-emerald-600
                hover:from-emerald-400 hover:to-emerald-500
                shadow-lg shadow-emerald-500/25
                transition-all duration-300 hover:scale-105 hover:shadow-emerald-500/40
                flex items-center gap-2
              "
            >
              <CheckCircle className="w-5 h-5" />
              Process Grant Letter
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
