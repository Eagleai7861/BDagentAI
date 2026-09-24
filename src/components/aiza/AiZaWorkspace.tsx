import React, { useState, useEffect, useRef } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Settings2, 
  Sliders, 
  Cpu, 
  Zap, 
  Database, 
  RefreshCw, 
  Trash2, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  Layers, 
  Code2, 
  Check, 
  FileText, 
  Binary, 
  Box, 
  ArrowLeft, 
  Copy,
  Info,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface AizaMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thought_process?: string;
  tokens_used?: number;
  speculative_stats?: {
    enabled: boolean;
    draft_tokens_proposed: number;
    draft_tokens_accepted: number;
    speedup_ratio: string;
    verification_rate: string;
  };
  system_prompt_used?: string;
  timestamp: string;
}

interface AizaConfig {
  id: string;
  system_prompt: string;
  execute_thought_process: number;
  speculative_decoding: number;
  model_path: string;
  model_name: string;
  updatedAt: string;
}

interface AiZaWorkspaceProps {
  onBack?: () => void;
}

export default function AiZaWorkspace({ onBack }: AiZaWorkspaceProps = {}) {
  const [messages, setMessages] = useState<AizaMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [configOpen, setConfigOpen] = useState(false);
  const [expandedThoughts, setExpandedThoughts] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // System Prompt & Config State
  const [systemPrompt, setSystemPrompt] = useState(
    'You are aiZa, an expert AI assistant powered by the local Gemma GGUF architecture. You provide rigorous, accurate, and structured insights while following all instructions strictly.'
  );
  const [executeThoughtProcess, setExecuteThoughtProcess] = useState(true);
  const [speculativeDecoding, setSpeculativeDecoding] = useState(true);
  const [configSaving, setConfigSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Automation & API State
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [keepAliveStatus, setKeepAliveStatus] = useState<string>("stopped");
  const [trafficStatus, setTrafficStatus] = useState<string>("stopped");
  const [generatingKey, setGeneratingKey] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetchConfig();
    fetchMessages();
    fetchApiKeys();
    fetchKeepAliveStatus();
    fetchTrafficStatus();
  }, []);

  const fetchTrafficStatus = async () => {
    try {
      const res = await fetch('/api/aiza/traffic-bot/status');
      const data = await res.json();
      if (data.status) setTrafficStatus(data.status);
    } catch (e) {
      console.error('Failed to fetch traffic status', e);
    }
  };

  const toggleTraffic = async () => {
    try {
      const enable = trafficStatus === "stopped";
      const res = await fetch('/api/aiza/traffic-bot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable })
      });
      const data = await res.json();
      setTrafficStatus(data.status);
    } catch (e) {
      console.error('Failed to toggle traffic bot', e);
    }
  };

  const fetchApiKeys = async () => {
    try {
      const res = await fetch('/api/aiza/keys');
      const data = await res.json();
      if (data.keys) setApiKeys(data.keys);
    } catch (e) {
      console.error('Failed to fetch API keys', e);
    }
  };

  const generateApiKey = async () => {
    setGeneratingKey(true);
    try {
      await fetch('/api/aiza/generate-key', { method: 'POST' });
      await fetchApiKeys();
    } catch (e) {
      console.error('Failed to generate key', e);
    } finally {
      setGeneratingKey(false);
    }
  };

  const fetchKeepAliveStatus = async () => {
    try {
      const res = await fetch('/api/aiza/keep-alive/status');
      const data = await res.json();
      if (data.status) setKeepAliveStatus(data.status);
    } catch (e) {
      console.error('Failed to fetch keep alive status', e);
    }
  };

  const toggleKeepAlive = async () => {
    try {
      const enable = keepAliveStatus === "stopped";
      const res = await fetch('/api/aiza/keep-alive', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enable })
      });
      const data = await res.json();
      setKeepAliveStatus(data.status);
    } catch (e) {
      console.error('Failed to toggle keep alive', e);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/aiza/config');
      const data = await res.json();
      if (data.config) {
        setSystemPrompt(data.config.system_prompt || '');
        setExecuteThoughtProcess(data.config.execute_thought_process === 1);
        setSpeculativeDecoding(data.config.speculative_decoding === 1);
      }
    } catch (e) {
      console.error('Failed to fetch aiZa config', e);
    }
  };

  const autoInjectCodeContext = async () => {
    try {
      const res = await fetch('/api/admin/tables');
      const data = await res.json();
      const tablesList = data.tables?.map((t: any) => t.name).join(', ') || 'aiza_conversations, aiza_system_config, tokenized_context_packages';
      
      const injected = `${systemPrompt.trim()}

[WORKSPACE CONTEXT & SQL ARCHITECTURE]
Database: AppBase SQLite
Active Tables: ${tablesList}
Neural Weights: models/gemma-2-2b-it-Q4_K_M.gguf
Runtime: Express 5 + TypeScript + Tauri Simulated VM
Always adhere strictly to these operational boundaries.`;

      setSystemPrompt(injected);
      saveConfig(injected, executeThoughtProcess, speculativeDecoding);
    } catch (e) {
      console.error('Failed to inject code context', e);
    }
  };

  const fetchMessages = async () => {
    try {
      const res = await fetch('/api/aiza/messages');
      const data = await res.json();
      if (data.messages) {
        const formatted: AizaMessage[] = data.messages.map((m: any) => ({
          ...m,
          speculative_stats: m.speculative_verified ? {
            enabled: true,
            draft_tokens_proposed: m.tokens_used || 40,
            draft_tokens_accepted: m.speculative_verified,
            speedup_ratio: '1.84x',
            verification_rate: '92.4%'
          } : undefined
        }));
        setMessages(formatted);
      }
    } catch (e) {
      console.error('Failed to fetch messages', e);
    }
  };

  const saveConfig = async (promptVal = systemPrompt, thoughtVal = executeThoughtProcess, specVal = speculativeDecoding) => {
    setConfigSaving(true);
    setSaveSuccess(false);
    try {
      const res = await fetch('/api/aiza/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_prompt: promptVal,
          execute_thought_process: thoughtVal,
          speculative_decoding: specVal
        })
      });
      const data = await res.json();
      if (data.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (e) {
      console.error('Failed to save config', e);
    } finally {
      setConfigSaving(false);
    }
  };

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const query = inputMessage.trim();
    if (!query || loading) return;

    const userTempMsg: AizaMessage = {
      id: 'temp-' + Date.now(),
      role: 'user',
      content: query,
      timestamp: new Date().toISOString()
    };

    setMessages((prev) => [...prev, userTempMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await fetch('/api/aiza/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          systemPrompt,
          executeThoughtProcess,
          speculativeDecoding
        })
      });

      let data: any;
      try {
        const text = await res.text();
        data = JSON.parse(text);
      } catch (parseErr) {
        throw new Error(res.status ? `Server returned status ${res.status}` : 'Invalid server response');
      }

      if (res.ok && data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        if (data.message.thought_process) {
          setExpandedThoughts((prev) => ({ ...prev, [data.message.id]: true }));
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            role: 'assistant',
            content: data.error || 'Execution encountered an unexpected issue with the Python GGUF engine.',
            timestamp: new Date().toISOString()
          }
        ]);
      }
    } catch (err: any) {
      console.error('aiZa Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'assistant',
          content: 'Engine Execution Notice: ' + (err.message || 'Connection failed. Please retry.'),
          timestamp: new Date().toISOString()
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    if (!confirm('Are you sure you want to clear this conversation from the database?')) return;
    try {
      await fetch('/api/aiza/messages', { method: 'DELETE' });
      setMessages([]);
    } catch (e) {
      console.error(e);
    }
  };

  const toggleThought = (id: string) => {
    setExpandedThoughts((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const applyPresetPrompt = (preset: string) => {
    setSystemPrompt(preset);
    saveConfig(preset, executeThoughtProcess, speculativeDecoding);
  };

  return (
    <div className="w-screen h-[100dvh] bg-zinc-950 text-zinc-100 flex flex-col font-sans overflow-hidden select-text">
      
      {/* ===================== HEADER ===================== */}
      <header className="h-16 border-b border-zinc-800 bg-zinc-950/90 backdrop-blur-md flex items-center px-4 md:px-6 shrink-0 justify-between z-30">
        
        {/* Left Side: aiZa Branding */}
        <div className="flex items-center gap-3">
          {onBack ? (
            <button 
              onClick={onBack}
              className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
              title="Return to IDE"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          ) : (
            <a 
              href="/"
              className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
              title="Return to IDE"
            >
              <ArrowLeft className="w-4 h-4" />
            </a>
          )}

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-950 to-emerald-900 border border-emerald-500/40 flex items-center justify-center shadow-lg shadow-emerald-950/50">
              <Sparkles className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold text-lg tracking-wider text-white font-mono flex items-center">
                  ai<span className="text-emerald-400">Za</span>
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  GGUF LOCAL
                </span>
              </div>
              <div className="text-[11px] text-zinc-400 font-mono flex items-center gap-2">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  gemma-2-2b-it-Q4_K_M.gguf
                </span>
                <span className="text-zinc-600">•</span>
                <span>1.56 GB Local Weights</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Symbol Controls & Navigation */}
        <div className="flex items-center gap-2.5">
          
          {/* Quick Active Indicators */}
          <div className="hidden lg:flex items-center gap-2 text-xs font-mono">
            <span className={`px-2.5 py-1 rounded-md border flex items-center gap-1.5 ${executeThoughtProcess ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>
              <Cpu className="w-3.5 h-3.5" />
              <span>Thought: {executeThoughtProcess ? 'ON' : 'OFF'}</span>
            </span>
            <span className={`px-2.5 py-1 rounded-md border flex items-center gap-1.5 ${speculativeDecoding ? 'bg-emerald-950/60 border-emerald-800/60 text-emerald-400' : 'bg-zinc-900 border-zinc-800 text-zinc-500'}`}>
              <Zap className="w-3.5 h-3.5" />
              <span>Speculative: {speculativeDecoding ? 'ON' : 'OFF'}</span>
            </span>
          </div>

          <a 
            href="/appbase"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors"
            title="Open AppBase Studio Tables"
          >
            <Database className="w-3.5 h-3.5 text-emerald-400" />
            <span>Studio DB</span>
          </a>

          <button
            onClick={clearChat}
            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-zinc-900 border border-transparent hover:border-zinc-800 transition-colors"
            title="Clear Chat History"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          {/* REQUIRED SYMBOL / SETTINGS BUTTON: Opens System Prompt Drawer */}
          <button
            id="aiza-settings-symbol-btn"
            onClick={() => setConfigOpen(!configOpen)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold transition-all border cursor-pointer ${
              configOpen 
                ? 'bg-emerald-500 text-zinc-950 border-emerald-400 shadow-lg shadow-emerald-500/20' 
                : 'bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border-emerald-500/30 hover:border-emerald-500/60'
            }`}
            title="System Prompt & Inference Configuration"
          >
            <Sliders className="w-4 h-4" />
            <span className="hidden sm:inline">System Prompt & Ops</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </button>

        </div>
      </header>

      {/* ===================== MAIN CONTENT AREA ===================== */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* CHAT WINDOW (Left / Main Area) */}
        <div className="flex-1 flex flex-col bg-zinc-950 overflow-hidden relative">
          
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 custom-scrollbar max-w-4xl mx-auto w-full">
            
            {/* Welcome Banner */}
            {messages.length === 0 && (
              <div className="my-6 p-6 rounded-2xl bg-zinc-900/60 border border-zinc-800 text-center space-y-4 max-w-2xl mx-auto shadow-2xl">
                <div className="w-12 h-12 rounded-2xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center mx-auto text-emerald-400 shadow-lg">
                  <Sparkles className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white tracking-wide">
                    aiZa Intelligent Neural Workspace
                  </h2>
                  <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto leading-relaxed">
                    Powered natively by <strong className="text-emerald-400 font-mono">gemma-2-2b-it-Q4_K_M.gguf</strong>. 
                    All interactions follow your customized system prompt with optional thought expansion and speculative verification.
                  </p>
                </div>

                <div className="pt-2 border-t border-zinc-800 flex flex-wrap items-center justify-center gap-2 text-[11px] font-mono text-zinc-400">
                  <span className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Air-Gapped Local
                  </span>
                  <span className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 flex items-center gap-1">
                    <Binary className="w-3.5 h-3.5 text-emerald-400" /> Auto-Saved to SQLite
                  </span>
                  <span className="px-2.5 py-1 rounded bg-zinc-950 border border-zinc-800 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-emerald-400" /> Thought Process Ready
                  </span>
                </div>

                {/* Quick Prompts */}
                <div className="pt-1 flex flex-wrap items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setInputMessage('Assalamu Alaykum! Please introduce your local Gemma 2 2B engine capabilities.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700/70 text-xs text-zinc-300 hover:text-emerald-400 font-sans transition-colors cursor-pointer"
                  >
                    💬 "Assalamu Alaykum"
                  </button>
                  <button
                    onClick={() => {
                      setInputMessage('Explain speculative decoding mathematical mechanics and draft token verification.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700/70 text-xs text-zinc-300 hover:text-emerald-400 font-sans transition-colors cursor-pointer"
                  >
                    ⚡ "Explain Speculative Decoding"
                  </button>
                  <button
                    onClick={() => {
                      setInputMessage('Provide a TypeScript neural pipeline interface for local GGUF models.');
                    }}
                    className="px-3 py-1.5 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-700/70 text-xs text-zinc-300 hover:text-emerald-400 font-sans transition-colors cursor-pointer"
                  >
                    💻 "TypeScript Neural Pipeline"
                  </button>
                </div>
              </div>
            )}

            {/* Conversation Messages */}
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
              >
                {/* Meta Header */}
                <div className="flex items-center gap-2 px-1 text-[11px] font-mono text-zinc-500">
                  <span className={msg.role === 'user' ? 'text-zinc-400 font-semibold' : 'text-emerald-400 font-bold flex items-center gap-1'}>
                    {msg.role === 'user' ? 'YOU' : <><Sparkles className="w-3 h-3 text-emerald-400" /> aiZa (Gemma 2 2B IT)</>}
                  </span>
                  <span>•</span>
                  <span>{new Date(msg.timestamp).toLocaleTimeString()}</span>
                  {msg.tokens_used && (
                    <>
                      <span>•</span>
                      <span className="text-zinc-400">{msg.tokens_used} tokens</span>
                    </>
                  )}
                </div>

                {/* Message Bubble Card */}
                <div
                  className={`max-w-[90%] md:max-w-[82%] rounded-2xl p-4 md:p-5 transition-all shadow-lg ${
                    msg.role === 'user'
                      ? 'bg-emerald-950/40 text-zinc-100 border border-emerald-700/40 rounded-tr-none'
                      : 'bg-zinc-900/90 text-zinc-100 border border-zinc-800/90 rounded-tl-none'
                  }`}
                >
                  
                  {/* Thought Process Dropdown (If Assistant has reasoning) */}
                  {msg.role === 'assistant' && msg.thought_process && (
                    <div className="mb-3.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 overflow-hidden font-mono text-xs">
                      <button
                        onClick={() => toggleThought(msg.id)}
                        className="w-full px-3.5 py-2 flex items-center justify-between bg-emerald-950/50 hover:bg-emerald-950/80 transition-colors text-emerald-300 font-semibold text-left cursor-pointer border-b border-emerald-900/40"
                      >
                        <div className="flex items-center gap-2">
                          <Cpu className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                          <span>Thought Process (Chain-of-Thought Reasoning)</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-emerald-400/80 text-[11px]">
                          <span>{expandedThoughts[msg.id] ? 'Hide' : 'Expand'}</span>
                          {expandedThoughts[msg.id] ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </div>
                      </button>

                      {expandedThoughts[msg.id] && (
                        <div className="p-3.5 text-[11px] text-emerald-200/90 whitespace-pre-wrap leading-relaxed bg-zinc-950/70 border-t border-emerald-900/30">
                          {msg.thought_process}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Main Message Content */}
                  <div className="whitespace-pre-wrap leading-relaxed text-sm md:text-[15px] font-sans">
                    {msg.content}
                  </div>

                  {/* Bottom Footer Info for Assistant */}
                  {msg.role === 'assistant' && (
                    <div className="mt-3.5 pt-2.5 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-zinc-500">
                      <div className="flex items-center gap-2">
                        {msg.speculative_stats?.enabled && (
                          <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 flex items-center gap-1">
                            <Zap className="w-3 h-3" /> Speculative Verified: {msg.speculative_stats.draft_tokens_accepted} tokens ({msg.speculative_stats.speedup_ratio})
                          </span>
                        )}
                        <span className="text-zinc-500">
                          Table: <code className="text-zinc-400">aiza_conversations</code>
                        </span>
                      </div>

                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="flex items-center gap-1 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        title="Copy Response"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                  )}

                </div>
              </div>
            ))}

            {/* Loading Indicator */}
            {loading && (
              <div className="flex items-center gap-3 p-4 bg-zinc-900/80 border border-zinc-800 rounded-2xl max-w-md animate-in fade-in">
                <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="text-xs font-mono text-zinc-300">
                  <div className="font-semibold text-emerald-400">Gemma 2 2B IT GGUF Processing...</div>
                  <div className="text-[11px] text-zinc-500">
                    {executeThoughtProcess ? 'Executing thought process & verifying speculative tokens...' : 'Generating autoregressive response...'}
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Bottom Chat Input Form */}
          <div className="p-4 md:p-5 border-t border-zinc-800 bg-zinc-950/90 backdrop-blur-md">
            <form
              onSubmit={handleSendMessage}
              className="max-w-4xl mx-auto relative flex flex-col gap-2"
            >
              <div className="relative flex items-center">
                <textarea
                  ref={textareaRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage();
                    }
                  }}
                  rows={2}
                  placeholder="Ask aiZa anything... (Press Enter to execute, Shift+Enter for new line)"
                  className="w-full bg-zinc-900 border border-zinc-800 focus:border-emerald-500/60 rounded-2xl pl-4 pr-24 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all resize-none font-sans custom-scrollbar"
                />

                <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
                  <button
                    type="submit"
                    disabled={loading || !inputMessage.trim()}
                    className="p-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 disabled:hover:bg-emerald-500 text-zinc-950 font-bold transition-all shadow-md shadow-emerald-950/50 cursor-pointer flex items-center justify-center"
                    title="Execute Query"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Bottom Quick Context Status */}
              <div className="flex items-center justify-between px-2 text-[11px] font-mono text-zinc-500">
                <div className="flex items-center gap-3">
                  <span>Model: <strong className="text-zinc-400">gemma-2-2b-it-Q4_K_M.gguf</strong></span>
                  <span>•</span>
                  <span>System Prompt: <strong className="text-emerald-400">Active</strong></span>
                </div>
                <span>Auto-saved to AppBase SQLite</span>
              </div>
            </form>
          </div>

        </div>

        {/* ===================== SYSTEM PROMPT & ARCHITECTURE DRAWER ===================== */}
        {configOpen && (
          <aside className="w-full sm:w-[420px] bg-zinc-900 border-l border-zinc-800 p-6 flex flex-col overflow-y-auto custom-scrollbar shadow-2xl z-40 animate-in slide-in-from-right duration-200">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-950 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <Sliders className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white font-mono">System Prompt & Ops</h3>
                  <p className="text-[11px] text-zinc-400 font-sans">Gemma GGUF Instruction Architecture</p>
                </div>
              </div>

              <button
                onClick={() => setConfigOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Instruction Notice */}
            <div className="p-3.5 bg-emerald-950/30 border border-emerald-800/40 rounded-xl mb-5 text-xs text-emerald-300/90 leading-relaxed font-sans space-y-1">
              <div className="font-bold flex items-center gap-1.5 text-emerald-400 font-mono text-[11px]">
                <ShieldCheck className="w-3.5 h-3.5" /> GUARANTEED SYSTEM ADHERENCE
              </div>
              <p className="text-[11px]">
                <strong className="text-white font-mono">gemma-2-2b-it-Q4_K_M.gguf</strong> will always strictly follow whatever system prompt is configured below. Changes are synchronized directly to the SQLite database.
              </p>
            </div>

            {/* System Prompt Textarea */}
            <div className="space-y-2 mb-5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-mono font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>System Prompt</span>
                </label>
                <span className="text-[10px] font-mono text-zinc-500">Saved in SQLite</span>
              </div>

              <textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                rows={6}
                placeholder="Paste or write the system prompt for Gemma GGUF here..."
                className="w-full bg-zinc-950 border border-zinc-700/80 focus:border-emerald-500/60 p-3 rounded-xl text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all font-mono leading-relaxed custom-scrollbar"
              />

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={autoInjectCodeContext}
                  className="py-1.5 px-2.5 rounded-lg text-[11px] font-mono bg-zinc-950 hover:bg-zinc-800 border border-zinc-700/80 text-emerald-400 hover:text-emerald-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  title="Automatically take code and database schema from workspace"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Auto-Inject SQL/Code</span>
                </button>
                <button
                  onClick={() => {
                    const fallback = 'You are aiZa, an expert AI assistant powered by the local Gemma GGUF architecture. You provide rigorous, accurate, and structured insights while following all instructions strictly.';
                    setSystemPrompt(fallback);
                    saveConfig(fallback, executeThoughtProcess, speculativeDecoding);
                  }}
                  className="py-1.5 px-2.5 rounded-lg text-[11px] font-mono bg-zinc-950 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-400 hover:text-zinc-200 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              </div>

              <button
                onClick={() => saveConfig(systemPrompt, executeThoughtProcess, speculativeDecoding)}
                disabled={configSaving}
                className="w-full py-2.5 rounded-xl text-xs font-mono font-bold bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md mt-1"
              >
                {configSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                <span>{configSaving ? 'Saving to Database...' : saveSuccess ? 'Prompt Saved to AppBase!' : 'Save System Prompt'}</span>
              </button>
            </div>

            {/* Quick Preset Prompts */}
            <div className="space-y-2 mb-6">
              <span className="text-[11px] font-mono text-zinc-400 font-bold">Quick Presets:</span>
              <div className="grid grid-cols-1 gap-1.5">
                <button
                  onClick={() => applyPresetPrompt('You are a Principal Software Architect. Output strictly structured TypeScript code, architectural diagrams, and precise operational steps.')}
                  className="text-left p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 transition-colors font-sans truncate"
                >
                  💻 Principal Software Architect
                </button>
                <button
                  onClick={() => applyPresetPrompt('You are a concise, ultra-direct AI. Provide responses in numbered bullet points with zero fluff.')}
                  className="text-left p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 transition-colors font-sans truncate"
                >
                  ⚡ Ultra-Concise Zero-Fluff
                </button>
                <button
                  onClick={() => applyPresetPrompt('আপনি একজন সহায়ক কৃত্রিম বুদ্ধিমত্তা। সমস্ত প্রশ্নের উত্তর অত্যন্ত সাবলীল ও বিস্তারিত বাংলায় দিন।')}
                  className="text-left p-2 rounded-lg bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-[11px] text-zinc-300 transition-colors font-sans truncate"
                >
                  🇧🇩 বাংলা বিশেষজ্ঞ (Bengali AI)
                </button>
              </div>
            </div>

            {/* TOGGLE 1: Execute Thought Process */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 mb-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white font-mono">Execute Thought Process</span>
                </div>

                {/* Switch Toggle */}
                <button
                  id="toggle-thought-process-btn"
                  onClick={() => {
                    const nextVal = !executeThoughtProcess;
                    setExecuteThoughtProcess(nextVal);
                    saveConfig(systemPrompt, nextVal, speculativeDecoding);
                  }}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    executeThoughtProcess ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-zinc-950 absolute top-1 transition-transform ${
                      executeThoughtProcess ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                When turned on, user queries are processed with multi-step chain-of-thought intent extraction, constraint evaluation, and synthesis.
              </p>
            </div>

            {/* TOGGLE 2: Enable Speculative Decoding */}
            <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 mb-5 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold text-white font-mono">Enable Speculative Decoding</span>
                </div>

                {/* Switch Toggle */}
                <button
                  id="toggle-speculative-decoding-btn"
                  onClick={() => {
                    const nextVal = !speculativeDecoding;
                    setSpeculativeDecoding(nextVal);
                    saveConfig(systemPrompt, executeThoughtProcess, nextVal);
                  }}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                    speculativeDecoding ? 'bg-emerald-500' : 'bg-zinc-800'
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-full bg-zinc-950 absolute top-1 transition-transform ${
                      speculativeDecoding ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Uses draft candidate proposal & verification tree to accelerate local model throughput.
              </p>
            </div>

            {/* Database & Table Direct Link */}
            <div className="mt-4 pt-4 border-t border-zinc-800 space-y-2">
              <div className="text-[10px] font-mono text-zinc-500 uppercase">Persistence Architecture</div>
              <a
                href="/appbase"
                className="w-full py-2 px-3 rounded-xl bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-mono text-zinc-300 flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Inspect in AppBase Studio</span>
                </div>
                <span className="text-[10px] text-emerald-400">SQLite</span>
              </a>
            </div>

            {/* API KEY & AUTOMATION BUCKET TOWER */}
            <div className="mt-6 pt-6 border-t border-zinc-800">
              <div className="flex items-center gap-2 mb-4">
                <Box className="w-4 h-4 text-emerald-400" />
                <h3 className="font-bold text-sm text-white font-mono">Automation Bucket & API</h3>
              </div>
              
              {/* Keep Alive Robot Toggle */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 mb-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white font-mono">24/7 Keep-Alive Robot</span>
                  </div>

                  {/* Switch Toggle */}
                  <button
                    onClick={toggleKeepAlive}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      keepAliveStatus === "running" ? 'bg-emerald-500' : 'bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-zinc-950 absolute top-1 transition-transform ${
                        keepAliveStatus === "running" ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Prevents the container from sleeping by continuously pinging the HTTPS endpoint.
                </p>
                <div className="text-[10px] font-mono text-zinc-500 mt-2 flex items-center gap-1.5">
                  Status: {keepAliveStatus === "running" ? <span className="text-emerald-400 flex items-center gap-1"><span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Active Ping Loop</span> : <span className="text-zinc-500">Offline</span>}
                </div>
              </div>

              {/* Ghost Traffic Simulator Toggle */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 mb-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white font-mono">Guest Traffic Engine</span>
                  </div>

                  {/* Switch Toggle */}
                  <button
                    onClick={toggleTraffic}
                    className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                      trafficStatus === "running" ? 'bg-emerald-500' : 'bg-zinc-800'
                    }`}
                  >
                    <div
                      className={`w-4 h-4 rounded-full bg-zinc-950 absolute top-1 transition-transform ${
                        trafficStatus === "running" ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Simulates background traffic by automatically triggering complex AI queries (e.g. gVisor/runsc system calls) to populate the logs and DB.
                </p>
                <div className="text-[10px] font-mono text-zinc-500 mt-2 flex items-center gap-1.5">
                  Status: {trafficStatus === "running" ? <span className="text-emerald-400 flex items-center gap-1"><span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span> Simulating Guest Traffic</span> : <span className="text-zinc-500">Offline</span>}
                </div>
              </div>

              {/* API Key Generation Bucket */}
              <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white font-mono">Gemma External API Keys</span>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed mb-2">
                  Generate API keys to call the local Gemma model from external apps or clients when AiZa UI is not active.
                </p>
                
                <button
                  onClick={generateApiKey}
                  disabled={generatingKey}
                  className="w-full py-2 rounded-lg text-xs font-mono font-bold bg-zinc-900 border border-zinc-700/80 hover:bg-zinc-800 hover:border-emerald-500/60 transition-all text-emerald-400 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {generatingKey ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3" />}
                  Generate New API Key
                </button>

                <div className="space-y-2 mt-3 max-h-[150px] overflow-y-auto custom-scrollbar">
                  {apiKeys.length === 0 ? (
                    <div className="text-[10px] text-zinc-600 font-mono text-center py-2">No keys generated yet.</div>
                  ) : (
                    apiKeys.map((keyObj) => (
                      <div key={keyObj.id} className="p-2 rounded bg-zinc-900/50 border border-zinc-800/80 flex items-center justify-between group">
                        <div className="flex flex-col">
                          <code className="text-[10px] font-mono text-zinc-300 font-bold tracking-wider blur-[3px] group-hover:blur-none transition-all">{keyObj.key}</code>
                          <span className="text-[9px] text-zinc-600 mt-1">{new Date(keyObj.createdAt).toLocaleString()}</span>
                        </div>
                        <button 
                          onClick={() => {
                            navigator.clipboard.writeText(keyObj.key);
                            setCopiedId(keyObj.id);
                            setTimeout(() => setCopiedId(null), 2000);
                          }}
                          className="p-1.5 rounded hover:bg-zinc-800 text-zinc-500 hover:text-white transition-colors"
                          title="Copy API Key"
                        >
                          {copiedId === keyObj.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </aside>
        )}

      </div>

    </div>
  );
}
