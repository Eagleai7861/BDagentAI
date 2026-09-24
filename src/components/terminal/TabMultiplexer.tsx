import React, { useState } from 'react';
import { XtermCanvas } from './XtermCanvas';
import { AdalatMatrixView } from './AdalatMatrixView';
import { VectorStoreView } from './VectorStoreView';
import { GitSourceControlPanel } from '../git/GitSourceControlPanel';
import { Terminal as TerminalIcon, Cpu, Database, X, Palette, ChevronDown, GitBranch } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type TerminalThemeType = 'Neon Matrix' | 'Monokai Pro' | 'Deep Sea';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function TabMultiplexer({ onClose }: { onClose?: () => void }) {
  const [activeTab, setActiveTab] = useState('kernel');
  const [terminalTheme, setTerminalTheme] = useState<TerminalThemeType>('Monokai Pro');
  const [showThemeMenu, setShowThemeMenu] = useState(false);

  const tabs = [
    { id: 'kernel', label: 'Kernel Log', icon: TerminalIcon },
    { id: 'git', label: 'Git Control', icon: GitBranch },
    { id: 'adalat', label: 'Adalat Matrix', icon: Cpu },
    { id: 'vector', label: 'Vector Store', icon: Database },
  ];

  const themes: TerminalThemeType[] = ['Neon Matrix', 'Monokai Pro', 'Deep Sea'];

  return (
    <div className="h-full flex flex-col bg-[#151515] border-t border-[#333]">
      <div className="flex bg-[#1e1e1e] border-b border-[#333] items-center justify-between">
        <div className="flex overflow-x-auto whitespace-nowrap scrollbar-hide">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-2 text-xs flex items-center gap-2 font-mono border-r border-[#333] transition-colors",
                activeTab === tab.id 
                  ? "bg-[#151515] text-blue-400 border-b-transparent" 
                  : "bg-[#252526] text-stone-400 hover:text-stone-200"
              )}
            >
              <tab.icon className="w-3 h-3" />
              {tab.label}
            </button>
          ))}
        </div>
        
        <div className="flex items-center gap-2 px-2">
          {/* Theme Switcher */}
          <div className="relative">
            <button
              onClick={() => setShowThemeMenu(!showThemeMenu)}
              className="px-2 py-1 flex items-center gap-1.5 text-[10px] font-mono text-stone-400 hover:text-stone-100 bg-[#252526] rounded border border-[#333] transition-colors"
              title="Change Terminal Theme"
            >
              <Palette className="w-3 h-3 text-purple-400" />
              <span className="hidden sm:inline">{terminalTheme}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showThemeMenu && (
              <div className="absolute bottom-full right-0 mb-1 w-32 bg-[#1e1e1e] border border-[#333] rounded shadow-xl z-50 overflow-hidden">
                {themes.map(t => (
                  <button
                    key={t}
                    onClick={() => {
                      setTerminalTheme(t);
                      setShowThemeMenu(false);
                    }}
                    className={cn(
                      "w-full text-left px-3 py-1.5 text-[10px] font-mono hover:bg-[#333] transition-colors",
                      terminalTheme === t ? "text-blue-400" : "text-stone-300"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 rounded hover:bg-[#333] text-stone-400 hover:text-stone-200 transition-colors"
              title="Close Panel"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 relative">
        {activeTab === 'kernel' && <XtermCanvas themeName={terminalTheme} />}
        {activeTab === 'git' && <GitSourceControlPanel isModal={false} />}
        {activeTab === 'adalat' && <AdalatMatrixView key="adalat" />}
        {activeTab === 'vector' && <VectorStoreView key="vector" />}
      </div>
    </div>
  );
}
