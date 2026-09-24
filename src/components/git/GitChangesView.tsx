import React, { useState } from 'react';
import { useWorkspaceStore, ChangedFile } from '../../store/workspaceStore';
import { 
  GitCommit as GitCommitIcon, 
  Plus, 
  Minus, 
  Sparkles, 
  FileCode, 
  Layers, 
  Check, 
  Eye, 
  RotateCcw, 
  AlertCircle,
  FileCheck2,
  FileQuestion
} from 'lucide-react';
import { GitDiffModal } from './GitDiffModal';

export function GitChangesView() {
  const { 
    getChangedFiles, 
    stagedFiles, 
    stageFile, 
    unstageFile, 
    stageAll, 
    unstageAll, 
    createCommit, 
    generateAiCommitMsg, 
    repoStatus,
    isLoading 
  } = useWorkspaceStore();

  const [message, setMessage] = useState('');
  const [description, setDescription] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [inspectDiffFile, setInspectDiffFile] = useState<string | null>(null);
  const [commitSuccess, setCommitSuccess] = useState(false);

  const changedFiles = getChangedFiles();
  const unstagedFiles = changedFiles.filter(f => !stagedFiles.includes(f.path));
  const staged = changedFiles.filter(f => stagedFiles.includes(f.path));

  const effectiveToCommit = staged.length > 0 ? staged : changedFiles;

  const handleGenerateAiMessage = async () => {
    try {
      setIsGeneratingAi(true);
      const aiMsg = await generateAiCommitMsg();
      if (aiMsg) {
        setMessage(aiMsg);
      }
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleCommitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    const ok = await createCommit(message, description);
    if (ok) {
      setMessage('');
      setDescription('');
      setCommitSuccess(true);
      setTimeout(() => setCommitSuccess(false), 3000);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] overflow-hidden">
      {inspectDiffFile && (
        <GitDiffModal 
          filePath={inspectDiffFile} 
          onClose={() => setInspectDiffFile(null)} 
        />
      )}

      {/* Changes Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5 custom-scrollbar">
        {commitSuccess && (
          <div className="p-3 bg-emerald-950/70 border border-emerald-500/50 rounded-lg text-xs font-mono text-emerald-300 flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Changes committed successfully to {repoStatus?.currentBranch || 'main'} branch!</span>
          </div>
        )}

        {/* Staged Changes Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">
                Staged Changes
              </span>
              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-bold">
                {staged.length}
              </span>
            </div>

            {staged.length > 0 && (
              <button
                onClick={unstageAll}
                className="text-[10px] font-mono text-stone-400 hover:text-stone-200 flex items-center gap-1 transition-colors"
                title="Unstage all files"
              >
                <Minus className="w-3 h-3" />
                <span>Unstage All</span>
              </button>
            )}
          </div>

          <div className="bg-[#141414] border border-stone-800 rounded-xl overflow-hidden divide-y divide-stone-800/60">
            {staged.length === 0 ? (
              <div className="p-3 text-[11px] font-mono text-stone-500 text-center">
                No changes staged. Click (+) on changes below or commit all directly.
              </div>
            ) : (
              staged.map((f) => (
                <FileChangeRow 
                  key={f.path} 
                  file={f} 
                  isStaged={true} 
                  onToggleStage={() => unstageFile(f.path)}
                  onInspectDiff={() => setInspectDiffFile(f.path)}
                />
              ))
            )}
          </div>
        </div>

        {/* Changes / Working Tree Section */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-stone-200 uppercase tracking-wider">
                Working Tree Changes
              </span>
              <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                unstagedFiles.length > 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-stone-800 text-stone-500'
              }`}>
                {unstagedFiles.length}
              </span>
            </div>

            {unstagedFiles.length > 0 && (
              <button
                onClick={stageAll}
                className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
                title="Stage all files"
              >
                <Plus className="w-3 h-3" />
                <span>Stage All</span>
              </button>
            )}
          </div>

          <div className="bg-[#141414] border border-stone-800 rounded-xl overflow-hidden divide-y divide-stone-800/60">
            {unstagedFiles.length === 0 ? (
              <div className="p-4 text-[11px] font-mono text-stone-400 text-center flex items-center justify-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Working tree is clean. All canvas nodes and files are in sync.</span>
              </div>
            ) : (
              unstagedFiles.map((f) => (
                <FileChangeRow 
                  key={f.path} 
                  file={f} 
                  isStaged={false} 
                  onToggleStage={() => stageFile(f.path)}
                  onInspectDiff={() => setInspectDiffFile(f.path)}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Commit Creation Box (Fixed at Bottom) */}
      <div className="p-4 border-t border-stone-800 bg-[#141414] shrink-0">
        <form onSubmit={handleCommitSubmit} className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider">
              Commit Message ({effectiveToCommit.length} file{effectiveToCommit.length === 1 ? '' : 's'} included)
            </label>

            <button
              type="button"
              onClick={handleGenerateAiMessage}
              disabled={isGeneratingAi || changedFiles.length === 0}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-purple-950/40 hover:bg-purple-900/50 text-purple-300 border border-purple-800/50 text-[10px] font-mono font-bold transition-colors disabled:opacity-40 cursor-pointer"
              title="Generate commit message using Gemini AI"
            >
              <Sparkles className={`w-3 h-3 text-purple-400 ${isGeneratingAi ? 'animate-spin' : ''}`} />
              <span>{isGeneratingAi ? 'Analyzing Diff...' : 'AI Commit Message'}</span>
            </button>
          </div>

          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. feat(canvas): update prompt constructor & router topology"
            className="w-full bg-[#1e1e1e] border border-stone-700/80 rounded-lg px-3 py-2 text-xs text-stone-200 placeholder-stone-500 font-mono focus:outline-none focus:border-blue-500 transition-colors"
            required
          />

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional detailed description or breaking changes notes..."
            rows={2}
            className="w-full bg-[#1e1e1e] border border-stone-700/80 rounded-lg p-2 text-[11px] text-stone-200 placeholder-stone-500 font-mono focus:outline-none focus:border-blue-500 transition-colors resize-none"
          />

          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] font-mono text-stone-500">
              Target branch: <span className="text-stone-300 font-bold">{repoStatus?.currentBranch || 'main'}</span>
            </span>

            <button
              type="submit"
              disabled={isLoading || changedFiles.length === 0 || !message.trim()}
              className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold transition-all shadow-md shadow-blue-900/30 flex items-center gap-2 disabled:opacity-40 disabled:hover:bg-blue-600 cursor-pointer"
            >
              <GitCommitIcon className="w-3.5 h-3.5" />
              <span>{isLoading ? 'Committing...' : `Commit to ${repoStatus?.currentBranch || 'main'}`}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function FileChangeRow({
  file,
  isStaged,
  onToggleStage,
  onInspectDiff
}: {
  file: ChangedFile;
  isStaged: boolean;
  onToggleStage: () => void;
  onInspectDiff: () => void;
}) {
  const isCanvas = file.path === 'pipeline-canvas.json';

  return (
    <div className="p-2.5 flex items-center justify-between hover:bg-[#1c1c1c] transition-colors group">
      <div className="flex items-center gap-2.5 min-w-0 flex-1">
        {isCanvas ? (
          <div className="p-1 rounded bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20 shrink-0">
            <Layers className="w-3.5 h-3.5" />
          </div>
        ) : (
          <div className="p-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 shrink-0">
            <FileCode className="w-3.5 h-3.5" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-stone-200 font-medium truncate">
              {file.path}
            </span>
            {isCanvas && (
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30 uppercase shrink-0">
                Canvas Flow
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px] font-mono text-stone-500 mt-0.5">
            <span className={`uppercase font-bold ${
              file.type === 'added' ? 'text-emerald-400' : file.type === 'modified' ? 'text-amber-400' : 'text-red-400'
            }`}>
              {file.type}
            </span>
            <span className="text-stone-600">•</span>
            <span className="text-emerald-400/90">+{file.additions}</span>
            <span className="text-red-400/90">-{file.deletions}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={onInspectDiff}
          className="p-1.5 rounded text-stone-400 hover:text-stone-100 hover:bg-[#282828] transition-colors"
          title="Inspect Diff"
        >
          <Eye className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onToggleStage}
          className={`p-1.5 rounded transition-colors ${
            isStaged
              ? 'text-stone-400 hover:text-red-400 hover:bg-red-950/30'
              : 'text-stone-400 hover:text-emerald-400 hover:bg-emerald-950/30'
          }`}
          title={isStaged ? 'Unstage file' : 'Stage file'}
        >
          {isStaged ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}
