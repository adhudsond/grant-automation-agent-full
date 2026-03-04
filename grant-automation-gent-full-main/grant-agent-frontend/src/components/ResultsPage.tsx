import { motion } from 'framer-motion';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import type { ProcessResponse } from '../types';
import { GrantInfoCard } from './GrantInfoCard';
import { DownloadCard, DownloadSection } from './DownloadCard';

interface ResultsPageProps {
  result: ProcessResponse;
  onReset: () => void;
}

export function ResultsPage({ result, onReset }: ResultsPageProps) {
  const { grant_info, workplan, budget, report } = result;

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <button
          onClick={onReset}
          className="
            flex items-center gap-2 px-4 py-2 rounded-lg
            text-midnight-400 hover:text-white hover:bg-midnight-800
            transition-colors
          "
        >
          <ArrowLeft className="w-4 h-4" />
          Process Another
        </button>
        <button
          onClick={onReset}
          className="
            flex items-center gap-2 px-4 py-2 rounded-lg
            bg-midnight-800 text-midnight-300 hover:text-white
            transition-colors
          "
        >
          <RefreshCw className="w-4 h-4" />
          Start Over
        </button>
      </motion.div>

      {/* Grant Info */}
      <GrantInfoCard grantInfo={grant_info} />

      {/* Downloads */}
      <div className="space-y-8">
        {/* Workplan Section */}
        {workplan && (
          <DownloadSection title="📋 Workplan & Calendar">
            <DownloadCard
              title="Workplan PDF"
              description={`${workplan.workplan_items.length} tasks and milestones`}
              fileId={workplan.pdf_file_id}
              filename={`workplan_${grant_info.grant_title || 'grant'}.pdf`}
              icon="pdf"
              delay={0.1}
            />
            <DownloadCard
              title="Calendar Events"
              description="Import milestones to your calendar"
              fileId={workplan.ics_file_id}
              filename={`workplan_${grant_info.grant_title || 'grant'}.ics`}
              icon="calendar"
              delay={0.15}
            />
          </DownloadSection>
        )}

        {/* Budget Section */}
        {budget && (
          <DownloadSection title="💰 Budget & Disbursement">
            <DownloadCard
              title="Budget Spreadsheet"
              description={`${budget.line_items.length} line items • $${budget.total_amount.toLocaleString()}`}
              fileId={budget.excel_file_id}
              filename={`budget_${grant_info.grant_title || 'grant'}.xlsx`}
              icon="excel"
              delay={0.2}
            />
          </DownloadSection>
        )}

        {/* Report Section */}
        {report && (
          <DownloadSection title="📄 Progress Report Template">
            <DownloadCard
              title="Report Template"
              description={`${report.sections.length} sections ready to fill`}
              fileId={report.docx_file_id}
              filename={`report_${grant_info.grant_title || 'grant'}.docx`}
              icon="word"
              delay={0.25}
            />
          </DownloadSection>
        )}
      </div>

      {/* Workplan Details Preview */}
      {workplan && workplan.workplan_items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-midnight-800/50 backdrop-blur-sm rounded-2xl border border-midnight-700 overflow-hidden"
        >
          <div className="p-6 border-b border-midnight-700">
            <h3 className="text-lg font-display font-semibold text-white">
              Workplan Preview
            </h3>
            <p className="text-sm text-midnight-400 mt-1">
              {workplan.workplan_items.length} tasks generated
            </p>
          </div>
          <div className="divide-y divide-midnight-700">
            {workplan.workplan_items.slice(0, 5).map((item, index) => (
              <div key={index} className="p-4 hover:bg-midnight-700/30 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-bold flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-medium">{item.task_name}</h4>
                    {item.description && (
                      <p className="text-sm text-midnight-400 mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-midnight-500">
                      {item.start_date && (
                        <span>Start: {new Date(item.start_date).toLocaleDateString()}</span>
                      )}
                      {item.responsible_party && (
                        <span>• {item.responsible_party}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {workplan.workplan_items.length > 5 && (
              <div className="p-4 text-center text-sm text-midnight-400">
                +{workplan.workplan_items.length - 5} more tasks in the full document
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Budget Preview */}
      {budget && budget.line_items.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
          className="bg-midnight-800/50 backdrop-blur-sm rounded-2xl border border-midnight-700 overflow-hidden"
        >
          <div className="p-6 border-b border-midnight-700">
            <h3 className="text-lg font-display font-semibold text-white">
              Budget Preview
            </h3>
            <p className="text-sm text-midnight-400 mt-1">
              Total: ${budget.total_amount.toLocaleString()}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-midnight-700 text-left text-xs text-midnight-400 uppercase tracking-wide">
                  <th className="p-4">Category</th>
                  <th className="p-4">Description</th>
                  <th className="p-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-midnight-700/50">
                {budget.line_items.slice(0, 5).map((item, index) => (
                  <tr key={index} className="hover:bg-midnight-700/30 transition-colors">
                    <td className="p-4 text-white font-medium">{item.category}</td>
                    <td className="p-4 text-midnight-400 text-sm">{item.description}</td>
                    <td className="p-4 text-right text-emerald-400 font-mono">
                      ${item.amount.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-midnight-600 bg-midnight-700/30">
                  <td colSpan={2} className="p-4 text-white font-semibold">Total</td>
                  <td className="p-4 text-right text-emerald-400 font-mono font-bold">
                    ${budget.total_amount.toLocaleString()}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
