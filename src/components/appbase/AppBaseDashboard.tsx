import React, { useState, useEffect } from 'react';
import { Database, Terminal, Key, HardDrive, Zap, Cpu, Search, Plus, Trash2, X, RefreshCw, Layers, ShieldCheck, Eye, EyeOff, UploadCloud, Image as ImageIcon, Users, MessageSquareCode, Send, Sparkles, Binary, CheckCircle2, ShieldAlert, Box, Download, Check, FileCheck, Play } from 'lucide-react';

interface AppBaseDashboardProps {
  onBack?: () => void;
}

export default function AppBaseDashboard({ onBack }: AppBaseDashboardProps = {}) {
  const [activeTab, setActiveTab] = useState<'tables' | 'api' | 'sql' | 'auth' | 'storage' | 'modelsop' | 'functions' | 'ai'>('tables');
  const [tables, setTables] = useState<any[]>([]);
  const [activeTable, setActiveTable] = useState<string>('users');
  const [tableData, setTableData] = useState<any[]>([]);
  const [tableSchema, setTableSchema] = useState<any[]>([]);
  const [sqlQuery, setSqlQuery] = useState<string>('SELECT * FROM users LIMIT 10;');
  const [sqlResult, setSqlResult] = useState<any>(null);
  
  const [apiKeys, setApiKeys] = useState<any[]>([]);
  const [showKey, setShowKey] = useState<Record<string, boolean>>({});

  const [authProviders, setAuthProviders] = useState<any[]>([]);
  
  const [storageBuckets, setStorageBuckets] = useState<any[]>([]);
  const [newBucketName, setNewBucketName] = useState('');
  const [selectedBucket, setSelectedBucket] = useState<any | null>(null);
  const [bucketFiles, setBucketFiles] = useState<any[]>([]);
  const [newFileName, setNewFileName] = useState('');

  // ModelsOP state
  const [modelsList, setModelsList] = useState<any[]>([]);
  const [downloadingModel, setDownloadingModel] = useState<boolean>(false);
  const [modelDownloadSuccess, setModelDownloadSuccess] = useState<boolean>(false);
  
  const [edgeFunctions, setEdgeFunctions] = useState<any[]>([]);
  const [newFunctionName, setNewFunctionName] = useState('');

  const [aiTasks, setAiTasks] = useState<any[]>([]);
  const [aiTitle, setAiTitle] = useState('');
  const [aiInstruction, setAiInstruction] = useState('');

  // --- New Architecture: আসসালামু আলাইকুম Air-Gapped Python Token Engine Chat ---
  const [showSalamChat, setShowSalamChat] = useState<boolean>(false);
  const [salamInput, setSalamInput] = useState<string>('');
  const [salamLoading, setSalamLoading] = useState<boolean>(false);
  const [salamMessages, setSalamMessages] = useState<Array<{
    id: string;
    role: 'user' | 'model';
    text: string;
    tokens?: number[];
    tokenCount?: number;
    tableInserted?: string;
    timestamp: string;
  }>>([
    {
      id: 'init-1',
      role: 'model',
      text: 'ওয়া আলাইকুম আসসালাম! [Air-Gapped Context Engine Ready] All natural inputs will be tokenized by Python into discrete LLM context tokens and registered into the "tokenized_context_packages" SQLite table without transmitting text to external Gemini.',
      tokens: [1849, 4429, 39912, 1024, 7552, 9211],
      tokenCount: 6,
      tableInserted: 'tokenized_context_packages',
      timestamp: new Date().toLocaleTimeString()
    }
  ]);
  const [salamDbLogs, setSalamDbLogs] = useState<any[]>([]);

  useEffect(() => {
    fetchTables();
    fetchAuthProviders();
    fetchStorageBuckets();
    fetchModelsList();
    fetchEdgeFunctions();
    fetchAiTasks();
  }, []);

  const fetchModelsList = async () => {
    try {
      const res = await fetch('/api/admin/models');
      const data = await res.json();
      if (data.models) {
        setModelsList(data.models);
      }
    } catch (e) {
      console.error("Failed to fetch models", e);
    }
  };

  const handleDownloadGemma = async () => {
    setDownloadingModel(true);
    setModelDownloadSuccess(false);
    try {
      const res = await fetch('/api/admin/models/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modelName: 'gemma-4-e2b' })
      });
      const data = await res.json();
      if (data.success) {
        setModelDownloadSuccess(true);
        fetchModelsList();
        fetchTables();
      }
    } catch (e) {
      console.error("Download error", e);
    } finally {
      setDownloadingModel(false);
    }
  };

  const fetchSalamHistory = async () => {
    try {
      const res = await fetch('/api/salam/history');
      const data = await res.json();
      if (data.rows) {
        setSalamDbLogs(data.rows);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendSalamQuery = async () => {
    if (!salamInput.trim() || salamLoading) return;
    const userText = salamInput.trim();
    setSalamInput('');
    setSalamLoading(true);

    const userMsgId = 'usr-' + Date.now();
    setSalamMessages(prev => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        text: userText,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);

    try {
      const res = await fetch('/api/salam/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userText })
      });
      const data = await res.json();

      if (data.success) {
        // Update user message with tokenized metadata
        setSalamMessages(prev => prev.map(m => m.id === userMsgId ? {
          ...m,
          tokens: data.input_tokens,
          tokenCount: data.input_token_count,
          tableInserted: 'tokenized_context_packages'
        } : m));

        // Append decoded model output
        setSalamMessages(prev => [
          ...prev,
          {
            id: 'mod-' + Date.now(),
            role: 'model',
            text: data.output_natural,
            tokens: data.output_tokens,
            tokenCount: data.output_token_count,
            tableInserted: 'tokenized_context_packages',
            timestamp: new Date().toLocaleTimeString()
          }
        ]);

        // Refresh database tables list and logs
        fetchTables();
        fetchSalamHistory();
      } else {
        setSalamMessages(prev => [
          ...prev,
          {
            id: 'err-' + Date.now(),
            role: 'model',
            text: data.error || 'Failed to process token query.',
            timestamp: new Date().toLocaleTimeString()
          }
        ]);
      }
    } catch (err: any) {
      setSalamMessages(prev => [
        ...prev,
        {
          id: 'err-' + Date.now(),
          role: 'model',
          text: 'Execution error: ' + (err.message || 'Server error'),
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
    } finally {
      setSalamLoading(false);
    }
  };

  const fetchAuthProviders = async () => {
    try {
      const res = await fetch('/api/admin/auth_providers');
      const data = await res.json();
      setAuthProviders(data);
    } catch(e) { console.error(e) }
  };

  const fetchStorageBuckets = async () => {
    try {
      const res = await fetch('/api/admin/storage_buckets');
      setStorageBuckets(await res.json());
    } catch(e) {}
  };

  const createBucket = async () => {
    if(!newBucketName.trim()) return;
    try {
      await fetch('/api/admin/storage_buckets', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name: newBucketName, isPublic: true })
      });
      setNewBucketName('');
      fetchStorageBuckets();
    } catch(e) {}
  };

  const selectBucket = async (bucket: any) => {
    setSelectedBucket(bucket);
    try {
      const res = await fetch(`/api/admin/storage_buckets/${bucket.id}/files`);
      if (res.ok) setBucketFiles(await res.json());
    } catch(e) {}
  };

  const uploadFileMock = async () => {
    if(!selectedBucket) return;
    try {
      const fakeName = 'file_' + Math.floor(Math.random() * 1000) + '.png';
      await fetch(`/api/admin/storage_buckets/${selectedBucket.id}/files`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name: fakeName, size: Math.floor(Math.random() * 5000000) + 1024, type: 'image/png' })
      });
      selectBucket(selectedBucket);
    } catch(e) {}
  };

  const fetchEdgeFunctions = async () => {
    try {
      const res = await fetch('/api/admin/edge_functions');
      setEdgeFunctions(await res.json());
    } catch(e) {}
  };

  const createFunction = async () => {
    if(!newFunctionName.trim()) return;
    try {
      await fetch('/api/admin/edge_functions', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ name: newFunctionName, code: 'res.json({ message: "Hello" });' })
      });
      setNewFunctionName('');
      fetchEdgeFunctions();
    } catch(e) {}
  };

  const fetchAiTasks = async () => {
    try {
      const res = await fetch('/api/ai_tasks');
      setAiTasks(await res.json());
    } catch(e) {}
  };

  const createAiTask = async () => {
    if (!aiTitle.trim() || !aiInstruction.trim()) return;
    try {
      await fetch('/api/ai_tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: aiTitle, instruction: aiInstruction })
      });
      setAiTitle('');
      setAiInstruction('');
      fetchAiTasks();
    } catch (e) {}
  };

  useEffect(() => {
    if (activeTable && activeTab === 'tables') {
      fetchTableSchema(activeTable);
      fetchTableData(activeTable);
    }
    if (activeTab === 'api') {
      fetchApiKeys();
    }
  }, [activeTable, activeTab]);

  const fetchApiKeys = async () => {
     try {
         const res = await fetch('/api/admin/keys');
         const data = await res.json();
         if (data.keys) setApiKeys(data.keys);
     } catch (e) { console.error(e); }
  };

  const generateApiKey = async () => {
     try {
         await fetch('/api/admin/keys', {
             method: 'POST',
             headers: { 'Content-Type': 'application/json' },
             body: JSON.stringify({ name: 'Service Role ' + Math.floor(Math.random() * 1000) })
         });
         fetchApiKeys();
     } catch (e) { console.error(e); }
  };

  const fetchTables = async () => {
    try {
      const res = await fetch('/api/admin/tables');
      const data = await res.json();
      if (data.tables) setTables(data.tables);
    } catch (e) { console.error(e); }
  };

  const fetchTableSchema = async (name: string) => {
    try {
      const res = await fetch(`/api/admin/tables/${name}/schema`);
      const data = await res.json();
      if (data.schema) setTableSchema(data.schema);
    } catch (e) { console.error(e); }
  };

  const fetchTableData = async (name: string) => {
    try {
      const res = await fetch(`/api/admin/sql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: `SELECT * FROM ${name} LIMIT 100` })
      });
      const data = await res.json();
      if (data.rows) setTableData(data.rows);
    } catch (e) { console.error(e); }
  };

  const executeSql = async () => {
    try {
      const res = await fetch(`/api/admin/sql`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: sqlQuery })
      });
      const data = await res.json();
      setSqlResult(data);
    } catch (e: any) { 
        setSqlResult({ error: e.message }); 
    }
  };

  return (
    <div className="w-screen h-[100dvh] bg-zinc-950 text-zinc-300 font-sans flex flex-col pt-0">
      {/* Top Navbar */}
      <header className="h-14 border-b border-zinc-800 bg-zinc-950 flex items-center px-4 shrink-0 justify-between">
        <div className="flex items-center gap-3">
            {onBack && (
              <button
                onClick={onBack}
                className="w-8 h-8 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Return to IDE"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <Layers className="w-5 h-5 text-emerald-500" />
            <span className="font-bold text-white tracking-wide">AppBase <span className="text-emerald-500">Studio</span></span>
            <span className="ml-2 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-950 text-emerald-400 border border-emerald-800/40">Air-Gapped Context Engine</span>
        </div>
        
        <div className="flex items-center gap-3">
            {/* aiZa AI Neural Architecture Button */}
            <a 
              id="aiza-app-trigger"
              href="/aiza"
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition-all bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-lg shadow-emerald-950/60 cursor-pointer"
              title="Open full page aiZa Neural AI Chat Application"
            >
              <Sparkles className="w-4 h-4 text-zinc-950" />
              <span>aiZa</span>
              <span className="px-1.5 py-0.2 rounded bg-zinc-950/30 text-[9px] text-zinc-900 font-mono font-extrabold">FULL APP</span>
            </a>

            {/* আসসালামু আলাইকুম Button */}
            <button 
              id="salam-chat-trigger"
              onClick={() => {
                setShowSalamChat(true);
                fetchSalamHistory();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all bg-zinc-900 hover:bg-zinc-800 text-emerald-400 border border-zinc-800 hover:border-emerald-500/40 cursor-pointer"
              title="Open Air-Gapped Python Token Engine & LLM Context Synchronizer"
            >
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
              <span>আসসালামু আলাইকুম</span>
              <span className="px-1.5 py-0.2 rounded bg-emerald-900/60 text-[9px] text-emerald-300 font-mono">TOKEN PY</span>
            </button>

            <a 
              href="/"
              className="text-zinc-400 hover:text-white px-3 py-1.5 text-sm rounded bg-zinc-900 border border-zinc-800 transition-colors"
            >
              Exit Dashboard
            </a>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar */}
        <aside className="w-64 bg-zinc-950 border-r border-zinc-800 flex flex-col shrink-0 overflow-y-auto custom-scrollbar">
          <div className="p-4 flex flex-col gap-1">
            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-2">Project Overview</div>
            
            <button onClick={() => setActiveTab('tables')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'tables' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Database className="w-4 h-4" /> Table Editor
            </button>
            <button onClick={() => setActiveTab('sql')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'sql' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Terminal className="w-4 h-4" /> SQL Editor
            </button>
            <button onClick={() => setActiveTab('api')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'api' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Key className="w-4 h-4" /> API Settings
            </button>

            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-6">Building</div>
            
            <button onClick={() => setActiveTab('auth')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'auth' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Users className="w-4 h-4" /> Authentication
            </button>
            <button onClick={() => setActiveTab('storage')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'storage' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <HardDrive className="w-4 h-4" /> Storage
            </button>
            <button 
              id="modelsop-sidebar-btn"
              onClick={() => {
                setActiveTab('modelsop');
                fetchModelsList();
              }} 
              className={`flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'modelsop' ? 'bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}
            >
               <div className="flex items-center gap-3">
                 <Box className="w-4 h-4 text-emerald-400" /> 
                 <span>modelsOP</span>
               </div>
               <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-950 text-emerald-300 border border-emerald-800/40">GGUF</span>
            </button>
            <button onClick={() => setActiveTab('functions')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all ${activeTab === 'functions' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Zap className="w-4 h-4" /> Edge Functions
            </button>

            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-6">AI Agents</div>
            
            <a 
               href="/aiza" 
               className="flex items-center justify-between px-3 py-2 rounded-md text-sm transition-all bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-900/50"
            >
               <div className="flex items-center gap-3">
                 <Sparkles className="w-4 h-4 text-emerald-400" />
                 <span className="font-bold">aiZa Neural App</span>
               </div>
               <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500 text-zinc-950 font-extrabold">OPEN</span>
            </a>

            <button onClick={() => setActiveTab('ai')} className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all mt-1 ${activeTab === 'ai' ? 'bg-emerald-500/10 text-emerald-400 font-medium' : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'}`}>
               <Cpu className="w-4 h-4" /> Autonomous Executions
            </button>

            <div className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-2 mt-6 flex items-center justify-between">
                DATABASE TABLES
                <button className="hover:text-emerald-400"><Plus className="w-3.5 h-3.5"/></button>
            </div>
            <div className="flex flex-col gap-0.5">
                {tables.map(t => (
                    <button 
                       key={t.name}
                       onClick={() => { setActiveTab('tables'); setActiveTable(t.name); }}
                       className={`flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-all ${activeTable === t.name && activeTab === 'tables' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}
                    >
                       <Database className="w-3.5 h-3.5 opacity-50" /> {t.name}
                    </button>
                ))}
            </div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 bg-zinc-950 overflow-y-auto relative flex flex-col min-w-0">
          
          {activeTab === 'tables' && (
            <div className="flex-1 flex flex-col relative h-full">
               <div className="h-12 border-b border-zinc-800 flex items-center px-4 justify-between bg-zinc-900/50">
                  <div className="font-mono text-sm font-bold">{activeTable}</div>
                  <div className="flex gap-2">
                     <button className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 rounded text-xs transition-colors flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Insert row</button>
                  </div>
               </div>
               <div className="flex-1 overflow-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse min-w-max">
                     <thead className="bg-zinc-900/80 sticky top-0 backdrop-blur-md z-10 font-mono text-[11px] text-zinc-400">
                        <tr>
                          {tableSchema.map(col => (
                              <th key={col.name} className="py-2.5 px-4 font-normal border-b border-zinc-800 border-r border-zinc-800/50 truncate max-w-[200px]">
                                {col.name} <span className="opacity-50 ml-1">{col.type}</span>
                              </th>
                          ))}
                        </tr>
                     </thead>
                     <tbody className="text-xs font-mono text-zinc-300">
                        {tableData.length === 0 ? (
                            <tr><td colSpan={tableSchema.length} className="py-8 text-center text-zinc-600">This table is empty</td></tr>
                        ) : (
                            tableData.map((row, i) => (
                                <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-900/40">
                                   {tableSchema.map(col => (
                                      <td key={col.name} className="py-2 px-4 border-r border-zinc-800/50 truncate max-w-[250px] whitespace-nowrap overflow-hidden">
                                         {row[col.name] !== null ? String(row[col.name]) : <span className="text-zinc-600 italic">NULL</span>}
                                      </td>
                                   ))}
                                </tr>
                            ))
                        )}
                     </tbody>
                  </table>
               </div>
            </div>
          )}

          {activeTab === 'sql' && (
            <div className="flex-1 flex flex-col p-4 gap-4 h-full">
                <div className="flex flex-col gap-2 h-1/3">
                   <div className="flex justify-between items-center">
                       <h2 className="text-xl font-bold">SQL Editor</h2>
                       <button onClick={executeSql} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-1.5 rounded-md text-sm transition-colors active:scale-95 flex items-center gap-2 shadow-lg shadow-emerald-900/20">
                          <Zap className="w-4 h-4" /> Run Query
                       </button>
                   </div>
                   <textarea 
                     className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg p-4 font-mono text-sm text-zinc-300 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 outline-none resize-none custom-scrollbar"
                     value={sqlQuery}
                     onChange={(e) => setSqlQuery(e.target.value)}
                     placeholder="SELECT * FROM users;"
                   />
                </div>
                <div className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg overflow-hidden flex flex-col">
                   <div className="bg-zinc-950 px-4 py-2 border-b border-zinc-800 text-xs font-mono text-zinc-400 flex items-center justify-between">
                       RESULTS
                   </div>
                   <div className="flex-1 overflow-auto custom-scrollbar p-0">
                      {sqlResult?.error ? (
                          <div className="text-red-400 font-mono text-sm p-4 bg-red-950/20">{sqlResult.error}</div>
                      ) : sqlResult?.rows && sqlResult.rows.length > 0 ? (
                          <table className="w-full text-left border-collapse">
                             <thead className="bg-zinc-950 sticky top-0 font-mono text-[11px] text-zinc-500">
                                <tr>
                                  {Object.keys(sqlResult.rows[0]).map(key => (
                                      <th key={key} className="py-2.5 px-4 font-normal border-b border-zinc-800">{key}</th>
                                  ))}
                                </tr>
                             </thead>
                             <tbody className="text-xs font-mono text-zinc-300">
                                {sqlResult.rows.map((row: any, i: number) => (
                                    <tr key={i} className="border-b border-zinc-800/50 hover:bg-zinc-800/40">
                                       {Object.values(row).map((val: any, j: number) => (
                                          <td key={j} className="py-2 px-4 whitespace-nowrap">{String(val)}</td>
                                       ))}
                                    </tr>
                                ))}
                             </tbody>
                          </table>
                      ) : sqlResult?.result ? (
                          <div className="p-4 text-emerald-400 font-mono text-sm">Query executed successfully. Rows modified: {sqlResult.result.changes}</div>
                      ) : (
                          <div className="p-4 text-zinc-600 text-sm">Run a query to see results.</div>
                      )}
                   </div>
                </div>
            </div>
          )}

          {activeTab === 'api' && (
             <div className="p-8 max-w-4xl max-h-full overflow-y-auto w-full">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">Project API Keys</h2>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full text-xs font-mono">
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Rate Limiting & Dynamic SQL Injection Protection Active
                    </div>
                 </div>

                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden mb-8 shadow-xl shadow-black/20">
                    <div className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-900/50">
                        <span className="font-medium text-sm">Active Secret Roles</span>
                        <button onClick={generateApiKey} className="flex items-center gap-2 border border-zinc-700 bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 rounded-md text-sm transition-colors active:scale-95"><Plus className="w-4 h-4"/> Generate new key</button>
                    </div>
                    <table className="w-full text-left">
                       <thead className="bg-zinc-950 text-[11px] text-zinc-500 font-mono">
                          <tr><th className="p-4 font-normal">NAME</th><th className="p-4 font-normal">TOKEN</th><th className="p-4 font-normal text-right">CREATED</th></tr>
                       </thead>
                       <tbody className="text-sm">
                          {apiKeys.length === 0 && (
                              <tr><td colSpan={3} className="p-8 text-center text-zinc-500 text-sm">No API keys generated.</td></tr>
                          )}
                          {apiKeys.map(k => (
                          <tr key={k.id} className="border-t border-zinc-800 hover:bg-zinc-800/20 transition-colors">
                            <td className="p-4 flex items-center gap-3"><Key className="w-4 h-4 text-emerald-500"/> {k.name}</td>
                            <td className="p-4 font-mono text-emerald-400">
                                <div className="flex items-center gap-3">
                                   <span className="truncate max-w-[200px]">{showKey[k.id] ? k.key : 'ab-••••••••••••••••••••••••'}</span>
                                   <button onClick={() => setShowKey(prev => ({...prev, [k.id]: !prev[k.id]}))} className="text-zinc-500 hover:text-emerald-400 transition-colors">
                                       {showKey[k.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                   </button>
                                </div>
                            </td>
                            <td className="p-4 text-right text-zinc-500 font-mono text-[11px]">{new Date(k.createdAt).toLocaleDateString()}</td>
                          </tr>
                          ))}
                       </tbody>
                    </table>
                 </div>

                 <h3 className="text-lg font-bold mb-4">Connecting to your database</h3>
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl shadow-black/20">
                    <div className="bg-zinc-950 px-4 py-3 flex gap-2 border-b border-zinc-800">
                       <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                       <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                       <div className="w-3 h-3 rounded-full bg-emerald-500/50"></div>
                       <span className="ml-4 font-mono text-[11px] text-zinc-500 mt-0.5">REST API Request (/v1)</span>
                    </div>
                    <div className="p-6 font-mono text-sm leading-relaxed overflow-x-auto text-zinc-300">
<pre><code><span className="text-zinc-500">// Example secure code to fetch data from a table</span>
<span className="text-pink-400">const</span> response = <span className="text-blue-400">await</span> fetch(<span className="text-yellow-300">`https://appbase.local/api/v1/users`</span>, {'{'}
  headers: {'{'}
    <span className="text-yellow-300">'Authorization'</span>: <span className="text-emerald-400">`Bearer ${'{'}{apiKeys[0]?.key || 'ab-YOUR_DYNAMIC_KEY_HERE'}{'}'}`</span>
  {'}'}
{'}'});

<span className="text-pink-400">const</span> {"{"} data {"}"} = <span className="text-blue-400">await</span> response.json();
console.log(data);</code></pre>
                    </div>
                 </div>
             </div>
          )}

          {activeTab === 'auth' && (
              <div className="p-8 max-w-4xl w-full">
                 <h2 className="text-2xl font-bold mb-2">Authentication Providers</h2>
                 <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-2xl">Secure user sign-ins with built-in OAuth flows and email password verification.</p>
                 
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl shadow-black/20">
                     <table className="w-full text-left">
                       <thead className="bg-zinc-950 text-[11px] text-zinc-500 font-mono tracking-wider">
                          <tr><th className="p-4 font-normal">PROVIDER</th><th className="p-4 font-normal">STATUS</th><th className="p-4 font-normal text-right">ACTION</th></tr>
                       </thead>
                       <tbody className="text-sm">
                           {authProviders.length === 0 && (
                               <tr>
                                  <td className="p-4 font-medium flex items-center gap-3">Email & Password</td>
                                  <td className="p-4"><span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-xs rounded-full border border-emerald-500/20">Enabled</span></td>
                                  <td className="p-4 text-right"><button className="text-xs border border-zinc-700 bg-zinc-800 px-3 py-1 rounded text-zinc-300">Disable</button></td>
                               </tr>
                           )}
                           {authProviders.map(p => (
                               <tr key={p.id} className="border-t border-zinc-800">
                                   <td className="p-4 font-medium">{p.name}</td>
                                   <td className="p-4">
                                       {p.enabled === 1 ? <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-xs rounded-full border border-emerald-500/20">Enabled</span> : <span className="px-2 py-0.5 bg-zinc-800 text-zinc-400 text-xs rounded-full border border-zinc-700">Disabled</span>}
                                   </td>
                                   <td className="p-4 text-right">
                                       <button className="text-xs border border-zinc-700 bg-zinc-800 px-3 py-1 rounded text-zinc-300 hover:bg-zinc-700 transition">Configure</button>
                                   </td>
                               </tr>
                           ))}
                       </tbody>
                     </table>
                 </div>
              </div>
          )}

          {activeTab === 'storage' && (
              <div className="p-8 max-w-4xl w-full">
                 <h2 className="text-2xl font-bold mb-2">Object Storage & Media</h2>
                 <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-2xl">Visual media buckets with fast edge delivery and image processing. Manage your files dynamically.</p>
                 
                 <div className="flex gap-4 mb-8">
                    <input value={newBucketName} onChange={e => setNewBucketName(e.target.value)} type="text" placeholder="Bucket name (e.g. avatars)" className="bg-zinc-900 border border-zinc-800 px-4 py-2 rounded flex-1 outline-none text-sm focus:border-emerald-500" />
                    <button onClick={createBucket} className="bg-emerald-600 hover:bg-emerald-500 px-4 py-2 rounded text-sm text-white font-medium flex items-center gap-2"><Plus className="w-4 h-4" /> Create Bucket</button>
                 </div>

                 <div className="grid grid-cols-4 gap-6">
                     <div className="col-span-1 border-r border-zinc-800 pr-6">
                         <div className="font-bold mb-4 flex items-center justify-between text-sm text-zinc-400">Buckets</div>
                         <div className="flex flex-col gap-1">
                             {storageBuckets.length === 0 && <span className="text-zinc-600 text-xs italic">No buckets</span>}
                             {storageBuckets.map(b => (
                                 <button key={b.id} onClick={() => selectBucket(b)} className={`flex items-center gap-2 w-full text-left px-3 py-2 rounded text-sm transition-colors ${selectedBucket?.id === b.id ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:bg-zinc-900'}`}>
                                     <HardDrive className={`w-4 h-4 ${selectedBucket?.id === b.id ? 'text-emerald-500' : ''}`} /> 
                                     <span className="truncate">{b.name}</span>
                                 </button>
                             ))}
                         </div>
                     </div>
                     <div className="col-span-3 flex flex-col min-h-[400px]">
                         {!selectedBucket ? (
                             <div className="flex-1 border border-zinc-800 border-dashed rounded-xl flex items-center justify-center text-zinc-600 text-sm">Select a bucket to view files</div>
                         ) : (
                             <>
                                 <div className="flex justify-between items-center mb-4">
                                     <h3 className="font-bold">{selectedBucket.name}</h3>
                                     <button onClick={uploadFileMock} className="bg-zinc-800 hover:bg-zinc-700 px-3 py-1.5 text-xs rounded border border-zinc-700 flex items-center gap-2"><UploadCloud className="w-3.5 h-3.5" /> Upload Mock File</button>
                                 </div>
                                 <div className="grid grid-cols-4 gap-4">
                                     {bucketFiles.map(f => (
                                         <div key={f.id} className="aspect-square bg-zinc-900 rounded-lg overflow-hidden border border-zinc-800 relative group flex flex-col cursor-pointer shadow-xl shadow-black/20">
                                            <div className="flex-1 flex items-center justify-center bg-zinc-950">
                                                <ImageIcon className="w-8 h-8 text-zinc-700" />
                                            </div>
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent p-2 flex flex-col justify-end">
                                               <span className="text-xs font-mono text-emerald-400 truncate w-full">{f.name}</span>
                                               <span className="text-[10px] text-zinc-500">{Math.round(f.size/1024)} KB</span>
                                            </div>
                                         </div>
                                     ))}
                                     {bucketFiles.length === 0 && (
                                         <div className="col-span-4 text-center py-12 text-zinc-600 text-sm border border-zinc-800 border-dashed rounded-lg">Bucket is empty</div>
                                     )}
                                 </div>
                             </>
                         )}
                     </div>
                 </div>
              </div>
          )}

          {activeTab === 'modelsop' && (
              <div className="p-8 max-w-5xl w-full">
                 <div className="flex items-center justify-between mb-2">
                   <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                       <Box className="w-5 h-5 text-emerald-400" />
                     </div>
                     <div>
                       <div className="flex items-center gap-2.5">
                         <h2 className="text-2xl font-bold text-white tracking-wide">modelsOP</h2>
                         <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                           GGUF Local Runtime
                         </span>
                       </div>
                       <p className="text-zinc-400 text-sm mt-0.5">
                         Local quantized neural weights storage and native execution engine for edge deployment.
                       </p>
                     </div>
                   </div>

                   <button
                     onClick={fetchModelsList}
                     className="px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors border border-zinc-800 flex items-center gap-1.5 cursor-pointer"
                   >
                     <RefreshCw className="w-3.5 h-3.5 text-emerald-400" /> Refresh Registry
                   </button>
                 </div>

                 {/* Download Model Action Card */}
                 <div className="mt-8 bg-zinc-900/90 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl shadow-emerald-950/30 relative overflow-hidden">
                   <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

                   <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                     <div className="space-y-2">
                       <div className="flex items-center gap-2">
                         <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-md border border-emerald-800/40">
                           OFFICIAL GGUF WEIGHTS
                         </span>
                         <span className="text-xs text-zinc-500 font-mono">Quantization: Q4_K_M (1.56 GB)</span>
                       </div>
                       <h3 className="text-lg font-bold text-white tracking-wide">
                         Gemma 4 E2b GGUF Model (Gemma 2 2B IT)
                       </h3>
                       <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                         High-efficiency compact LLM weights engineered for ultra-low latency CPU/GPU local execution, high throughput, and privacy-first edge inference.
                       </p>
                     </div>

                     <div className="flex flex-col items-end gap-2 shrink-0">
                       <button
                         id="download-gemma-btn"
                         onClick={handleDownloadGemma}
                         disabled={downloadingModel}
                         className="px-5 py-3 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer shadow-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-emerald-950/40 disabled:opacity-50"
                       >
                         {downloadingModel ? (
                           <>
                             <div className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin"></div>
                             <span>Verifying Model...</span>
                           </>
                         ) : (
                           <>
                             <Download className="w-4 h-4" />
                             <span>Gemma 4 E2b GGUF Model</span>
                           </>
                         )}
                       </button>

                       {modelDownloadSuccess && (
                         <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono animate-in fade-in">
                           <Check className="w-3.5 h-3.5" /> Model Downloaded & Registered
                         </div>
                       )}
                     </div>
                   </div>
                 </div>

                 {/* Downloaded Models Registry Table */}
                 <div className="mt-8">
                   <div className="flex items-center justify-between mb-3">
                     <h4 className="text-sm font-bold text-zinc-300 uppercase tracking-wider font-mono">
                       Local Model Files on Disk (/models)
                     </h4>
                     <span className="text-xs text-zinc-500 font-mono">
                       {modelsList.length} Model File Registered
                     </span>
                   </div>

                   <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden shadow-xl">
                     <table className="w-full text-left">
                       <thead className="bg-zinc-950 text-[11px] text-zinc-500 font-mono tracking-wider">
                         <tr>
                           <th className="p-4 font-normal">MODEL NAME</th>
                           <th className="p-4 font-normal">FILENAME</th>
                           <th className="p-4 font-normal">FORMAT</th>
                           <th className="p-4 font-normal">QUANT</th>
                           <th className="p-4 font-normal">FILE SIZE</th>
                           <th className="p-4 font-normal">STATUS</th>
                           <th className="p-4 font-normal text-right">ACTION</th>
                         </tr>
                       </thead>
                       <tbody className="text-xs font-mono">
                         {modelsList.length === 0 ? (
                           <tr>
                             <td colSpan={7} className="p-8 text-center text-zinc-500">
                               No models downloaded yet. Click the download button above to retrieve the Gemma GGUF model.
                             </td>
                           </tr>
                         ) : (
                           modelsList.map((m) => (
                             <tr key={m.id} className="border-t border-zinc-800/80 hover:bg-zinc-800/30 transition-colors">
                               <td className="p-4 font-bold text-white font-sans flex items-center gap-2">
                                 <FileCheck className="w-4 h-4 text-emerald-400" />
                                 <span>{m.name}</span>
                               </td>
                               <td className="p-4 text-emerald-400">{m.filename}</td>
                               <td className="p-4"><span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 text-[10px]">{m.format}</span></td>
                               <td className="p-4 text-zinc-300">{m.quantization}</td>
                               <td className="p-4 text-emerald-300 font-bold">{m.size_formatted || (m.size_bytes ? (m.size_bytes / (1024*1024*1024)).toFixed(2) + ' GB' : '1.56 GB')}</td>
                               <td className="p-4">
                                 <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] rounded-full border border-emerald-500/30 flex items-center gap-1 w-fit">
                                   <CheckCircle2 className="w-3 h-3" /> Ready on Disk
                                 </span>
                               </td>
                               <td className="p-4 text-right">
                                 <button
                                   onClick={() => {
                                     setActiveTab('tables');
                                     setActiveTable('models_registry');
                                     fetchTables();
                                     fetchTableData('models_registry');
                                   }}
                                   className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-xs transition font-mono border border-zinc-700 cursor-pointer"
                                 >
                                   Inspect in DB
                                 </button>
                               </td>
                             </tr>
                           ))
                         )}
                       </tbody>
                     </table>
                   </div>
                 </div>

              </div>
          )}

          {activeTab === 'functions' && (
              <div className="p-8 max-w-4xl w-full">
                 <h2 className="text-2xl font-bold mb-2">Edge Functions</h2>
                 <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-2xl">Deploy server-side logic that works seamlessly with your database via raw JS injection.</p>

                 <div className="flex items-center gap-4 mb-6">
                    <input value={newFunctionName} onChange={e => setNewFunctionName(e.target.value)} type="text" placeholder="Function name (e.g. process-payment)" className="bg-zinc-900 border border-zinc-800 px-4 py-2.5 rounded-lg flex-1 focus:border-emerald-500/50 focus:outline-none focus:ring-1 focus:ring-emerald-500/50" />
                    <button onClick={createFunction} className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-lg text-sm transition-colors active:scale-95 flex items-center gap-2">
                       <Plus className="w-4 h-4" /> Deploy a function
                    </button>
                 </div>

                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                     <table className="w-full text-left">
                       <thead className="bg-zinc-950 text-[11px] text-zinc-500 font-mono tracking-wider">
                          <tr><th className="p-4 font-normal">NAME</th><th className="p-4 font-normal">STATUS</th><th className="p-4 font-normal">CREATED AT</th></tr>
                       </thead>
                       <tbody className="text-sm">
                           {edgeFunctions.length === 0 && (
                               <tr><td colSpan={3} className="p-8 text-center text-zinc-500 text-sm">No edge functions deployed yet.</td></tr>
                           )}
                           {edgeFunctions.map(fn => (
                               <tr key={fn.id} className="border-t border-zinc-800">
                                   <td className="p-4 font-mono text-emerald-400">{fn.name}</td>
                                   <td className="p-4"><span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 text-xs rounded-full border border-emerald-500/20">{fn.status}</span></td>
                                   <td className="p-4 text-zinc-500 font-mono text-xs">{new Date(fn.createdAt).toLocaleDateString()}</td>
                               </tr>
                           ))}
                       </tbody>
                     </table>
                 </div>
              </div>
          )}

          {activeTab === 'ai' && (
              <div className="p-8 max-w-4xl w-full">
                 <h2 className="text-2xl font-bold mb-2 text-emerald-400 flex items-center gap-3"><Cpu className="w-6 h-6"/> AI Autonomous Execution</h2>
                 <p className="text-zinc-400 text-sm mb-8 leading-relaxed max-w-2xl">Provide instructions to the AI agent to learn from logic, execute operations, or process data autonomously.</p>

                 <div className="bg-zinc-900 border border-emerald-900/30 rounded-xl p-6 mb-8 w-full mx-auto relative overflow-hidden shadow-2xl shadow-emerald-900/10">
                     <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl"></div>
                     <h3 className="text-lg font-bold mb-4">Create New Execution Task</h3>
                     
                     <div className="space-y-4 relative z-10">
                         <div>
                            <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Task Title <span className="text-red-400">*</span></label>
                            <input value={aiTitle} onChange={e => setAiTitle(e.target.value)} type="text" placeholder="e.g. Data classification" className="w-full bg-zinc-950 border border-zinc-800 px-4 py-2.5 rounded-lg focus:border-emerald-500/50 focus:outline-none text-sm" />
                         </div>
                         <div>
                            <label className="text-xs font-medium text-zinc-400 mb-1.5 block">Execution Logic & Instructions <span className="text-red-400">*</span></label>
                            <textarea value={aiInstruction} onChange={e => setAiInstruction(e.target.value)} placeholder="Provide contextual instructions, logical rules, or data for the AI to process..." className="w-full h-24 bg-zinc-950 border border-zinc-800 px-4 py-3 rounded-lg focus:border-emerald-500/50 focus:outline-none resize-none custom-scrollbar text-sm font-mono"></textarea>
                         </div>
                         <div className="flex justify-end pt-2">
                             <button onClick={createAiTask} className="bg-emerald-600/20 text-emerald-500 border border-emerald-500/30 hover:bg-emerald-600/30 hover:text-emerald-400 px-5 py-2.5 rounded-lg text-sm font-bold transition-all flex items-center gap-2">
                                <Plus className="w-4 h-4"/> Queue Execution
                             </button>
                         </div>
                     </div>
                 </div>

                 <div className="flex justify-between items-center mb-4">
                     <h3 className="font-bold text-lg">Execution History</h3>
                     <button onClick={fetchAiTasks} className="flex items-center gap-2 text-xs font-mono bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 px-3 py-1.5 rounded transition-colors text-zinc-400"><RefreshCw className="w-3.5 h-3.5"/> Refresh</button>
                 </div>
                 
                 <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
                     <table className="w-full text-left">
                       <thead className="bg-zinc-950 text-[11px] text-zinc-500 font-mono tracking-wider">
                          <tr><th className="p-4 font-normal">TASK</th><th className="p-4 font-normal">STATUS</th><th className="p-4 font-normal">CREATED AT</th></tr>
                       </thead>
                       <tbody className="text-sm">
                           {aiTasks.length === 0 && (
                               <tr><td colSpan={3} className="p-8 text-center text-zinc-500 text-sm">No tasks in queue.</td></tr>
                           )}
                           {aiTasks.map(task => (
                               <tr key={task.id} className="border-t border-zinc-800">
                                   <td className="p-4 font-medium">{task.title}</td>
                                   <td className="p-4"><span className="px-2 py-0.5 bg-zinc-800 text-zinc-300 text-xs rounded border border-zinc-700">{task.status}</span></td>
                                   <td className="p-4 text-zinc-500 font-mono text-xs">{new Date(task.createdAt).toLocaleDateString()}</td>
                               </tr>
                           ))}
                       </tbody>
                     </table>
                 </div>
               </div>
          )}

        </main>
      </div>

      {/* --- NEW ARCHITECTURE: আসসালামু আলাইকুম Air-Gapped Python Token Engine Chat Modal --- */}
      {showSalamChat && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-zinc-950 border border-emerald-500/40 rounded-2xl w-full max-w-4xl h-[88vh] flex flex-col overflow-hidden shadow-2xl shadow-emerald-950/60 font-sans">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-zinc-800/80 bg-zinc-900/90 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-950 border border-emerald-500/30 flex items-center justify-center">
                  <Binary className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-bold text-white tracking-wide">আসসালামু আলাইকুম — Python Token Engine</h2>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Gemini LLM Bypassed
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Converts Natural Language ➔ LLM Tokens ➔ Stores in <code className="text-emerald-400 font-mono">tokenized_context_packages</code> ➔ Decodes back to Plain Text
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setActiveTab('tables');
                    setActiveTable('tokenized_context_packages');
                    setShowSalamChat(false);
                    fetchTables();
                    fetchTableData('tokenized_context_packages');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-mono bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors border border-zinc-700 flex items-center gap-1.5 cursor-pointer"
                  title="View in Table Editor"
                >
                  <Database className="w-3.5 h-3.5 text-emerald-400" /> Inspect Table
                </button>
                <button
                  onClick={() => setShowSalamChat(false)}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Architecture Banner */}
            <div className="bg-emerald-950/30 border-b border-emerald-900/30 px-6 py-2 flex items-center justify-between text-xs text-emerald-300 font-mono shrink-0">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Python BPE Tokenizer Active</span>
                <span className="flex items-center gap-1"><Database className="w-3.5 h-3.5 text-emerald-400" /> Auto-sync with SQLite</span>
                <span className="flex items-center gap-1"><ShieldAlert className="w-3.5 h-3.5 text-emerald-400" /> Zero External Gemini Read</span>
              </div>
              <span className="text-[11px] text-zinc-400">Context Window Package: <strong className="text-emerald-400 font-semibold">Active</strong></span>
            </div>

            {/* Chat Body & Live Token Inspector Split */}
            <div className="flex-1 flex overflow-hidden">
              {/* Left Column: Chat Window (Natural Language for User) */}
              <div className="flex-1 flex flex-col border-r border-zinc-800/80 bg-zinc-950/60 overflow-hidden">
                <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                  {salamMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] text-zinc-500 font-mono">
                        <span>{msg.role === 'user' ? 'YOU (Natural Language)' : 'PYTHON ENGINE ➔ MODEL'}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      
                      <div
                        className={`max-w-[85%] rounded-xl p-3.5 text-sm leading-relaxed ${
                          msg.role === 'user'
                            ? 'bg-emerald-900/40 text-emerald-100 border border-emerald-700/40 rounded-tr-none'
                            : 'bg-zinc-900/90 text-zinc-200 border border-zinc-800 rounded-tl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>

                        {/* Token Metadata Badge */}
                        {msg.tokenCount !== undefined && (
                          <div className="mt-2.5 pt-2 border-t border-zinc-700/40 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                            <span className="flex items-center gap-1 text-emerald-400">
                              <Binary className="w-3 h-3" /> {msg.tokenCount} Tokens
                            </span>
                            <span className="text-[10px] text-zinc-500">
                              Table: {msg.tableInserted || 'tokenized_context_packages'}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {salamLoading && (
                    <div className="flex items-center gap-3 p-3 text-xs text-zinc-400 font-mono bg-zinc-900/60 rounded-xl border border-zinc-800 max-w-[70%]">
                      <div className="w-4 h-4 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                      <span>Python tokenizing query & inserting to database...</span>
                    </div>
                  )}
                </div>

                {/* Chat Input Bar */}
                <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/80">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      handleSendSalamQuery();
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={salamInput}
                      onChange={(e) => setSalamInput(e.target.value)}
                      placeholder="Type your query (e.g. আসসালামু আলাইকুম or analyze my database token)..."
                      className="flex-1 bg-zinc-950 border border-zinc-700/80 focus:border-emerald-500/60 px-4 py-2.5 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none transition-all font-sans"
                    />
                    <button
                      type="submit"
                      disabled={salamLoading || !salamInput.trim()}
                      className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-zinc-950 font-bold px-4 py-2.5 rounded-xl text-sm transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Execute</span>
                    </button>
                  </form>
                </div>
              </div>

              {/* Right Column: Live Context Window Token Package & SQLite Table Inspector */}
              <div className="w-80 bg-zinc-900/40 p-4 flex flex-col overflow-y-auto custom-scrollbar">
                <div className="flex items-center justify-between pb-3 mb-3 border-b border-zinc-800">
                  <div className="flex items-center gap-2">
                    <Database className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-zinc-300">Live Context Tokens</h3>
                  </div>
                  <button
                    onClick={fetchSalamHistory}
                    className="text-[10px] text-zinc-400 hover:text-white flex items-center gap-1 font-mono cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" /> Refresh
                  </button>
                </div>

                <div className="text-[11px] text-zinc-400 font-sans mb-3 leading-relaxed">
                  Real-time rows generated in <strong className="text-emerald-400 font-mono">tokenized_context_packages</strong> table:
                </div>

                <div className="space-y-3 flex-1 overflow-y-auto">
                  {salamDbLogs.length === 0 && (
                    <div className="p-4 rounded-lg border border-dashed border-zinc-800 text-center text-zinc-500 text-xs font-mono">
                      No token packages recorded yet. Send a query to execute python pipeline.
                    </div>
                  )}

                  {salamDbLogs.map((row) => (
                    <div
                      key={row.id}
                      className="p-3 bg-zinc-950/80 border border-zinc-800/80 rounded-xl space-y-1.5 font-mono text-[11px]"
                    >
                      <div className="flex items-center justify-between text-zinc-500 text-[10px]">
                        <span className="text-emerald-400 font-bold">{row.direction}</span>
                        <span>{new Date(row.createdAt).toLocaleTimeString()}</span>
                      </div>
                      
                      {row.natural_text && (
                        <div className="text-zinc-300 text-xs truncate">
                          <span className="text-zinc-500 font-sans">Natural: </span>
                          "{row.natural_text}"
                        </div>
                      )}

                      {row.processed_output && (
                        <div className="text-emerald-300 text-xs truncate font-sans">
                          <span className="text-zinc-500 font-mono">Decoded: </span>
                          "{row.processed_output}"
                        </div>
                      )}

                      <div className="p-2 bg-zinc-900 rounded-lg text-emerald-400 text-[10px] break-all border border-zinc-800">
                        <div className="text-zinc-500 text-[9px] mb-0.5">Tokens ({row.token_count}):</div>
                        {row.raw_tokens}
                      </div>

                      <div className="text-[10px] text-zinc-500 flex justify-between pt-1">
                        <span>Executor: {row.executed_by}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
