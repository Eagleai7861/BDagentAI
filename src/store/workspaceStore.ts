import { create } from 'zustand';

export interface ChangedFile {
  path: string;
  type: 'modified' | 'added' | 'deleted';
  additions: number;
  deletions: number;
}

export interface GitCommit {
  hash: string;
  shortHash: string;
  parentHash: string | null;
  branch: string;
  message: string;
  description: string;
  authorName: string;
  authorEmail: string;
  timestamp: string;
  changedFiles: ChangedFile[];
  stats: {
    filesCount?: number;
    nodesCount?: number;
    edgesCount?: number;
    changedFilesCount?: number;
    additions?: number;
    deletions?: number;
    revertedFrom?: string;
  };
  canvasSnapshot?: {
    nodes: any[];
    edges: any[];
  };
  filesSnapshot?: Record<string, string>;
}

export interface GitRemote {
  id: string;
  name: string;
  platform: 'github' | 'gitlab' | 'custom';
  url: string;
  branch: string;
  token?: string;
  lastSyncAt: string | null;
  syncStatus: 'synced' | 'ahead' | 'behind' | 'diverged';
  aheadCount: number;
  behindCount: number;
}

export interface GitRepoStatus {
  initialized: boolean;
  currentBranch: string;
  headCommitHash: string | null;
  headCommit: any | null;
  author: {
    name: string;
    email: string;
  };
  branches: Array<{ id: string; name: string; commitHash: string }>;
  remotes: GitRemote[];
  totalCommitsCount: number;
}

const DEFAULT_NODES = [
  { id: '1', position: { x: 50, y: 50 }, type: 'custom', data: { label: 'Query Analyzer', sublabel: 'Parses natural language', borderClass: 'border-fuchsia-500/50', textClass: 'text-fuchsia-400', bgClass: 'bg-fuchsia-950/20' } },
  { id: '2', position: { x: 300, y: 150 }, type: 'custom', data: { label: 'Vector Index', sublabel: 'Semantic matching', borderClass: 'border-blue-500/50', textClass: 'text-blue-400', bgClass: 'bg-blue-950/20' } },
  { id: '3', position: { x: 550, y: 250 }, type: 'custom', data: { label: 'Prompt Constructor', sublabel: 'Injects context block', borderClass: 'border-yellow-500/50', textClass: 'text-yellow-400', bgClass: 'bg-yellow-950/20' } },
  { id: '4', position: { x: 800, y: 350 }, type: 'custom', data: { label: 'Language Model', sublabel: 'Gemini 3.1 Pro', borderClass: 'border-green-500/50', textClass: 'text-green-400', bgClass: 'bg-green-950/20' } },
];

