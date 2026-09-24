import React from 'react';
import { X, FileCode, Layers, ArrowRight } from 'lucide-react';
import { useWorkspaceStore } from '../../store/workspaceStore';

interface GitDiffModalProps {
  filePath: string;
  onClose: () => void;
}

export function GitDiffModal({ filePath, onClose }: GitDiffModalProps) {
  const { files, lastCommittedFiles, nodes, edges, lastCommittedCanvas } = useWorkspaceStore();

  const isCanvas = filePath === 'pipeline-canvas.json';

  const currentContent = isCanvas
    ? JSON.stringify({ nodes, edges }, null, 2)
    : files[filePath] || '';

  const oldContent = isCanvas
    ? (lastCommittedCanvas ? JSON.stringify(lastCommittedCanvas, null, 2) : '/* No previous canvas commit */')
    : (lastCommittedFiles && lastCommittedFiles[filePath] ? lastCommittedFiles[filePath] : '/* New file */');

  const oldLines = oldContent.split('\n');
  const currentLines = currentContent.split('\n');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in">
      <div className="bg-[#181818] border border-stone-800 rounded-xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-3.5 border-b border-stone-800 bg-[#141414] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {isCanvas ? (
              <div className="p-1.5 rounded bg-fuchsia-500/10 text-fuchsia-400 border border-fuchsia-500/20">
                <Layers className="w-4 h-4" />
              </div>
            ) : (
              <div className="p-1.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <FileCode className="w-4 h-4" />
              </div>
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold text-stone-200">{filePath}</span>
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-400 font-mono border border-amber-500/30">
                  DIFF INSPECTOR
                </span>
              </div>
              <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                Comparing Working Tree with HEAD Commit
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-[#222] hover:bg-[#333] text-stone-400 hover:text-stone-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Canvas Visual Overview (if canvas) */}
        {isCanvas && (
          <div className="bg-[#111] p-3 border-b border-stone-800 grid grid-cols-2 gap-3 text-xs font-mono">
            <div className="p-2.5 rounded bg-[#1a1a1a] border border-stone-800">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                Committed Baseline (HEAD)
              </span>
              <div className="text-stone-300">
                <span className="text-purple-400 font-bold">{lastCommittedCanvas?.nodes?.length || 0}</span> nodes,{' '}
                <span className="text-blue-400 font-bold">{lastCommittedCanvas?.edges?.length || 0}</span> edges
              </div>
            </div>
            <div className="p-2.5 rounded bg-[#1a1a1a] border border-stone-800">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                Working Tree (Current Canvas)
              </span>
              <div className="text-stone-300">
                <span className="text-emerald-400 font-bold">{nodes.length}</span> nodes,{' '}
                <span className="text-cyan-400 font-bold">{edges.length}</span> edges
              </div>
            </div>
          </div>
        )}

        {/* Diff Comparison Body */}
        <div className="flex-1 overflow-hidden grid grid-cols-2 divide-x divide-stone-800 bg-[#0d0d0d] font-mono text-xs">
          {/* Left: Previous (HEAD) */}
          <div className="flex flex-col h-full overflow-hidden">
            <div className="p-2 bg-[#141414] border-b border-stone-800 text-[10px] text-red-400 font-bold uppercase tracking-wider flex items-center justify-between">
              <span>HEAD (Original)</span>
              <span>{oldLines.length} lines</span>
            </div>
            <div className="flex-1 overflow-auto p-3 text-stone-400 font-mono text-[11px] leading-relaxed custom-scrollbar">
              <pre className="whitespace-pre">
                {oldLines.map((line, idx) => (
                  <div key={idx} className="flex hover:bg-stone-900/50">
                    <span className="w-8 text-stone-600 select-none text-right pr-3">{idx + 1}</span>
                    <span className="text-stone-400">{line || ' '}</span>
                  </div>
                ))}
              </pre>
            </div>
          </div>

          {/* Right: Working Tree */}
          <div className="flex flex-col h-full overflow-hidden">
            <div className="p-2 bg-[#141414] border-b border-stone-800 text-[10px] text-emerald-400 font-bold uppercase tracking-wider flex items-center justify-between">
              <span>Working Tree (Modified)</span>
              <span>{currentLines.length} lines</span>
            </div>
            <div className="flex-1 overflow-auto p-3 text-stone-300 font-mono text-[11px] leading-relaxed custom-scrollbar">
              <pre className="whitespace-pre">
                {currentLines.map((line, idx) => (
                  <div key={idx} className="flex hover:bg-emerald-950/20">
                    <span className="w-8 text-stone-600 select-none text-right pr-3">{idx + 1}</span>
                    <span className="text-stone-200">{line || ' '}</span>
                  </div>
                ))}
              </pre>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#141414] border-t border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-200 text-xs font-mono font-medium transition-colors"
          >
            Close Diff
          </button>
        </div>
      </div>
    </div>
  );
}
