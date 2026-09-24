import React, { useState, useEffect } from 'react';
import { useWorkspaceStore } from '../../store/workspaceStore';
import { GitChangesView } from './GitChangesView';
import { GitCommitHistory } from './GitCommitHistory';
import { GitRemotesManager } from './GitRemotesManager';
import { 
  GitBranch, 
  GitCommit, 
  History, 
  Globe, 
  UploadCloud, 
  DownloadCloud, 
  Plus, 
  RefreshCw, 
  X, 
  ShieldAlert, 
  FolderGit2, 
  Check, 
  ChevronDown,
  Layers
} from 'lucide-react';

interface GitSourceControlPanelProps {
  onClose?: () => void;
  isModal?: boolean;
}

export function GitSourceControlPanel({ onClose, isModal = true }: GitSourceControlPanelProps) {
  const { 
    repoStatus, 
    fetchGitStatus, 
    fetchCommits, 
    initRepo, 
    activeGitTab, 
    setActiveGitTab, 
    getChangedFiles, 
    switchBranch, 
    createBranch,
    pushRemote, 
    pullRemote,
    isLoading 
  } = useWorkspaceStore();

  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [newBranchName, setNewBranchName] = useState('');
  const [isCreatingBranch, setIsCreatingBranch] = useState(false);
  
  // Init form state
  const [initBranch, setInitBranch] = useState('main');
  const [initAuthorName, setInitAuthorName] = useState('Workspace Engineer');
  const [initAuthorEmail, setInitAuthorEmail] = useState('engineer@canvas.local');

  useEffect(() => {
    fetchGitStatus();
    fetchCommits();
  }, [fetchGitStatus, fetchCommits]);

  const changedCount = getChangedFiles().length;
  const isInitialized = repoStatus?.initialized === true;

  const handleCreateBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBranchName.trim()) return;
    const ok = await createBranch(newBranchName.trim());
    if (ok) {
      setNewBranchName('');
      setIsCreatingBranch(false);
      setShowBranchMenu(false);
    }
  };

  const handleInitRepo = async (e: React.FormEvent) => {
    e.preventDefault();
    await initRepo(initBranch, initAuthorName, initAuthorEmail);
  };

  const content = (
    <div className="flex flex-col h-full bg-[#181818] text-white overflow-hidden">
      {/* Top Bar */}
      <div className="h-12 bg-[#141414] border-b border-stone-800 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FolderGit2 className="w-4 h-4" />
            </div>
            <span className="font-mono text-xs font-bold text-stone-200 tracking-wider">
              SOURCE CONTROL
            </span>
          </div>

          {/* Branch Dropdown */}
          {isInitialized && (
            <div className="relative">
              <button
                onClick={() => setShowBranchMenu(!showBranchMenu)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#202020] hover:bg-[#2a2a2a] text-xs font-mono text-stone-200 border border-stone-700/80 transition-colors"
                title="Switch or create branches"
              >
                <GitBranch className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-bold">{repoStatus?.currentBranch || 'main'}</span>
                <ChevronDown className="w-3 h-3 text-stone-400 ml-0.5" />
              </button>

              {showBranchMenu && (
                <div className="absolute left-0 top-full mt-1 w-64 bg-[#1a1a1a] border border-stone-700 rounded-lg shadow-2xl z-50 p-2 space-y-2 font-mono text-xs animate-in fade-in">
                  <div className="text-[10px] text-stone-400 font-bold uppercase tracking-wider px-2 py-1">
                    Select Branch
                  </div>

                  <div className="max-h-40 overflow-y-auto space-y-1 custom-scrollbar">
                    {repoStatus?.branches?.map((b) => (
                      <button
                        key={b.id}
                        onClick={() => {
                          switchBranch(b.name);
                          setShowBranchMenu(false);
                        }}
                        className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between transition-colors ${
                          b.name === repoStatus.currentBranch
                            ? 'bg-blue-600/20 text-blue-400 font-bold'
                            : 'hover:bg-[#252526] text-stone-300'
                        }`}
                      >
                        <span className="truncate">{b.name}</span>
                        {b.name === repoStatus.currentBranch && <Check className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-stone-800">
                    {isCreatingBranch ? (
                      <form onSubmit={handleCreateBranch} className="space-y-1.5">
                        <input
                          type="text"
                          value={newBranchName}
                          onChange={(e) => setNewBranchName(e.target.value)}
                          placeholder="New branch name..."
                          className="w-full bg-[#111] border border-stone-700 rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-blue-500"
                          autoFocus
                        />
                        <div className="flex gap-1 justify-end">
                          <button
                            type="button"
                            onClick={() => setIsCreatingBranch(false)}
                            className="px-2 py-1 text-[10px] text-stone-400 hover:text-white"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="px-2 py-1 text-[10px] bg-blue-600 hover:bg-blue-500 text-white rounded font-bold"
                          >
                            Create
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        onClick={() => setIsCreatingBranch(true)}
                        className="w-full text-left px-2 py-1 rounded text-stone-400 hover:text-white hover:bg-[#252526] flex items-center gap-1.5 transition-colors text-[11px]"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Create new branch...</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          {isInitialized && (
            <>
              <button
                onClick={() => pullRemote()}
                className="p-1.5 rounded hover:bg-[#252526] text-stone-400 hover:text-stone-200 transition-colors"
                title="Pull from Remote"
              >
                <DownloadCloud className="w-4 h-4" />
              </button>
              <button
                onClick={() => pushRemote()}
                className="p-1.5 rounded hover:bg-[#252526] text-stone-400 hover:text-stone-200 transition-colors"
                title="Push to Remote"
              >
                <UploadCloud className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  fetchGitStatus();
                  fetchCommits();
                }}
                className="p-1.5 rounded hover:bg-[#252526] text-stone-400 hover:text-stone-200 transition-colors"
                title="Refresh Status"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-400' : ''}`} />
              </button>
            </>
          )}

          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded hover:bg-[#252526] text-stone-400 hover:text-stone-200 transition-colors ml-1"
              title="Close panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Uninitialized State Banner */}
      {!isInitialized ? (
        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center overflow-y-auto">
          <div className="max-w-md w-full bg-[#141414] border border-stone-800 rounded-2xl p-6 shadow-2xl space-y-5 text-left">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <FolderGit2 className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold font-mono text-stone-200">Initialize Git Repository</h2>
                <p className="text-xs text-stone-400 font-mono mt-0.5">Track AI canvas topology & code snapshots.</p>
              </div>
            </div>

            <div className="text-xs text-stone-300 font-mono space-y-2 bg-[#1e1e1e] p-3.5 rounded-xl border border-stone-800/80">
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Snapshots both ReactFlow AI Canvas and code files</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>One-click rollback and commit history timeline</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Push & sync directly to GitHub or GitLab repositories</span>
              </div>
            </div>

            <form onSubmit={handleInitRepo} className="space-y-3 font-mono text-xs">
              <div>
                <label className="text-[10px] text-stone-400 uppercase tracking-wider block mb-1">
                  Default Branch
                </label>
                <input
                  type="text"
                  value={initBranch}
                  onChange={(e) => setInitBranch(e.target.value)}
                  className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg p-2 text-stone-200 focus:outline-none focus:border-blue-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-stone-400 uppercase tracking-wider block mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={initAuthorName}
                    onChange={(e) => setInitAuthorName(e.target.value)}
                    className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg p-2 text-stone-200 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-stone-400 uppercase tracking-wider block mb-1">
                    Author Email
                  </label>
                  <input
                    type="email"
                    value={initAuthorEmail}
                    onChange={(e) => setInitAuthorEmail(e.target.value)}
                    className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg p-2 text-stone-200 focus:outline-none focus:border-blue-500"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold transition-all shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer mt-2"
              >
                <FolderGit2 className="w-4 h-4" />
                <span>{isLoading ? 'Initializing...' : 'Initialize Repository'}</span>
              </button>
            </form>
          </div>
        </div>
      ) : (
        <>
          {/* Navigation Tabs */}
          <div className="flex border-b border-stone-800 bg-[#151515] shrink-0">
            <button
              onClick={() => setActiveGitTab('changes')}
              className={`flex-1 py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-mono font-medium transition-colors border-b-2 ${
                activeGitTab === 'changes'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]'
                  : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-[#1a1a1a]'
              }`}
            >
              <GitCommit className="w-3.5 h-3.5" />
              <span>Changes</span>
              {changedCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400">
                  {changedCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveGitTab('history')}
              className={`flex-1 py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-mono font-medium transition-colors border-b-2 ${
                activeGitTab === 'history'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]'
                  : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-[#1a1a1a]'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>Commit History</span>
              <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-stone-800 text-stone-400">
                {repoStatus?.totalCommitsCount || 0}
              </span>
            </button>

            <button
              onClick={() => setActiveGitTab('remotes')}
              className={`flex-1 py-2.5 px-3 flex items-center justify-center gap-2 text-xs font-mono font-medium transition-colors border-b-2 ${
                activeGitTab === 'remotes'
                  ? 'border-blue-500 text-blue-400 bg-[#1e1e1e]'
                  : 'border-transparent text-stone-400 hover:text-stone-200 hover:bg-[#1a1a1a]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Remotes (GitHub / GitLab)</span>
              {repoStatus?.remotes && repoStatus.remotes.length > 0 && (
                <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300">
                  {repoStatus.remotes.length}
                </span>
              )}
            </button>
          </div>

          {/* Active Tab View */}
          <div className="flex-1 overflow-hidden">
            {activeGitTab === 'changes' && <GitChangesView />}
            {activeGitTab === 'history' && <GitCommitHistory />}
            {activeGitTab === 'remotes' && <GitRemotesManager />}
          </div>
        </>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-3 sm:p-6 animate-in fade-in">
        <div className="bg-[#181818] border border-stone-800 rounded-2xl shadow-2xl w-full max-w-5xl h-[88vh] flex flex-col overflow-hidden">
          {content}
        </div>
      </div>
    );
  }

  return content;
}
