import { motion } from 'framer-motion';
import { 
  Building2, 
  Calendar, 
  DollarSign, 
  Target, 
  Users, 
  AlertTriangle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useState } from 'react';
import type { GrantInfo } from '../types';

interface GrantInfoCardProps {
  grantInfo: GrantInfo;
}

export function GrantInfoCard({ grantInfo }: GrantInfoCardProps) {
  const [expanded, setExpanded] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'TBD';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-midnight-800/50 backdrop-blur-sm rounded-2xl border border-midnight-700 overflow-hidden"
    >
      {/* Header */}
      <div className="p-6 border-b border-midnight-700">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-xl font-display font-semibold text-white">
              {grantInfo.grant_title || 'Untitled Grant'}
            </h3>
            <div className="flex items-center gap-2 mt-2 text-midnight-400">
              <Building2 className="w-4 h-4" />
              <span>{grantInfo.organization_name || 'Unknown Organization'}</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-display font-bold text-emerald-400">
              {formatCurrency(grantInfo.grant_amount)}
            </div>
            <div className="text-sm text-midnight-400 mt-1">
              from {grantInfo.grantor_name || 'Unknown Grantor'}
            </div>
          </div>
        </div>
      </div>

      {/* Key Info Grid */}
      <div className="p-6 grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-midnight-700 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs text-midnight-400 uppercase tracking-wide">Start Date</p>
            <p className="text-white font-medium">{formatDate(grantInfo.start_date)}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-midnight-700 flex items-center justify-center">
            <Calendar className="w-5 h-5 text-coral-400" />
          </div>
          <div>
            <p className="text-xs text-midnight-400 uppercase tracking-wide">End Date</p>
            <p className="text-white font-medium">{formatDate(grantInfo.end_date)}</p>
          </div>
        </div>
      </div>

      {/* Project Description */}
      {grantInfo.project_description && (
        <div className="px-6 pb-4">
          <h4 className="text-sm font-semibold text-midnight-300 mb-2">Project Description</h4>
          <p className="text-midnight-400 text-sm leading-relaxed">
            {grantInfo.project_description}
          </p>
        </div>
      )}

      {/* Expandable Section */}
      <div className="border-t border-midnight-700">
        <button
          onClick={() => setExpanded(!expanded)}
          className="w-full px-6 py-3 flex items-center justify-between text-midnight-400 hover:text-white transition-colors"
        >
          <span className="text-sm font-medium">
            {expanded ? 'Show Less' : 'Show Details'}
          </span>
          {expanded ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        <motion.div
          initial={false}
          animate={{ height: expanded ? 'auto' : 0 }}
          className="overflow-hidden"
        >
          <div className="px-6 pb-6 space-y-6">
            {/* Deliverables */}
            {grantInfo.deliverables.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Target className="w-4 h-4 text-emerald-400" />
                  <h4 className="text-sm font-semibold text-midnight-300">Deliverables</h4>
                </div>
                <ul className="space-y-2">
                  {grantInfo.deliverables.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-midnight-400"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Reporting Requirements */}
            {grantInfo.reporting_requirements.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <Users className="w-4 h-4 text-blue-400" />
                  <h4 className="text-sm font-semibold text-midnight-300">
                    Reporting Requirements
                  </h4>
                </div>
                <ul className="space-y-2">
                  {grantInfo.reporting_requirements.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-midnight-400"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Restrictions */}
            {grantInfo.restrictions.length > 0 && (
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <AlertTriangle className="w-4 h-4 text-coral-400" />
                  <h4 className="text-sm font-semibold text-midnight-300">Restrictions</h4>
                </div>
                <ul className="space-y-2">
                  {grantInfo.restrictions.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2 text-sm text-midnight-400"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-coral-500 mt-1.5 flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
