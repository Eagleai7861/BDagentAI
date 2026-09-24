import React, { useState } from 'react';
import { useWorkspaceStore, GitRemote } from '../../store/workspaceStore';
import { 
  Globe, 
  UploadCloud, 
  DownloadCloud, 
  ExternalLink, 
  Plus, 
  Trash2, 
  Key, 
  Check, 
  Copy, 
  GitBranch, 
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  Code2
} from 'lucide-react';

export function GitRemotesManager() {
  const { repoStatus, saveRemote, deleteRemote, pushRemote, pullRemote, isLoading } = useWorkspaceStore();
  
  const [platform, setPlatform] = useState<'github' | 'gitlab' | 'custom'>('github');
  const [remoteName, setRemoteName] = useState('origin');
  const [remoteUrl, setRemoteUrl] = useState('https://github.com/easycourseit/ai-canvas-workspace.git');
  const [remoteBranch, setRemoteBranch] = useState('main');
  const [patToken, setPatToken] = useState('');
  
  const [pushing, setPushing] = useState<string | null>(null);
  const [pulling, setPulling] = useState<string | null>(null);
  const [copiedClone, setCopiedClone] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const remotes = repoStatus?.remotes || [];

  const handleSaveRemote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!remoteUrl) return;

    await saveRemote({
      name: remoteName,
      platform,
      url: remoteUrl,
      branch: remoteBranch,
      token: patToken
    });

    setActionNotice(`Remote '${remoteName}' saved successfully.`);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handlePush = async (remoteId: string) => {
    setPushing(remoteId);
    const res = await pushRemote(remoteId);
    setPushing(null);
    setActionNotice(res.message);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handlePull = async (remoteId: string) => {
    setPulling(remoteId);
    const res = await pullRemote(remoteId);
    setPulling(null);
    setActionNotice(res.message);
    setTimeout(() => setActionNotice(null), 4000);
  };

  const handleCopyClone = (url: string) => {
    navigator.clipboard.writeText(`git clone ${url}`);
    setCopiedClone(url);
    setTimeout(() => setCopiedClone(null), 2500);
  };

  return (
    <div className="flex flex-col h-full bg-[#181818] overflow-y-auto custom-scrollbar p-5 space-y-6">
      {/* Notice Banner */}
      {actionNotice && (
        <div className="p-3 bg-blue-950/80 border border-blue-500/50 rounded-lg text-xs font-mono text-blue-200 flex items-center justify-between animate-in fade-in">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice(null)} className="text-blue-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Active Remotes Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-300 flex items-center gap-2">
              <Globe className="w-4 h-4 text-blue-400" />
              Connected Remote Repositories
            </h3>
            <p className="text-[11px] text-stone-400 font-mono mt-0.5">
              Sync commits and collaborate across GitHub and GitLab cloud platforms.
            </p>
          </div>
        </div>

        {remotes.length === 0 ? (
          <div className="bg-[#141414] border border-stone-800 rounded-xl p-6 text-center text-xs font-mono text-stone-500">
            No remote repositories configured. Add a GitHub or GitLab repository below to push changes.
          </div>
        ) : (
          <div className="space-y-3">
            {remotes.map((remote) => {
              const isGitHub = remote.platform === 'github';
              const isGitLab = remote.platform === 'gitlab';

              return (
                <div 
                  key={remote.id}
                  className="bg-[#1e1e1e] border border-stone-800 rounded-xl p-4 shadow-lg space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl border ${
                        isGitHub 
                          ? 'bg-purple-950/30 text-purple-400 border-purple-800/50' 
                          : isGitLab 
                          ? 'bg-orange-950/30 text-orange-400 border-orange-800/50'
                          : 'bg-blue-950/30 text-blue-400 border-blue-800/50'
                      }`}>
                        {isGitHub ? (
                          // GitHub Octocat Icon
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                          </svg>
                        ) : isGitLab ? (
                          // GitLab Fox Icon
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M22.65 14.39L12 22.13 1.35 14.39a.84.84 0 01-.3-.94l1.22-3.78 2.44-7.51A.42.42 0 015.48 2a.43.43 0 01.39.26l2.42 7.49h7.42l2.42-7.49a.43.43 0 01.39-.26.42.42 0 01.39.22l2.44 7.51 1.22 3.78a.84.84 0 01-.3.94z" />
                          </svg>
                        ) : (
                          <Globe className="w-5 h-5" />
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-white">{remote.name}</span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded uppercase font-bold ${
                            isGitHub 
                              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                              : isGitLab
                              ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                              : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          }`}>
                            {remote.platform}
                          </span>
                          <span className="text-[10px] font-mono text-stone-400 bg-[#141414] px-2 py-0.5 rounded border border-stone-800 flex items-center gap-1">
                            <GitBranch className="w-3 h-3 text-stone-500" />
                            {remote.branch}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-stone-400 break-all block mt-0.5">
                          {remote.url}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <a
                        href={remote.url.replace(/\.git$/, '')}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-lg bg-[#252526] hover:bg-[#333] text-stone-400 hover:text-stone-200 transition-colors"
                        title="Open on Web"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                      <button
                        onClick={() => deleteRemote(remote.id)}
                        className="p-1.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-900/40 transition-colors"
                        title="Remove Remote"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Sync State Bar */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-800 text-[11px] font-mono text-stone-400 flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${remote.aheadCount > 0 ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`} />
                      <span>
                        {remote.aheadCount > 0 
                          ? `${remote.aheadCount} commit(s) ahead of ${remote.name}/${remote.branch}` 
                          : `In sync with ${remote.name}/${remote.branch}`}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyClone(remote.url)}
                        className="px-2 py-1 bg-[#252526] hover:bg-[#333] rounded text-[10px] text-stone-300 font-mono transition-colors flex items-center gap-1"
                        title="Copy Git clone command"
                      >
                        {copiedClone === remote.url ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-stone-400" />}
                        <span>clone</span>
                      </button>

                      <button
                        onClick={() => handlePull(remote.id)}
                        disabled={pulling === remote.id || isLoading}
                        className="px-2.5 py-1 bg-[#252526] hover:bg-[#333] rounded text-[10px] text-stone-300 font-mono transition-colors flex items-center gap-1"
                      >
                        <DownloadCloud className="w-3 h-3 text-blue-400" />
                        <span>{pulling === remote.id ? 'Pulling...' : 'Pull'}</span>
                      </button>

                      <button
                        onClick={() => handlePush(remote.id)}
                        disabled={pushing === remote.id || isLoading}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 rounded text-[10px] font-bold text-white font-mono transition-all shadow-md shadow-blue-900/30 flex items-center gap-1.5"
                      >
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>{pushing === remote.id ? 'Pushing...' : 'Push to Remote'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Update Remote Form */}
      <div className="bg-[#141414] border border-stone-800 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-stone-200 flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-400" />
            Connect Remote Git Platform
          </h3>
          <p className="text-[11px] text-stone-400 font-mono mt-0.5">
            Link your GitHub repository or GitLab project for cloud versioning and CI/CD pipelines.
          </p>
        </div>

        <form onSubmit={handleSaveRemote} className="space-y-4">
          {/* Platform Selector */}
          <div>
            <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider block mb-1.5">
              Select Git Service
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setPlatform('github');
                  if (remoteUrl.includes('gitlab.com')) {
                    setRemoteUrl(remoteUrl.replace('gitlab.com', 'github.com'));
                  }
                }}
                className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all ${
                  platform === 'github'
                    ? 'bg-purple-950/30 border-purple-500/60 text-purple-300'
                    : 'bg-[#1a1a1a] border-stone-800 text-stone-400 hover:border-stone-700'
                }`}
              >
                <span>GitHub</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setPlatform('gitlab');
                  if (remoteUrl.includes('github.com')) {
                    setRemoteUrl(remoteUrl.replace('github.com', 'gitlab.com'));
                  }
                }}
                className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all ${
                  platform === 'gitlab'
                    ? 'bg-orange-950/30 border-orange-500/60 text-orange-300'
                    : 'bg-[#1a1a1a] border-stone-800 text-stone-400 hover:border-stone-700'
                }`}
              >
                <span>GitLab</span>
              </button>

              <button
                type="button"
                onClick={() => setPlatform('custom')}
                className={`py-2 px-3 rounded-lg border text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all ${
                  platform === 'custom'
                    ? 'bg-blue-950/30 border-blue-500/60 text-blue-300'
                    : 'bg-[#1a1a1a] border-stone-800 text-stone-400 hover:border-stone-700'
                }`}
              >
                <span>Custom Server</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider block mb-1">
                Remote Alias (e.g. origin, upstream)
              </label>
              <input
                type="text"
                value={remoteName}
                onChange={(e) => setRemoteName(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 font-mono focus:outline-none focus:border-blue-500"
                placeholder="origin"
                required
              />
            </div>

            <div>
              <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider block mb-1">
                Default Target Branch
              </label>
              <input
                type="text"
                value={remoteBranch}
                onChange={(e) => setRemoteBranch(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg px-3 py-1.5 text-xs text-stone-200 font-mono focus:outline-none focus:border-blue-500"
                placeholder="main"
                required
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider block mb-1">
              Repository URL (HTTPS or SSH)
            </label>
            <input
              type="text"
              value={remoteUrl}
              onChange={(e) => setRemoteUrl(e.target.value)}
              className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg px-3 py-2 text-xs text-stone-200 font-mono focus:outline-none focus:border-blue-500"
              placeholder={`https://${platform === 'gitlab' ? 'gitlab.com' : 'github.com'}/username/repository.git`}
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold font-mono text-stone-400 uppercase tracking-wider block mb-1 flex items-center justify-between">
              <span>Personal Access Token (PAT) / Deploy Token (Optional)</span>
              <span className="text-[9px] text-stone-500 normal-case">Encrypted locally in database</span>
            </label>
            <div className="relative">
              <Key className="w-3.5 h-3.5 text-stone-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                value={patToken}
                onChange={(e) => setPatToken(e.target.value)}
                className="w-full bg-[#1e1e1e] border border-stone-700 rounded-lg pl-9 pr-3 py-2 text-xs text-stone-200 font-mono focus:outline-none focus:border-blue-500"
                placeholder={platform === 'github' ? 'ghp_xxxxxxxxxxxxxxxxxxxx' : 'glpat-xxxxxxxxxxxxxxxxxxxx'}
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-zinc-950 text-xs font-mono font-bold rounded-lg transition-all shadow-md shadow-emerald-950/40 flex items-center gap-1.5 cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-zinc-950" />
              <span>Save & Connect Remote</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
