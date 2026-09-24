import React, { useState } from 'react';
import { useWorkspaceStore, GitCommit } from '../../store/workspaceStore';
import { 
  GitCommit as GitCommitIcon, 
  RotateCcw, 
  Check, 
  Copy, 
  Search, 
  Layers, 
  FileCode, 
  Calendar, 
  User, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp,
  ArrowDownLeft,
  AlertTriangle
} from 'lucide-react';

export function GitCommitHistory() {
  const { commits, revertCommit, repoStatus, isLoading } = useWorkspaceStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [expandedCommit, setExpandedCommit] = useState<string | null>(null);
  const [revertingHash, setRevertingHash] = useState<string | null>(null);
  const [confirmRevertModal, setConfirmRevertModal] = useState<{ commit: GitCommit; mode: 'revert' | 'checkout' } | null>(null);

  const filteredCommits = commits.filter(c => 
    c.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.shortHash.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.authorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (c.description && c.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleCopyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleExecuteRevert = async () => {
    if (!confirmRevertModal) return;
    setRevertingHash(confirmRevertModal.commit.hash);
    await revertCommit(confirmRevertModal.commit.hash, confirmRevertModal.mode);
    setRevertingHash(null);
    setConfirmRevertModal(null);
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] overflow-hidden">
      {/* Search Header */}
      <div className="p-3 border-b border-stone-800 bg-[#141414] flex items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search commits by message, hash, or author..."
            className="w-full bg-[#1e1e1e] border border-stone-700/80 rounded-lg pl-8 pr-3 py-1.5 text-xs text-stone-200 placeholder-stone-500 font-mono focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>
        <div className="text-[11px] font-mono text-stone-400 bg-[#222] px-2.5 py-1 rounded border border-stone-800 shrink-0">
          <span className="text-blue-400 font-bold">{filteredCommits.length}</span> commits on <span className="text-stone-300 font-bold">{repoStatus?.currentBranch || 'main'}</span>
        </div>
      </div>

      {/* Commits List / Visual Timeline */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar space-y-3">
        {filteredCommits.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center text-center text-stone-500 font-mono text-xs">
            <GitCommitIcon className="w-8 h-8 text-stone-600 mb-2" />
            <p>No commits found matching search query.</p>
          </div>
        ) : (
          filteredCommits.map((commit, index) => {
            const isHead = repoStatus?.headCommitHash === commit.hash;
            const isExpanded = expandedCommit === commit.hash;

            return (
              <div 
                key={commit.hash} 
                className={`rounded-xl border transition-all ${
                  isHead 
                    ? 'border-blue-500/50 bg-blue-950/10 shadow-lg shadow-blue-950/20' 
                    : 'border-stone-800 bg-[#1e1e1e]/90 hover:border-stone-700'
                }`}
              >
                {/* Main Card Header */}
                <div className="p-3.5 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className={`p-1.5 rounded-lg shrink-0 ${isHead ? 'bg-blue-500 text-white' : 'bg-stone-800 text-stone-400'}`}>
                        <GitCommitIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-mono text-xs font-bold text-stone-200 truncate">
                            {commit.message}
                          </span>
                          {isHead && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/40 uppercase">
                              HEAD
                            </span>
                          )}
                          <span className="text-[10px] font-mono px-1.5 py-0.2 bg-[#252526] text-stone-400 rounded border border-stone-700">
                            {commit.branch}
                          </span>
                        </div>
                        {commit.description && (
                          <p className="text-[11px] text-stone-400 font-mono mt-1 line-clamp-2">
                            {commit.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Commit Hash & Copy */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleCopyHash(commit.hash)}
                        className="flex items-center gap-1 px-2 py-1 rounded bg-[#252526] hover:bg-[#333] text-[10px] font-mono text-stone-300 border border-stone-700 transition-colors"
                        title="Copy full commit SHA-1"
                      >
                        {copiedHash === commit.hash ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3 text-stone-400" />
                        )}
                        <span>{commit.shortHash}</span>
                      </button>
                    </div>
                  </div>

                  {/* Meta Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-800/80 text-[11px] font-mono text-stone-400 flex-wrap gap-2">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1 text-stone-300">
                        <User className="w-3 h-3 text-stone-500" />
                        <span>{commit.authorName}</span>
                      </div>
                      <div className="flex items-center gap-1 text-stone-400">
                        <Calendar className="w-3 h-3 text-stone-500" />
                        <span>{formatDate(commit.timestamp)}</span>
                      </div>
                      {commit.stats && (
                        <div className="flex items-center gap-2">
                          <span className="text-emerald-400">+{commit.stats.additions || 0}</span>
                          <span className="text-red-400">-{commit.stats.deletions || 0}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setExpandedCommit(isExpanded ? null : commit.hash)}
                        className="px-2 py-1 rounded text-[10px] font-mono font-medium text-stone-400 hover:text-stone-200 hover:bg-[#2a2a2a] transition-colors flex items-center gap-1"
                      >
                        <span>{isExpanded ? 'Hide Snapshot' : 'Inspect'}</span>
                        {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                      </button>

                      <button
                        onClick={() => setConfirmRevertModal({ commit, mode: 'revert' })}
                        disabled={isLoading || revertingHash === commit.hash}
                        className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-mono font-bold transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                        title="Revert to this snapshot (creates a new revert commit)"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Revert to this</span>
                      </button>

                      <button
                        onClick={() => setConfirmRevertModal({ commit, mode: 'checkout' })}
                        disabled={isLoading || revertingHash === commit.hash}
                        className="px-2 py-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-[10px] font-mono transition-colors flex items-center gap-1"
                        title="Checkout this commit snapshot directly"
                      >
                        <ArrowDownLeft className="w-3 h-3 text-blue-400" />
                        <span className="hidden sm:inline">Checkout</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Commit Details */}
                {isExpanded && (
                  <div className="p-3.5 bg-[#141414] border-t border-stone-800/80 rounded-b-xl space-y-3 font-mono text-xs animate-in fade-in">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {/* Canvas Snapshot Info */}
                      <div className="bg-[#1a1a1a] p-3 rounded-lg border border-stone-800">
                        <div className="flex items-center gap-2 text-fuchsia-400 font-bold mb-2">
                          <Layers className="w-4 h-4" />
                          <span>AI Canvas Snapshot</span>
                        </div>
                        <p className="text-[11px] text-stone-400 mb-2">
                          Canvas topology at this commit:
                        </p>
                        <div className="flex items-center gap-3 text-stone-300 text-xs">
                          <div className="bg-[#222] px-2 py-1 rounded border border-stone-700">
                            <span className="text-fuchsia-400 font-bold">{commit.stats?.nodesCount || 4}</span> Nodes
                          </div>
                          <div className="bg-[#222] px-2 py-1 rounded border border-stone-700">
                            <span className="text-blue-400 font-bold">{commit.stats?.edgesCount || 3}</span> Edges
                          </div>
                        </div>
                      </div>

                      {/* Changed Files Info */}
                      <div className="bg-[#1a1a1a] p-3 rounded-lg border border-stone-800">
                        <div className="flex items-center gap-2 text-blue-400 font-bold mb-2">
                          <FileCode className="w-4 h-4" />
                          <span>Tracked File Manifest</span>
                        </div>
                        <div className="space-y-1 max-h-28 overflow-y-auto custom-scrollbar">
                          {commit.changedFiles && commit.changedFiles.length > 0 ? (
                            commit.changedFiles.map((f, i) => (
                              <div key={i} className="flex items-center justify-between text-[10px] text-stone-300 bg-[#222] px-2 py-0.5 rounded">
                                <span className="truncate">{f.path}</span>
                                <span className={`uppercase font-bold ${f.type === 'added' ? 'text-emerald-400' : f.type === 'modified' ? 'text-amber-400' : 'text-stone-400'}`}>
                                  {f.type}
                                </span>
                              </div>
                            ))
                          ) : (
                            <span className="text-[10px] text-stone-500">No individual file diff record</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Revert Confirmation Dialog */}
      {confirmRevertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
          <div className="bg-[#1c1c1c] border border-stone-700 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-400">
              <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold font-mono text-white">
                {confirmRevertModal.mode === 'revert' ? 'Revert Workspace State' : 'Checkout Historical Snapshot'}
              </h3>
            </div>

            <p className="text-xs text-stone-300 font-mono leading-relaxed">
              Are you sure you want to restore the workspace to commit{' '}
              <span className="text-blue-400 font-bold">{confirmRevertModal.commit.shortHash}</span> (
              <span className="text-stone-200 font-semibold">{confirmRevertModal.commit.message}</span>)?
            </p>

            <div className="p-3 bg-[#141414] rounded-lg border border-stone-800 text-[11px] font-mono text-stone-400 space-y-1">
              <div>• AI Canvas nodes & connections will be rolled back to that snapshot.</div>
              <div>• Project code files in the editor will be restored to match this commit.</div>
              <div>• A new revert commit will be registered on branch <span className="text-stone-200">{confirmRevertModal.commit.branch}</span>.</div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setConfirmRevertModal(null)}
                className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 text-xs font-mono transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteRevert}
                disabled={isLoading}
                className="px-4 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-amber-900/30 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Confirm & Restore</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
