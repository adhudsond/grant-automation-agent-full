import { motion } from 'framer-motion';
import { 
  Download, 
  FileText, 
  Calendar, 
  Table, 
  Loader2,
  ExternalLink 
} from 'lucide-react';
import { useFileDownload } from '../hooks/useGrantProcessor';

interface DownloadCardProps {
  title: string;
  description: string;
  fileId: string;
  filename: string;
  icon: 'pdf' | 'excel' | 'word' | 'calendar';
  delay?: number;
}

const iconMap = {
  pdf: FileText,
  excel: Table,
  word: FileText,
  calendar: Calendar,
};

const colorMap = {
  pdf: 'text-red-400 bg-red-500/10',
  excel: 'text-green-400 bg-green-500/10',
  word: 'text-blue-400 bg-blue-500/10',
  calendar: 'text-purple-400 bg-purple-500/10',
};

export function DownloadCard({
  title,
  description,
  fileId,
  filename,
  icon,
  delay = 0,
}: DownloadCardProps) {
  const { downloading, downloadFile } = useFileDownload();
  const Icon = iconMap[icon];
  const colorClass = colorMap[icon];

  const handleDownload = async () => {
    try {
      await downloadFile(fileId, filename);
    } catch (error) {
      console.error('Download failed:', error);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="
        group relative bg-midnight-800/50 backdrop-blur-sm rounded-xl 
        border border-midnight-700 p-5
        hover:border-midnight-600 hover:bg-midnight-800/70
        transition-all duration-300
      "
    >
      <div className="flex items-start gap-4">
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${colorClass}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-white font-medium truncate">{title}</h4>
          <p className="text-sm text-midnight-400 mt-1">{description}</p>
        </div>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          onClick={handleDownload}
          disabled={downloading}
          className="
            flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg
            bg-midnight-700 text-white font-medium text-sm
            hover:bg-midnight-600 disabled:opacity-50 disabled:cursor-not-allowed
            transition-colors
          "
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Download className="w-4 h-4" />
          )}
          {downloading ? 'Downloading...' : 'Download'}
        </button>
      </div>
    </motion.div>
  );
}

interface DownloadSectionProps {
  title: string;
  children: React.ReactNode;
}

export function DownloadSection({ title, children }: DownloadSectionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <h3 className="text-lg font-display font-semibold text-white">{title}</h3>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </motion.div>
  );
}