const DEFAULT_EDGES = [
  { id: 'e1-2', source: '1', target: '2', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#a855f7', strokeWidth: 2 } },
  { id: 'e2-3', source: '2', target: '3', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
  { id: 'e3-4', source: '3', target: '4', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#eab308', strokeWidth: 2 } },
];

const DEFAULT_FILES: Record<string, string> = {
  "src/main.tsx": `// Application Entry Point\nconsole.log("Kernel booting up...");`,
  "src/engine/agents/AgentEngine.ts": `// Advanced Agentic AI System Engine\n// Features: Hybrid-Memory, Cost-Aware Routing, Tool Dispatch\nimport { LLMRouter } from './SwarmRouter';\n\nexport class AgentEngine {\n  private memory: Map<string, any>;\n  private router: LLMRouter;\n\n  constructor() {\n    this.memory = new Map(); // Episodic & Semantic Memory nodes\n    this.router = new LLMRouter();\n  }\n\n  async dispatchTask(taskPrompt: string) {\n    console.log('[Kernel] Routing via Cost-Aware Switcher...');\n    const context = this.retrieveContext(taskPrompt);\n    const selectedModel = this.router.selectOptimalModel(taskPrompt);\n    \n    console.log(\`[Engine] Execution via \${selectedModel} with \${context.length} memory vectors.\`);\n    return { status: 'success', activeModel: selectedModel };\n  }\n\n  private retrieveContext(query: string) {\n    return ['vector_match_0x1', 'vector_match_0x2'];\n  }\n}`,
  "src/engine/agents/SwarmRouter.ts": `// Cost-Aware LLM Routing & Swarm Orchestration\nexport class LLMRouter {\n  selectOptimalModel(query: string): string {\n    const complexityScore = this.analyzeComplexity(query);\n    if (complexityScore > 0.8) return 'Gemini 3.1 Pro';\n    if (complexityScore > 0.4) return 'Llama 3 Local (Groq-Fast)';\n    return 'TinyLlama Offline';\n  }\n\n  private analyzeComplexity(text: string): number {\n    return Math.random();\n  }\n}`,
  "src/engine/agents/LangGraph_RAG.py": `# LangGraph Agentic RAG System\nfrom langgraph.graph import StateGraph, END\nfrom typing import TypedDict, Annotated\n\nclass AgentState(TypedDict):\n    question: str\n    context: str\n    answer: str\n\ndef retrieve(state: AgentState):\n    print("Retrieving from OpenKB vector index...")\n    return {"context": "Retrieved data about context."}\n\ndef generate(state: AgentState):\n    print("Generating via OpenAI/Gemini...")\n    return {"answer": "Generated answer based on RAG."}\n\nworkflow = StateGraph(AgentState)\nworkflow.add_node("retrieve", retrieve)\nworkflow.add_node("generate", generate)\nworkflow.add_edge("retrieve", "generate")\nworkflow.add_edge("generate", END)\n\nworkflow.set_entry_point("retrieve")\napp_graph = workflow.compile()\n`,
  "src/engine/agents/CrewAI_Orchestrator.py": `# CrewAI Multi-Agent Orchestrator\nfrom crewai import Agent, Task, Crew, Process\n\nresearcher = Agent(\n    role='Senior Research Analyst',\n    goal='Uncover cutting-edge developments in AI',\n    backstory=\"\"\"You work at a leading tech think tank.\n    Your expertise lies in identifying emerging trends.\"\"\",\n    verbose=True,\n    allow_delegation=False\n)\n\nwriter = Agent(\n    role='Tech Content Strategist',\n    goal='Craft compelling content on tech advancements',\n    backstory=\"\"\"You are a renowned Content Strategist.\"\"\",\n    verbose=True,\n    allow_delegation=True\n)\n\nprint("Crew orchestrating multi-agent dialogue...")\n`,
  "src/engine/agents/PydanticAI_Workflows.py": `# Bulletproof Agentic Workflows with PydanticAI\nfrom pydantic import BaseModel, Field\n\nclass ExecutionResponse(BaseModel):\n    confidence: float = Field(..., ge=0.0, le=1.0)\n    actions: list[str]\n    \ndef run_pydantic_agent(input_data):\n    print("Validating with Pydantic Schema injection...")\n    return ExecutionResponse(confidence=0.95, actions=["search_web", "write_memory"])\n`,
  "src/engine/agents/HybridMemory_Agent.ts": `// Semantic and Episodic Hybrid Memory Agent\nexport class HybridMemory {\n   private shortTerm: any[] = [];\n   private longTermVectorDb = 'FAISS_Instance';\n\n   public async remember(event: any) {\n      this.shortTerm.push(event);\n      if (this.shortTerm.length > 10) {\n         await this.consolidate();\n      }\n   }\n\n   private async consolidate() {\n      console.log("Memory Manager: Consolidating short term to embeddings...");\n      this.shortTerm = [];\n   }\n}\n`,
  "src/engine/agents/SmolAgents_Fleet.py": `# SmolAgents Qwen Orchestration\n# Fleet Maintenance Agents via Local LLMs\ndef allocate_fleet():\n    print("Deploying tiny fleet agents...")\n    fleet = [{"id": "a1", "status": "idle"}, {"id": "a2", "status": "active"}]\n    return fleet\n`,
  "src/components/TERAX.md": `# TERAX IDE & AI Canvas Workspace\n\n## Project Memory and Configuration\n\nThis project uses Git version control integrated into the AI canvas workspace.\n\n- AI Model: Gemini 3.1 Pro / Gemma Local\n- Version Control: Local Git + GitHub/GitLab Remotes\n`
};

interface WorkspaceStore {
  // Code Files
  files: Record<string, string>;
  activeFile: string;
  setFile: (path: string, content: string) => void;
  setActiveFile: (path: string) => void;

  // Canvas
  nodes: any[];
  edges: any[];
  setCanvas: (nodes: any[], edges: any[]) => void;
  addCanvasNode: (node: any) => void;

  // Git State
  repoStatus: GitRepoStatus | null;
  commits: GitCommit[];
  stagedFiles: string[];
  lastCommittedCanvas: { nodes: any[]; edges: any[] } | null;
  lastCommittedFiles: Record<string, string> | null;
  isGitPanelOpen: boolean;
  activeGitTab: 'changes' | 'history' | 'remotes';
  selectedCommitForInspect: GitCommit | null;
  isLoading: boolean;
  error: string | null;

  // Actions
  toggleGitPanel: (open?: boolean) => void;
  setActiveGitTab: (tab: 'changes' | 'history' | 'remotes') => void;
  setSelectedCommitForInspect: (commit: GitCommit | null) => void;
  fetchGitStatus: () => Promise<void>;
  fetchCommits: () => Promise<void>;
  initRepo: (branchName?: string, authorName?: string, authorEmail?: string) => Promise<boolean>;
  stageFile: (filePath: string) => void;
  unstageFile: (filePath: string) => void;
  stageAll: () => void;
  unstageAll: () => void;
  createCommit: (message: string, description?: string) => Promise<boolean>;
  revertCommit: (commitHash: string, mode?: 'revert' | 'checkout') => Promise<boolean>;
  switchBranch: (branchName: string) => Promise<boolean>;
  createBranch: (branchName: string) => Promise<boolean>;
  saveRemote: (remote: { name?: string; platform: 'github' | 'gitlab' | 'custom'; url: string; branch?: string; token?: string }) => Promise<boolean>;
  deleteRemote: (id: string) => Promise<boolean>;
  pushRemote: (remoteId?: string) => Promise<{ success: boolean; message: string }>;
  pullRemote: (remoteId?: string) => Promise<{ success: boolean; message: string }>;
  generateAiCommitMsg: () => Promise<string>;

  // Computed helper
  getChangedFiles: () => ChangedFile[];
  isCanvasModified: () => boolean;
}

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({
  files: DEFAULT_FILES,
  activeFile: 'src/engine/agents/AgentEngine.ts',
  nodes: DEFAULT_NODES,
  edges: DEFAULT_EDGES,

  repoStatus: null,
  commits: [],
  stagedFiles: [],
  lastCommittedCanvas: { nodes: DEFAULT_NODES, edges: DEFAULT_EDGES },
  lastCommittedFiles: DEFAULT_FILES,
  isGitPanelOpen: false,
  activeGitTab: 'changes',
  selectedCommitForInspect: null,
  isLoading: false,
  error: null,

  setFile: (path, content) => {
    set((state) => ({
      files: { ...state.files, [path]: content }
    }));
  },

  setActiveFile: (path) => set({ activeFile: path }),

  setCanvas: (nodes, edges) => {
    set({ nodes, edges });
  },

  addCanvasNode: (node) => {
    set((state) => ({
      nodes: [...state.nodes, node]
    }));
  },

  toggleGitPanel: (open) => {
    set((state) => ({
      isGitPanelOpen: open !== undefined ? open : !state.isGitPanelOpen
    }));
  },

  setActiveGitTab: (tab) => set({ activeGitTab: tab }),

  setSelectedCommitForInspect: (commit) => set({ selectedCommitForInspect: commit }),

  isCanvasModified: () => {
    const { nodes, edges, lastCommittedCanvas } = get();
    if (!lastCommittedCanvas) return false;
    if (nodes.length !== lastCommittedCanvas.nodes.length) return true;
    if (edges.length !== lastCommittedCanvas.edges.length) return true;

    // Check node labels / IDs
    const currentNodesStr = JSON.stringify(nodes.map(n => ({ id: n.id, label: n.data?.label, sublabel: n.data?.sublabel, x: Math.round(n.position?.x || 0), y: Math.round(n.position?.y || 0) })));
    const lastNodesStr = JSON.stringify(lastCommittedCanvas.nodes.map(n => ({ id: n.id, label: n.data?.label, sublabel: n.data?.sublabel, x: Math.round(n.position?.x || 0), y: Math.round(n.position?.y || 0) })));
    return currentNodesStr !== lastNodesStr;
  },

  getChangedFiles: () => {
    const { files, lastCommittedFiles, isCanvasModified } = get();
    const changes: ChangedFile[] = [];

    if (isCanvasModified()) {
      changes.push({
        path: 'pipeline-canvas.json',
        type: 'modified',
        additions: 2,
        deletions: 1
      });
    }

    if (!lastCommittedFiles) {
      Object.keys(files).forEach((path) => {
        changes.push({
          path,
          type: 'added',
          additions: files[path].split('\n').length,
          deletions: 0
        });
      });
      return changes;
    }

    // Check modified and added files
    Object.keys(files).forEach((path) => {
      if (!(path in lastCommittedFiles)) {
        changes.push({
          path,
          type: 'added',
          additions: files[path].split('\n').length,
          deletions: 0
        });
      } else if (files[path] !== lastCommittedFiles[path]) {
        const currLines = files[path].split('\n').length;
        const oldLines = lastCommittedFiles[path].split('\n').length;
        changes.push({
          path,
          type: 'modified',
          additions: Math.max(0, currLines - oldLines + 1),
          deletions: Math.max(0, oldLines - currLines + 1)
        });
      }
    });

    // Check deleted files
    Object.keys(lastCommittedFiles).forEach((path) => {
      if (!(path in files)) {
        changes.push({
          path,
          type: 'deleted',
          additions: 0,
          deletions: lastCommittedFiles[path].split('\n').length
        });
      }
    });

    return changes;
  },

  fetchGitStatus: async () => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch('/api/git/status');
      const data = await res.json();
      if (data.initialized) {
        set({ repoStatus: data });

        // Load latest commit snapshots if available
        if (data.headCommitHash) {
          const cRes = await fetch(`/api/git/commits/${data.headCommitHash}`);
          if (cRes.ok) {
            const cData = await cRes.json();
            if (cData.commit) {
              set({
                lastCommittedCanvas: cData.commit.canvasSnapshot || null,
                lastCommittedFiles: cData.commit.filesSnapshot || null
              });
            }
          }
        }
      } else {
        set({ repoStatus: { initialized: false } as any });
      }
    } catch (err: any) {
      set({ error: err.message });
    } finally {
      set({ isLoading: false });
    }
  },

  fetchCommits: async () => {
    try {
      const { repoStatus } = get();
      const branch = repoStatus?.currentBranch || 'main';
      const res = await fetch(`/api/git/commits?branch=${encodeURIComponent(branch)}`);
      const data = await res.json();
      if (data.commits) {
        set({ commits: data.commits });
      }
    } catch (err: any) {
      console.error('Fetch commits err:', err);
    }
  },

  initRepo: async (branchName = 'main', authorName = 'Workspace Engineer', authorEmail = 'engineer@canvas.local') => {
    try {
      set({ isLoading: true, error: null });
      const { files, nodes, edges } = get();
      const res = await fetch('/api/git/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchName,
          authorName,
          authorEmail,
          files,
          canvas: { nodes, edges }
        })
      });
      const data = await res.json();
      if (data.success) {
        set({
          lastCommittedCanvas: { nodes, edges },
          lastCommittedFiles: files,
          stagedFiles: []
        });
        await get().fetchGitStatus();
        await get().fetchCommits();

        window.dispatchEvent(new CustomEvent('kernel:write', {
          detail: `\x1b[32m[Git]\x1b[0m Initialized Git repository on branch \x1b[33m${branchName}\x1b[0m (commit: \x1b[36m${data.shortHash}\x1b[0m)`
        }));
        return true;
      }
      return false;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  stageFile: (filePath) => {
    set((state) => ({
      stagedFiles: state.stagedFiles.includes(filePath)
        ? state.stagedFiles
        : [...state.stagedFiles, filePath]
    }));
  },

  unstageFile: (filePath) => {
    set((state) => ({
      stagedFiles: state.stagedFiles.filter((p) => p !== filePath)
    }));
  },

  stageAll: () => {
    const changes = get().getChangedFiles();
    set({ stagedFiles: changes.map((c) => c.path) });
  },

  unstageAll: () => set({ stagedFiles: [] }),

  createCommit: async (message, description = '') => {
    try {
      set({ isLoading: true, error: null });
      const { files, nodes, edges, repoStatus, getChangedFiles, stagedFiles } = get();
      const allChanges = getChangedFiles();
      
      // If nothing staged, auto-stage all or use all changes
      const commitChanges = stagedFiles.length > 0 
        ? allChanges.filter(c => stagedFiles.includes(c.path))
        : allChanges;

      if (commitChanges.length === 0) {
        throw new Error("No changes to commit. Working tree clean.");
      }

      const res = await fetch('/api/git/commit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          description,
          files,
          canvas: { nodes, edges },
          authorName: repoStatus?.author?.name || 'Workspace Engineer',
          authorEmail: repoStatus?.author?.email || 'engineer@canvas.local',
          changedFiles: commitChanges
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to commit");

      set({
        lastCommittedCanvas: { nodes, edges },
        lastCommittedFiles: { ...files },
        stagedFiles: []
      });

      await get().fetchGitStatus();
      await get().fetchCommits();

      window.dispatchEvent(new CustomEvent('kernel:write', {
        detail: `\x1b[32m[Git]\x1b[0m [\x1b[33m${data.commit.branch}\x1b[0m \x1b[36m${data.commit.shortHash}\x1b[0m] ${data.commit.message} (\x1b[35m${commitChanges.length} files changed\x1b[0m)`
      }));

      return true;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  revertCommit: async (commitHash, mode = 'revert') => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch('/api/git/revert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commitHash, mode })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to revert commit");

      // Restore Canvas and Files
      if (data.restoredCanvas) {
        set({
          nodes: data.restoredCanvas.nodes || [],
          edges: data.restoredCanvas.edges || [],
          lastCommittedCanvas: data.restoredCanvas
        });
      }

      if (data.restoredFiles) {
        set({
          files: data.restoredFiles,
          lastCommittedFiles: data.restoredFiles
        });
      }

      set({ stagedFiles: [] });
      await get().fetchGitStatus();
      await get().fetchCommits();

      window.dispatchEvent(new CustomEvent('kernel:write', {
        detail: `\x1b[33m[Git ${mode.toUpperCase()}]\x1b[0m ${data.message} -> Workspace canvas and files restored to state at commit \x1b[36m${data.shortHash}\x1b[0m`
      }));

      return true;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  switchBranch: async (branchName) => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch('/api/git/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'switch', branchName })
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchGitStatus();
        await get().fetchCommits();

        window.dispatchEvent(new CustomEvent('kernel:write', {
          detail: `\x1b[32m[Git]\x1b[0m Switched to branch '\x1b[33m${branchName}\x1b[0m'`
        }));
        return true;
      }
      return false;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  createBranch: async (branchName) => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch('/api/git/branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create', branchName })
      });
      const data = await res.json();
      if (data.success) {
        await get().switchBranch(data.branch);
        return true;
      }
      return false;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  saveRemote: async (remote) => {
    try {
      set({ isLoading: true, error: null });
      const res = await fetch('/api/git/remotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(remote)
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchGitStatus();
        window.dispatchEvent(new CustomEvent('kernel:write', {
          detail: `\x1b[32m[Git]\x1b[0m Configured remote '\x1b[33m${data.name}\x1b[0m' -> \x1b[36m${data.url}\x1b[0m (\x1b[35m${data.platform.toUpperCase()}\x1b[0m)`
        }));
        return true;
      }
      return false;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    } finally {
      set({ isLoading: false });
    }
  },

  deleteRemote: async (id) => {
    try {
      const res = await fetch(`/api/git/remotes/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        await get().fetchGitStatus();
        return true;
      }
      return false;
    } catch (err: any) {
      set({ error: err.message });
      return false;
    }
  },

  pushRemote: async (remoteId = 'remote_origin') => {
    try {
      set({ isLoading: true, error: null });
      const { repoStatus } = get();
      const branch = repoStatus?.currentBranch || 'main';

      window.dispatchEvent(new CustomEvent('kernel:write', {
        detail: `\x1b[34m[Git Push]\x1b[0m Enumerating objects and pushing to remote ${remoteId}...\x1b[0m`
      }));

      const res = await fetch('/api/git/push', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remoteId, branch })
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchGitStatus();
        window.dispatchEvent(new CustomEvent('kernel:write', {
          detail: `\x1b[32m[Git Push OK]\x1b[0m ${data.message}`
        }));
        return { success: true, message: data.message };
      }
      throw new Error(data.error || "Push failed");
    } catch (err: any) {
      set({ error: err.message });
      window.dispatchEvent(new CustomEvent('kernel:write', {
        detail: `\x1b[31m[Git Push Error]\x1b[0m ${err.message}`
      }));
      return { success: false, message: err.message };
    } finally {
      set({ isLoading: false });
    }
  },

  pullRemote: async (remoteId = 'remote_origin') => {
    try {
      set({ isLoading: true, error: null });
      const { repoStatus } = get();
      const branch = repoStatus?.currentBranch || 'main';

      window.dispatchEvent(new CustomEvent('kernel:write', {
        detail: `\x1b[34m[Git Pull]\x1b[0m Fetching latest refs from remote ${remoteId}...\x1b[0m`
      }));

      const res = await fetch('/api/git/pull', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remoteId, branch })
      });
      const data = await res.json();
      if (data.success) {
        await get().fetchGitStatus();
        window.dispatchEvent(new CustomEvent('kernel:write', {
          detail: `\x1b[32m[Git Pull OK]\x1b[0m ${data.message}`
        }));
        return { success: true, message: data.message };
      }
      throw new Error(data.error || "Pull failed");
    } catch (err: any) {
      set({ error: err.message });
      return { success: false, message: err.message };
    } finally {
      set({ isLoading: false });
    }
  },

  generateAiCommitMsg: async () => {
    try {
      const { getChangedFiles, isCanvasModified } = get();
      const changedFiles = getChangedFiles();
      const canvasChanges = isCanvasModified()
        ? 'Canvas pipeline graph modified with updated node arrangement and connections'
        : '';

      const res = await fetch('/api/git/ai-commit-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ changedFiles, canvasChanges })
      });

      const data = await res.json();
      return data.message || 'feat: update workspace components and canvas workflow';
    } catch (e) {
      return 'feat: update workspace components and canvas workflow';
    }
  }
}));
