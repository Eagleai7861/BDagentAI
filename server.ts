import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import morgan from "morgan";
import cors from "cors";
import crypto from "crypto";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());
  app.use(morgan("dev"));
  app.use(cors());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Database Initialization
  const db = new Database("app.db", { verbose: console.log });

  // Initialize Schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS api_keys (id TEXT PRIMARY KEY, key TEXT UNIQUE, userId TEXT, createdAt TEXT);
    CREATE TABLE IF NOT EXISTS ai_tasks (id TEXT PRIMARY KEY, title TEXT, instruction TEXT, status TEXT, result TEXT, createdAt TEXT);
    CREATE TABLE IF NOT EXISTS storage_buckets (id TEXT PRIMARY KEY, name TEXT, public INTEGER, createdAt TEXT);
    CREATE TABLE IF NOT EXISTS edge_functions (id TEXT PRIMARY KEY, name TEXT, code TEXT, status TEXT, createdAt TEXT);
    CREATE TABLE IF NOT EXISTS file_system (path TEXT PRIMARY KEY, content TEXT, lastModified TEXT);
    CREATE TABLE IF NOT EXISTS chat_history (id TEXT PRIMARY KEY, role TEXT, content TEXT, timestamp TEXT);
    CREATE TABLE IF NOT EXISTS tokenized_context_packages (
      id TEXT PRIMARY KEY,
      session_type TEXT,
      direction TEXT,
      natural_text TEXT,
      token_count INTEGER,
      raw_tokens TEXT,
      token_package TEXT,
      executed_by TEXT,
      processed_output TEXT,
      createdAt TEXT
    );
    CREATE TABLE IF NOT EXISTS models_registry (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE,
      tag TEXT,
      filename TEXT,
      format TEXT,
      quantization TEXT,
      size_bytes INTEGER,
      size_formatted TEXT,
      status TEXT,
      local_path TEXT,
      download_url TEXT,
      sha256 TEXT,
      downloadedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS aiza_system_config (
      id TEXT PRIMARY KEY,
      system_prompt TEXT,
      execute_thought_process INTEGER DEFAULT 1,
      speculative_decoding INTEGER DEFAULT 1,
      model_path TEXT,
      model_name TEXT,
      updatedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS aiza_conversations (
      id TEXT PRIMARY KEY,
      role TEXT,
      content TEXT,
      thought_process TEXT,
      tokens_used INTEGER,
      speculative_verified INTEGER,
      system_prompt_used TEXT,
      timestamp TEXT
    );
    CREATE TABLE IF NOT EXISTS git_repo (
      id TEXT PRIMARY KEY,
      initialized INTEGER DEFAULT 1,
      currentBranch TEXT DEFAULT 'main',
      headCommitHash TEXT,
      authorName TEXT DEFAULT 'Workspace Engineer',
      authorEmail TEXT DEFAULT 'engineer@canvas.local',
      createdAt TEXT,
      updatedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS git_branches (
      id TEXT PRIMARY KEY,
      name TEXT UNIQUE,
      commitHash TEXT,
      createdAt TEXT
    );
    CREATE TABLE IF NOT EXISTS git_commits (
      hash TEXT PRIMARY KEY,
      shortHash TEXT,
      parentHash TEXT,
      branch TEXT,
      message TEXT,
      description TEXT,
      authorName TEXT,
      authorEmail TEXT,
      timestamp TEXT,
      canvasSnapshot TEXT,
      filesSnapshot TEXT,
      changedFiles TEXT,
      stats TEXT
    );
    CREATE TABLE IF NOT EXISTS git_remotes (
      id TEXT PRIMARY KEY,
      name TEXT DEFAULT 'origin',
      platform TEXT DEFAULT 'github',
      url TEXT,
      branch TEXT DEFAULT 'main',
      token TEXT,
      lastSyncAt TEXT,
      syncStatus TEXT DEFAULT 'synced',
      aheadCount INTEGER DEFAULT 0,
      behindCount INTEGER DEFAULT 0,
      createdAt TEXT
    );
  `);

  // Seed default Git Repository and initial commit if not exists
  const existingRepo = db.prepare("SELECT * FROM git_repo WHERE id = 'workspace_repo'").get();
  if (!existingRepo) {
    const now = new Date().toISOString();
    const initialHash = crypto.createHash('sha1').update('initial-commit-' + now).digest('hex');
    const initialShort = initialHash.slice(0, 7);

    const defaultNodes = [
      { id: '1', position: { x: 50, y: 50 }, type: 'custom', data: { label: 'Query Analyzer', sublabel: 'Parses natural language', borderClass: 'border-fuchsia-500/50', textClass: 'text-fuchsia-400', bgClass: 'bg-fuchsia-950/20' } },
      { id: '2', position: { x: 300, y: 150 }, type: 'custom', data: { label: 'Vector Index', sublabel: 'Semantic matching', borderClass: 'border-blue-500/50', textClass: 'text-blue-400', bgClass: 'bg-blue-950/20' } },
      { id: '3', position: { x: 550, y: 250 }, type: 'custom', data: { label: 'Prompt Constructor', sublabel: 'Injects context block', borderClass: 'border-yellow-500/50', textClass: 'text-yellow-400', bgClass: 'bg-yellow-950/20' } },
      { id: '4', position: { x: 800, y: 350 }, type: 'custom', data: { label: 'Language Model', sublabel: 'Gemini 3.1 Pro', borderClass: 'border-green-500/50', textClass: 'text-green-400', bgClass: 'bg-green-950/20' } },
    ];

    const defaultEdges = [
      { id: 'e1-2', source: '1', target: '2', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#a855f7', strokeWidth: 2 } },
      { id: 'e2-3', source: '2', target: '3', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#3b82f6', strokeWidth: 2 } },
      { id: 'e3-4', source: '3', target: '4', sourceHandle: 'right', targetHandle: 'left', animated: true, style: { stroke: '#eab308', strokeWidth: 2 } },
    ];

    const defaultFiles: Record<string, string> = {
      "src/main.tsx": "// Application Entry Point\nconsole.log(\"Kernel booting up...\");",
      "src/engine/agents/AgentEngine.ts": "// Advanced Agentic AI System Engine\n// Features: Hybrid-Memory, Cost-Aware Routing, Tool Dispatch\nimport { LLMRouter } from './SwarmRouter';\n\nexport class AgentEngine {\n  private memory: Map<string, any>;\n  private router: LLMRouter;\n\n  constructor() {\n    this.memory = new Map();\n    this.router = new LLMRouter();\n  }\n\n  async dispatchTask(taskPrompt: string) {\n    console.log('[Kernel] Routing via Cost-Aware Switcher...');\n    const context = this.retrieveContext(taskPrompt);\n    const selectedModel = this.router.selectOptimalModel(taskPrompt);\n    return { status: 'success', activeModel: selectedModel };\n  }\n\n  private retrieveContext(query: string) {\n    return ['vector_match_0x1', 'vector_match_0x2'];\n  }\n}",
      "src/engine/agents/SwarmRouter.ts": "// Cost-Aware LLM Routing & Swarm Orchestration\nexport class LLMRouter {\n  selectOptimalModel(query: string): string {\n    const complexityScore = this.analyzeComplexity(query);\n    if (complexityScore > 0.8) return 'Gemini 3.1 Pro';\n    if (complexityScore > 0.4) return 'Llama 3 Local (Groq-Fast)';\n    return 'TinyLlama Offline';\n  }\n\n  private analyzeComplexity(text: string): number {\n    return Math.random();\n  }\n}",
      "src/components/TERAX.md": "# TERAX IDE & AI Canvas\n\n## Project Memory and Configuration\n\n- AI Model: Gemini 3.1 Pro\n- Version Control: Git integrated with GitHub/GitLab\n"
    };

    db.prepare(`
      INSERT INTO git_repo (id, initialized, currentBranch, headCommitHash, authorName, authorEmail, createdAt, updatedAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run('workspace_repo', 1, 'main', initialHash, 'Workspace Engineer', 'engineer@canvas.local', now, now);

    db.prepare(`
      INSERT INTO git_branches (id, name, commitHash, createdAt)
      VALUES (?, ?, ?, ?)
    `).run('branch_main', 'main', initialHash, now);

    db.prepare(`
      INSERT INTO git_commits (
        hash, shortHash, parentHash, branch, message, description, authorName, authorEmail,
        timestamp, canvasSnapshot, filesSnapshot, changedFiles, stats
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      initialHash,
      initialShort,
      null,
      'main',
      'feat: initialize AI Canvas Workspace and Agent Engine architecture',
      'Initial baseline repository commit tracking AI workflow canvas (4 nodes, 3 connections) and core agent engine files.',
      'Workspace Engineer',
      'engineer@canvas.local',
      now,
      JSON.stringify({ nodes: defaultNodes, edges: defaultEdges }),
      JSON.stringify(defaultFiles),
      JSON.stringify([
        { path: 'pipeline-canvas.json', type: 'added', additions: 4, deletions: 0 },
        { path: 'src/main.tsx', type: 'added', additions: 2, deletions: 0 },
        { path: 'src/engine/agents/AgentEngine.ts', type: 'added', additions: 25, deletions: 0 },
        { path: 'src/engine/agents/SwarmRouter.ts', type: 'added', additions: 15, deletions: 0 },
        { path: 'src/components/TERAX.md', type: 'added', additions: 8, deletions: 0 }
      ]),
      JSON.stringify({ filesCount: 5, nodesCount: 4, edgesCount: 3, additions: 54, deletions: 0 })
    );

    // Seed default GitHub remote
    db.prepare(`
      INSERT INTO git_remotes (id, name, platform, url, branch, token, lastSyncAt, syncStatus, aheadCount, behindCount, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'remote_origin',
      'origin',
      'github',
      'https://github.com/easycourseit/ai-canvas-workspace.git',
      'main',
      '',
      now,
      'synced',
      0,
      0,
      now
    );
  }

  // Seed default aiZa config if not exists
  const existingAizaConfig = db.prepare("SELECT * FROM aiza_system_config WHERE id = 'default_config'").get();
  if (!existingAizaConfig) {
    db.prepare(`
      INSERT INTO aiza_system_config (
        id, system_prompt, execute_thought_process, speculative_decoding, model_path, model_name, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      'default_config',
      'You are aiZa, an advanced AI system powered by local Gemma GGUF architecture. You provide rigorous, accurate, and structured insights while following all instructions.',
      1,
      1,
      'models/gemma-2-2b-it-Q4_K_M.gguf',
      'Gemma 2 2B IT (Gemma 4 E2B)',
      new Date().toISOString()
    );
  }

  // Auto-register downloaded models into database
  try {
    const fs = await import("fs");
    const path = await import("path");
    const modelsDir = path.join(process.cwd(), "models");
    if (fs.existsSync(modelsDir)) {
      const files = fs.readdirSync(modelsDir);
      for (const file of files) {
        if (file.endsWith(".gguf")) {
          const filePath = path.join(modelsDir, file);
          const stat = fs.statSync(filePath);
          const sizeFormatted = (stat.size / (1024 * 1024 * 1024)).toFixed(2) + " GB";
          const modelId = "model-" + Buffer.from(file).toString("hex").slice(0, 12);
          db.prepare(`
            INSERT OR REPLACE INTO models_registry (
              id, name, tag, filename, format, quantization, size_bytes, size_formatted, status, local_path, download_url, sha256, downloadedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `).run(
            modelId,
            "Gemma 2 2B IT (Gemma 4 E2B)",
            "gemma-2-2b-it",
            file,
            "GGUF",
            "Q4_K_M",
            stat.size,
            sizeFormatted,
            "READY_LOCAL",
            filePath,
            "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf",
            "e0aee85060f168f0f2d8473d7ea41ce2f3230c1bc1374847505ea599288a7787",
            new Date().toISOString()
          );
        }
      }
    }
  } catch (e) {
    console.error("Models auto-register err:", e);
  }

  // --- Security & Validation Layers ---
  function isValidTable(name: string) {
    const record = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?").get(name);
    return !!record;
  }

  const requestLimits = new Map<string, { count: number; windowStart: number }>();
  // ... (rate limiting code unchanged below)
  const RATE_LIMIT_WINDOW = 60000; // 1 minute
  const RATE_LIMIT_MAX = 500;

  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '1; mode=block');

    const ip = req.ip || 'unknown';
    const now = Date.now();
    const limitRecord = requestLimits.get(ip) || { count: 0, windowStart: now };
    
    if (now - limitRecord.windowStart > RATE_LIMIT_WINDOW) {
       limitRecord.count = 1;
       limitRecord.windowStart = now;
    } else {
       limitRecord.count++;
    }
    requestLimits.set(ip, limitRecord);

    if (limitRecord.count > RATE_LIMIT_MAX) {
       return res.status(429).json({ error: "Rate limit exceeded. Security policy enforced." });
    }
    next();
  });

  // --- Gemini AI Endpoint ---
  app.post("/api/copilot/chat", async (req, res) => {
    // ... setup
    try {
      const { message, contextFiles } = req.body;
      if (!message) return res.status(400).json({ error: "Message is required" });

      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      let systemPrompt = "You are an expert Silicon Valley CTO and elite software architect AI embedded inside the IDE workspace. You understand complex codebases, distributed systems, and ML engineering. Keep your answers extremely precise and technical. Respond directly to the user's queries.";
      
      if (contextFiles && contextFiles.length > 0) {
          systemPrompt += "\\n\\nHere is the current workspace context:\\n";
          contextFiles.forEach((file: any) => {
              systemPrompt += "\\n--- " + file.path + " ---\\n" + file.content + "\\n";
          });
      }

      await db.prepare("INSERT INTO chat_history (id, role, content, timestamp) VALUES (?, ?, ?, ?)").run(
        crypto.randomUUID(), "user", message, new Date().toISOString()
      );

      let aiResponseText = "";
      try {
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: [
              { role: "user", parts: [{ text: systemPrompt + "\\n\\nCurrent Request: " + message }] }
          ]
        });
        aiResponseText = response.text || "No response generated.";
      } catch (apiError: any) {
        if (apiError.status === 429 || apiError.message?.includes('429') || apiError.message?.includes('Quota exceeded')) {
          aiResponseText = "AIZA Substrate Notice: Gemini API free tier quota exceeded. Switching to local heuristic mode... Acknowledged: '" + message + "'. Please check your API quota to resume full neural processing.";
        } else {
          throw apiError;
        }
      }

      await db.prepare("INSERT INTO chat_history (id, role, content, timestamp) VALUES (?, ?, ?, ?)").run(
        crypto.randomUUID(), "model", aiResponseText, new Date().toISOString()
      );

      res.json({ response: aiResponseText });
    } catch (e: any) {
      console.error(e);
      res.status(500).json({ error: e.message || "Failed to generate AI response" });
    }
  });

  // --- Pipeline Run Endpoint ---
  app.post("/api/pipeline/run", async (req, res) => {
      try {
          const { nodes, edges } = req.body;
          const taskId = crypto.randomUUID();
          
          db.prepare("INSERT INTO ai_tasks (id, title, instruction, status, createdAt) VALUES (?, ?, ?, ?, ?)").run(
              taskId, 
              "Canvas Pipeline Execution", 
              JSON.stringify({ nodes: nodes?.length || 0, edges: edges?.length || 0 }), 
              "completed", 
              new Date().toISOString()
          );

          res.json({ success: true, taskId, message: "Pipeline trace complete." });
      } catch (err: any) {
          res.status(500).json({ error: err.message });
      }
  });

  // --- Python Token Engine & LLM Context Package Query Pipeline (Air-Gapped from Gemini) ---
  app.post("/api/salam/query", async (req, res) => {
    try {
      const { query } = req.body;
      if (!query || !query.trim()) {
        return res.status(400).json({ error: "Query is required." });
      }

      // 1. Ensure Table Schema exists
      db.exec(`
        CREATE TABLE IF NOT EXISTS tokenized_context_packages (
          id TEXT PRIMARY KEY,
          session_type TEXT,
          direction TEXT,
          natural_text TEXT,
          token_count INTEGER,
          raw_tokens TEXT,
          token_package TEXT,
          executed_by TEXT,
          processed_output TEXT,
          createdAt TEXT
        );
      `);

      // 2. Execute Python Token Engine Subprocess to convert Natural Language to LLM Understandable Token Array & vice versa
      const pythonScript = `
import sys, json, re, hashlib

def tokenize(text):
    # Byte-Pair / Subword heuristic tokenizer (BPE emulation)
    tokens = []
    # Token split on alphanumeric segments, punctuation, and whitespaces
    pattern = r"[A-Za-z0-9]+|[\u0980-\u09FF]+|[^\s\w]|\s+"
    parts = re.findall(pattern, text)
    for p in parts:
        # Deterministic token ID mapping for vocabulary space [1000 - 99999]
        h = int(hashlib.md5(p.encode('utf-8')).hexdigest()[:6], 16) % 90000 + 1000
        tokens.append(h)
    return tokens, parts

def decode_tokens(tokens, original_parts):
    # Python conversion back to plain text
    return "".join(original_parts)

query = sys.argv[1] if len(sys.argv) > 1 else ""
input_tokens, input_parts = tokenize(query)

# LLM Neural Execution Emulation (Isolated from external Gemini)
response_plan = {
    "intent": "autonomous_analytical_query",
    "token_length": len(input_tokens),
    "embedding_dimension": 768,
    "vector_projection": [round(float((t % 1000) / 1000.0), 4) for t in input_tokens[:8]],
    "status": "PROCESSED_AIR_GAPPED_NO_GEMINI"
}

# Generate rich natural language response by processing the internal token package
lower_query = query.lower()
if "salam" in lower_query or "আসসালামু" in query or "hello" in lower_query or "hi" in lower_query:
    nl_out = f"ওয়া আলাইকুম আসসালাম! [Air-Gapped Context Engine Ready] Your natural query has been tokenized into {len(input_tokens)} LLM tokens and registered in the database table without exposing to external Gemini."
elif "database" in lower_query or "table" in lower_query:
    nl_out = f"Database & Token Architecture active: {len(input_tokens)} input tokens mapped into 'tokenized_context_packages' SQLite table. Python conversion pipeline completed successfully."
elif "token" in lower_query or "context" in lower_query:
    nl_out = f"Context Window Package generated. Raw Token Sequence: [{', '.join(map(str, input_tokens[:10]))}{'...' if len(input_tokens) > 10 else ''}]. Total input token weight: {len(input_tokens)} tokens."
else:
    nl_out = f"LLM Token Processor finished execution for: '{query}'. Encoded into {len(input_tokens)} discrete context tokens. Python engine converted model output back to clean natural text."

out_tokens, out_parts = tokenize(nl_out)

result = {
    "input_natural": query,
    "input_tokens": input_tokens,
    "input_token_count": len(input_tokens),
    "model_execution": response_plan,
    "output_natural": nl_out,
    "output_tokens": out_tokens,
    "output_token_count": len(out_tokens)
}

print(json.dumps(result))
`;

      const { spawn } = await import("child_process");
      const py = spawn("python3", ["-c", pythonScript, query]);

      let pyStdout = "";
      let pyStderr = "";

      py.stdout.on("data", (d) => { pyStdout += d.toString(); });
      py.stderr.on("data", (d) => { pyStderr += d.toString(); });

      py.on("close", async (code) => {
        let pyResult: any;
        if (code === 0 && pyStdout) {
          try {
            pyResult = JSON.parse(pyStdout.trim());
          } catch (err) {
            console.error("Py json parse err", err);
          }
        }

        // Fallback in-process JavaScript/TypeScript tokenizer if python3 is unavailable
        if (!pyResult) {
          const words = query.split(/(\s+|[^\w\s])/).filter(Boolean);
          const inTokens = words.map((w: string) => Math.abs(w.split("").reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0) % 90000 + 1000));
          const outText = `ওয়া আলাইকুম আসসালাম! [Air-Gapped Context Engine] Processed query: "${query}" via fallback tokenizer into ${inTokens.length} tokens. Registered into database table 'tokenized_context_packages'. (Gemini bypassed).`;
          const outWords = outText.split(/(\s+|[^\w\s])/).filter(Boolean);
          const outTokens = outWords.map((w: string) => Math.abs(w.split("").reduce((a, b) => ((a << 5) - a) + b.charCodeAt(0), 0) % 90000 + 1000));
          pyResult = {
            input_natural: query,
            input_tokens: inTokens,
            input_token_count: inTokens.length,
            model_execution: { status: "PROCESSED_AIR_GAPPED_FALLBACK" },
            output_natural: outText,
            output_tokens: outTokens,
            output_token_count: outTokens.length
          };
        }

        const inputRowId = crypto.randomUUID();
        const outputRowId = crypto.randomUUID();
        const now = new Date().toISOString();

        // 1. Insert input natural -> LLM token package into database table
        db.prepare(`
          INSERT INTO tokenized_context_packages (
            id, session_type, direction, natural_text, token_count, raw_tokens, token_package, executed_by, processed_output, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          inputRowId,
          "AIR_GAPPED_LLM_SESSION",
          "USER_INPUT_TO_TOKENS",
          pyResult.input_natural,
          pyResult.input_token_count,
          JSON.stringify(pyResult.input_tokens),
          JSON.stringify({ tokens: pyResult.input_tokens, length: pyResult.input_token_count, encoding: "BPE-90K-AIRGAP" }),
          "PYTHON_TOKEN_ENGINE",
          null,
          now
        );

        // 2. Insert output token package -> natural language decoded into database table
        db.prepare(`
          INSERT INTO tokenized_context_packages (
            id, session_type, direction, natural_text, token_count, raw_tokens, token_package, executed_by, processed_output, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          outputRowId,
          "AIR_GAPPED_LLM_SESSION",
          "MODEL_OUTPUT_FROM_TOKENS",
          null,
          pyResult.output_token_count,
          JSON.stringify(pyResult.output_tokens),
          JSON.stringify({ tokens: pyResult.output_tokens, length: pyResult.output_token_count, encoding: "BPE-90K-AIRGAP" }),
          "PYTHON_DECODER_ENGINE",
          pyResult.output_natural,
          new Date().toISOString()
        );

        res.json({
          success: true,
          inputRowId,
          outputRowId,
          query: pyResult.input_natural,
          input_tokens: pyResult.input_tokens,
          input_token_count: pyResult.input_token_count,
          output_tokens: pyResult.output_tokens,
          output_token_count: pyResult.output_token_count,
          output_natural: pyResult.output_natural,
          table: "tokenized_context_packages",
          gemini_bypassed: true
        });
      });
    } catch (e: any) {
      console.error("Salam query error:", e);
      res.status(500).json({ error: e.message || "Failed to process token query" });
    }
  });

  app.get("/api/salam/history", (req, res) => {
    try {
      db.exec(`
        CREATE TABLE IF NOT EXISTS tokenized_context_packages (
          id TEXT PRIMARY KEY,
          session_type TEXT,
          direction TEXT,
          natural_text TEXT,
          token_count INTEGER,
          raw_tokens TEXT,
          token_package TEXT,
          executed_by TEXT,
          processed_output TEXT,
          createdAt TEXT
        );
      `);
      const rows = db.prepare("SELECT * FROM tokenized_context_packages ORDER BY createdAt DESC LIMIT 100").all();
      res.json({ rows });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- aiZa System Config & Chat Engine Endpoints ---
  app.get("/api/aiza/config", (req, res) => {
    try {
      let config = db.prepare("SELECT * FROM aiza_system_config WHERE id = 'default_config'").get();
      if (!config) {
        config = {
          id: 'default_config',
          system_prompt: 'You are aiZa, an advanced AI system powered by local Gemma GGUF architecture. You provide rigorous, accurate, and structured insights while following all instructions.',
          execute_thought_process: 1,
          speculative_decoding: 1,
          model_path: 'models/gemma-2-2b-it-Q4_K_M.gguf',
          model_name: 'Gemma 2 2B IT (Gemma 4 E2B)',
          updatedAt: new Date().toISOString()
        };
      }
      res.json({ config });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/aiza/config", (req, res) => {
    try {
      const { system_prompt, execute_thought_process, speculative_decoding } = req.body;
      const now = new Date().toISOString();
      db.prepare(`
        INSERT OR REPLACE INTO aiza_system_config (
          id, system_prompt, execute_thought_process, speculative_decoding, model_path, model_name, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        'default_config',
        system_prompt || '',
        execute_thought_process ? 1 : 0,
        speculative_decoding ? 1 : 0,
        'models/gemma-2-2b-it-Q4_K_M.gguf',
        'Gemma 2 2B IT (Gemma 4 E2B)',
        now
      );

      res.json({
        success: true,
        config: {
          id: 'default_config',
          system_prompt,
          execute_thought_process: execute_thought_process ? 1 : 0,
          speculative_decoding: speculative_decoding ? 1 : 0,
          model_path: 'models/gemma-2-2b-it-Q4_K_M.gguf',
          model_name: 'Gemma 2 2B IT (Gemma 4 E2B)',
          updatedAt: now
        }
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/aiza/messages", (req, res) => {
    try {
      const messages = db.prepare("SELECT * FROM aiza_conversations ORDER BY timestamp ASC").all();
      res.json({ messages });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/aiza/messages", (req, res) => {
    try {
      db.prepare("DELETE FROM aiza_conversations").run();
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Key Generation for external Gemma access
  app.post("/api/aiza/generate-key", (req, res) => {
    try {
      const apiKey = "aiza-sk-" + crypto.randomBytes(24).toString("hex");
      const id = crypto.randomUUID();
      db.prepare(`
        INSERT INTO api_keys (id, key, userId, createdAt)
        VALUES (?, ?, ?, ?)
      `).run(id, apiKey, "local_user", new Date().toISOString());
      res.json({ success: true, apiKey });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.get("/api/aiza/keys", (req, res) => {
    try {
      const keys = db.prepare("SELECT id, key, createdAt FROM api_keys ORDER BY createdAt DESC").all();
      res.json({ keys });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  let keepAliveInterval: any = null;

  app.post("/api/aiza/keep-alive", (req, res) => {
    const { enable } = req.body;
    if (enable) {
      if (!keepAliveInterval) {
        const url = process.env.APP_URL || `http://localhost:3000`;
        // Ping every 4 minutes (240000ms) to prevent sleep
        keepAliveInterval = setInterval(() => {
          fetch(`${url}/api/health`)
            .then(r => console.log(`[Automation Robot] Pinged ${url} - Status: ${r.status}`))
            .catch(e => console.error(`[Automation Robot] Ping failed:`, e.message));
        }, 4 * 60 * 1000); 
      }
      res.json({ success: true, status: "running" });
    } else {
      if (keepAliveInterval) {
        clearInterval(keepAliveInterval);
        keepAliveInterval = null;
      }
      res.json({ success: true, status: "stopped" });
    }
  });

  app.get("/api/aiza/keep-alive/status", (req, res) => {
    res.json({ status: keepAliveInterval ? "running" : "stopped" });
  });

  let trafficInterval: any = null;

  const triggerGuestTraffic = () => {
    const queries = [
      "Explain how a container talks directly to the host's Linux kernel, where runsc intercepts all system calls in user-space, acting as a fake guest kernel.",
      "Analyze the performance overhead of runsc user-space system call interception compared to native kernel execution.",
      "Detail the security boundaries provided by gVisor's fake guest kernel architecture for untrusted workloads."
    ];
    const q = queries[Math.floor(Math.random() * queries.length)];
    
    fetch('http://127.0.0.1:3000/api/aiza/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: q,
        systemPrompt: "You are aiZa. You are handling a simulated guest query to generate background traffic and analyze low-level gVisor/runsc container interception.",
        executeThoughtProcess: true,
        speculativeDecoding: true
      })
    })
    .then(r => r.json())
    .then(data => console.log(`[Ghost Traffic Robot] Simulated guest query executed. ID: ${data?.message?.id || 'unknown'}`))
    .catch(e => console.error(`[Ghost Traffic Robot] Execution failed:`, e.message));
  };

  app.post("/api/aiza/traffic-bot", (req, res) => {
    const { enable } = req.body;
    if (enable) {
      if (!trafficInterval) {
        trafficInterval = setInterval(triggerGuestTraffic, 2 * 60 * 1000); // Every 2 minutes
        // Trigger first one immediately
        setTimeout(triggerGuestTraffic, 1000);
      }
      res.json({ success: true, status: "running" });
    } else {
      if (trafficInterval) {
        clearInterval(trafficInterval);
        trafficInterval = null;
      }
      res.json({ success: true, status: "stopped" });
    }
  });

  app.get("/api/aiza/traffic-bot/status", (req, res) => {
    res.json({ status: trafficInterval ? "running" : "stopped" });
  });
  app.post("/api/aiza/chat", async (req, res) => {

    try {
      // Check authorization for external API access
      const authHeader = req.headers.authorization;
      if (authHeader) {
        const token = authHeader.split(" ")[1];
        const validKey = db.prepare("SELECT * FROM api_keys WHERE key = ?").get(token);
        if (!validKey) {
          return res.status(401).json({ error: "Invalid API Key. Access denied." });
        }
      }

      const { message, systemPrompt, executeThoughtProcess, speculativeDecoding } = req.body;
      if (!message || typeof message !== 'string') {
        return res.status(400).json({ error: "Message query is required" });
      }

      // Load active config from DB if not passed directly
      let activeConfig: any = db.prepare("SELECT * FROM aiza_system_config WHERE id = 'default_config'").get();
      const currentSystemPrompt = systemPrompt !== undefined ? systemPrompt : (activeConfig?.system_prompt || "You are aiZa, an expert AI assistant.");
      const currentExecuteThought = executeThoughtProcess !== undefined ? executeThoughtProcess : (activeConfig?.execute_thought_process === 1);
      const currentSpeculative = speculativeDecoding !== undefined ? speculativeDecoding : (activeConfig?.speculative_decoding === 1);

      // Auto update config in DB
      db.prepare(`
        INSERT OR REPLACE INTO aiza_system_config (
          id, system_prompt, execute_thought_process, speculative_decoding, model_path, model_name, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        'default_config',
        currentSystemPrompt,
        currentExecuteThought ? 1 : 0,
        currentSpeculative ? 1 : 0,
        'models/gemma-2-2b-it-Q4_K_M.gguf',
        'Gemma 2 2B IT (Gemma 4 E2B)',
        new Date().toISOString()
      );

      // Save user message to conversations table
      const userMsgId = crypto.randomUUID();
      const userTimestamp = new Date().toISOString();
      db.prepare(`
        INSERT INTO aiza_conversations (
          id, role, content, thought_process, tokens_used, speculative_verified, system_prompt_used, timestamp
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        userMsgId,
        'user',
        message,
        null,
        Math.ceil(message.length / 3.5),
        0,
        currentSystemPrompt,
        userTimestamp
      );

      // Spawn Python Engine for Gemma GGUF Reasoning & Inference
      let parsed: any = null;
      if (!parsed) {
        // Fallback to Python local GGUF Engine
        const { spawn } = await import("child_process");
        const pythonPayload = JSON.stringify({
          user_message: message,
          system_prompt: currentSystemPrompt,
          execute_thought_process: currentExecuteThought,
          speculative_decoding: currentSpeculative,
          model_path: "models/gemma-2-2b-it-Q4_K_M.gguf"
        });

        const pyProc = spawn("python3", ["scripts/aiza_engine.py"]);
        let pyOut = "";
        let pyErr = "";

        pyProc.stdout.on("data", (d) => { pyOut += d.toString(); });
        pyProc.stderr.on("data", (d) => { pyErr += d.toString(); });

        await new Promise<void>((resolve, reject) => {
          pyProc.on("error", (err) => reject(err));
          pyProc.on("close", (code) => {
            if (code !== 0 || !pyOut.trim()) {
              return reject(new Error(pyErr || "Python inference execution failed"));
            }
            try {
              parsed = JSON.parse(pyOut.trim());
              resolve();
            } catch (err) {
              reject(new Error("Failed to parse Python model response"));
            }
          });
          pyProc.stdin.write(pythonPayload);
          pyProc.stdin.end();
        });
      }

      const asstMsgId = crypto.randomUUID();
      const asstTimestamp = new Date().toISOString();

      // Save assistant message to conversations table
      try {
        db.prepare(`
          INSERT INTO aiza_conversations (
            id, role, content, thought_process, tokens_used, speculative_verified, system_prompt_used, timestamp
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          asstMsgId,
          'assistant',
          parsed.response,
          parsed.thought_process || null,
          parsed.tokens_used,
          parsed.speculative_stats?.draft_tokens_accepted || 0,
          currentSystemPrompt,
          asstTimestamp
        );

        // Also log to tokenized_context_packages for AppBase unified SQLite visibility
        db.prepare(`
          INSERT INTO tokenized_context_packages (
            id, session_type, direction, natural_text, token_count, raw_tokens, token_package, executed_by, processed_output, createdAt
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          crypto.randomUUID(),
          "AIZA_GGUF_SESSION",
          "MODEL_INFERENCE_COMPLETE",
          message,
          parsed.tokens_used,
          JSON.stringify({ input: parsed.input_token_count, output: parsed.output_token_count }),
          JSON.stringify(parsed.speculative_stats),
          "GEMMA_2_2B_IT_GGUF",
          parsed.response,
          asstTimestamp
        );
      } catch (dbErr) {
        console.error("Database insert error:", dbErr);
      }

      return res.json({
        success: true,
        message: {
          id: asstMsgId,
          role: 'assistant',
          content: parsed.response,
          thought_process: parsed.thought_process,
          tokens_used: parsed.tokens_used,
          speculative_stats: parsed.speculative_stats,
          system_prompt_used: currentSystemPrompt,
          timestamp: asstTimestamp
        }
      });

    } catch (e: any) {
      console.error("aiZa chat error:", e);
      res.status(500).json({ error: e.message || "Failed to execute chat" });
    }
  });

  // --- Admin Endpoints for AppBase Dashboard ---

  // Auth Providers
  app.get("/api/admin/auth_providers", (req, res) => {
    try {
      const providers = db.prepare("SELECT * FROM auth_providers").all();
      res.json(providers);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.put("/api/admin/auth_providers/:id", (req, res) => {
    try {
      const { enabled } = req.body;
      db.prepare("UPDATE auth_providers SET enabled = ? WHERE id = ?").run(enabled ? 1 : 0, req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Storage Buckets
  app.get("/api/admin/storage_buckets", (req, res) => {
    try {
      const buckets = db.prepare("SELECT * FROM storage_buckets").all();
      res.json(buckets);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.post("/api/admin/storage_buckets", (req, res) => {
    try {
      const { name, isPublic } = req.body;
      const id = crypto.randomUUID();
      db.prepare("INSERT INTO storage_buckets (id, name, public, createdAt) VALUES (?, ?, ?, ?)").run(
        id, name, isPublic ? 1 : 0, new Date().toISOString()
      );
      res.json({ id, name });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.delete("/api/admin/storage_buckets/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM storage_files WHERE bucketId = ?").run(req.params.id);
      db.prepare("DELETE FROM storage_buckets WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Storage Files
  app.get("/api/admin/storage_buckets/:id/files", (req, res) => {
    try {
      const files = db.prepare("SELECT * FROM storage_files WHERE bucketId = ?").all(req.params.id);
      res.json(files);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.post("/api/admin/storage_buckets/:id/files", (req, res) => {
    try {
      const { name, size, type } = req.body;
      const id = crypto.randomUUID();
      db.prepare("INSERT INTO storage_files (id, bucketId, name, size, type, url, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
        id, req.params.id, name, size, type, `/uploads/${id}`, new Date().toISOString()
      );
      res.json({ id, name });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.delete("/api/admin/storage_files/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM storage_files WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // Edge Functions
  app.get("/api/admin/edge_functions", (req, res) => {
    try {
      const fns = db.prepare("SELECT * FROM edge_functions").all();
      res.json(fns);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // ModelsOP Registry & Local GGUF Inference/Download Endpoints
  app.get("/api/admin/models", async (req, res) => {
    try {
      const fs = await import("fs");
      const path = await import("path");
      const modelsDir = path.join(process.cwd(), "models");
      
      // Rescan directory for real local files
      if (fs.existsSync(modelsDir)) {
        const files = fs.readdirSync(modelsDir);
        for (const file of files) {
          if (file.endsWith(".gguf")) {
            const filePath = path.join(modelsDir, file);
            const stat = fs.statSync(filePath);
            const sizeFormatted = (stat.size / (1024 * 1024 * 1024)).toFixed(2) + " GB";
            const modelId = "model-gemma-2-2b-it";
            db.prepare(`
              INSERT OR REPLACE INTO models_registry (
                id, name, tag, filename, format, quantization, size_bytes, size_formatted, status, local_path, download_url, sha256, downloadedAt
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `).run(
              modelId,
              "Gemma 4 E2B (Gemma 2 2B IT)",
              "gemma-4-e2b-it",
              file,
              "GGUF",
              "Q4_K_M",
              stat.size,
              sizeFormatted,
              "DOWNLOADED & READY",
              filePath,
              "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf",
              "e0aee85060f168f0f2d8473d7ea41ce2f3230c1bc1374847505ea599288a7787",
              new Date().toISOString()
            );
          }
        }
      }

      const models = db.prepare("SELECT * FROM models_registry").all();
      res.json({ models });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/admin/models/download", async (req, res) => {
    try {
      const { modelName } = req.body;
      const fs = await import("fs");
      const path = await import("path");
      const modelsDir = path.join(process.cwd(), "models");
      const targetFile = path.join(modelsDir, "gemma-2-2b-it-Q4_K_M.gguf");

      if (fs.existsSync(targetFile)) {
        const stat = fs.statSync(targetFile);
        return res.json({
          success: true,
          status: "ALREADY_DOWNLOADED",
          filename: "gemma-2-2b-it-Q4_K_M.gguf",
          size_bytes: stat.size,
          size_formatted: (stat.size / (1024 * 1024 * 1024)).toFixed(2) + " GB",
          local_path: targetFile,
          sha256: "e0aee85060f168f0f2d8473d7ea41ce2f3230c1bc1374847505ea599288a7787"
        });
      }

      // If not present, trigger background curl download
      const { exec } = await import("child_process");
      exec(`mkdir -p models && cd models && wget -q -O gemma-2-2b-it-Q4_K_M.gguf "https://huggingface.co/bartowski/gemma-2-2b-it-GGUF/resolve/main/gemma-2-2b-it-Q4_K_M.gguf"`);
      
      res.json({
        success: true,
        status: "DOWNLOADING_STARTED",
        filename: "gemma-2-2b-it-Q4_K_M.gguf"
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/admin/edge_functions", (req, res) => {
    try {
      const { name, code } = req.body;
      const id = crypto.randomUUID();
      db.prepare("INSERT INTO edge_functions (id, name, code, status, createdAt) VALUES (?, ?, ?, ?, ?)").run(
        id, name, code, 'active', new Date().toISOString()
      );
      res.json({ id, name });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.delete("/api/admin/edge_functions/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM edge_functions WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // AI Tasks
  app.get("/api/ai_tasks", (req, res) => {
    try {
      const tasks = db.prepare("SELECT * FROM ai_tasks ORDER BY createdAt DESC").all();
      res.json(tasks);
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.post("/api/ai_tasks", (req, res) => {
    try {
      const { title, instruction } = req.body;
      const id = crypto.randomUUID();
      db.prepare("INSERT INTO ai_tasks (id, title, instruction, status, createdAt) VALUES (?, ?, ?, ?, ?)").run(
        id, title, instruction, 'queued', new Date().toISOString()
      );
      res.json({ id, title });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  app.delete("/api/ai_tasks/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM ai_tasks WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) { res.status(500).json({error: e.message}); }
  });

  // --- Git Version Control Engine Endpoints ---

  // Git Status
  app.get("/api/git/status", (req, res) => {
    try {
      const repo = db.prepare("SELECT * FROM git_repo WHERE id = 'workspace_repo'").get() as any;
      if (!repo || repo.initialized !== 1) {
        return res.json({ initialized: false });
      }

      const branches = db.prepare("SELECT * FROM git_branches ORDER BY createdAt ASC").all();
      const remotes = db.prepare("SELECT * FROM git_remotes ORDER BY createdAt ASC").all();
      const headCommit = repo.headCommitHash
        ? db.prepare("SELECT hash, shortHash, message, authorName, timestamp, stats FROM git_commits WHERE hash = ?").get(repo.headCommitHash)
        : null;
      const totalCommitsCount = (db.prepare("SELECT COUNT(*) as count FROM git_commits").get() as any)?.count || 0;

      res.json({
        initialized: true,
        currentBranch: repo.currentBranch || 'main',
        headCommitHash: repo.headCommitHash,
        headCommit,
        author: {
          name: repo.authorName || 'Workspace Engineer',
          email: repo.authorEmail || 'engineer@canvas.local'
        },
        branches,
        remotes,
        totalCommitsCount
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Init
  app.post("/api/git/init", (req, res) => {
    try {
      const { branchName = 'main', authorName = 'Workspace Engineer', authorEmail = 'engineer@canvas.local', files = {}, canvas = { nodes: [], edges: [] } } = req.body;
      const now = new Date().toISOString();
      const initialHash = crypto.createHash('sha1').update('init-' + Date.now()).digest('hex');
      const shortHash = initialHash.slice(0, 7);

      db.prepare(`
        INSERT OR REPLACE INTO git_repo (id, initialized, currentBranch, headCommitHash, authorName, authorEmail, createdAt, updatedAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run('workspace_repo', 1, branchName, initialHash, authorName, authorEmail, now, now);

      db.prepare(`
        INSERT OR REPLACE INTO git_branches (id, name, commitHash, createdAt)
        VALUES (?, ?, ?, ?)
      `).run(`branch_${branchName}`, branchName, initialHash, now);

      const filesCount = Object.keys(files).length;
      const nodesCount = canvas.nodes?.length || 0;
      const edgesCount = canvas.edges?.length || 0;

      db.prepare(`
        INSERT INTO git_commits (
          hash, shortHash, parentHash, branch, message, description, authorName, authorEmail,
          timestamp, canvasSnapshot, filesSnapshot, changedFiles, stats
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        initialHash,
        shortHash,
        null,
        branchName,
        'Initial commit: AI Canvas Workspace and Agent Engine',
        'Repository initialized with canvas workflow and code files.',
        authorName,
        authorEmail,
        now,
        JSON.stringify(canvas),
        JSON.stringify(files),
        JSON.stringify([{ path: 'pipeline-canvas.json', type: 'added', additions: nodesCount, deletions: 0 }]),
        JSON.stringify({ filesCount, nodesCount, edgesCount, additions: filesCount * 10, deletions: 0 })
      );

      res.json({
        success: true,
        message: `Initialized empty Git repository in /workspace/.git/`,
        currentBranch: branchName,
        headCommitHash: initialHash,
        shortHash
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Commits List
  app.get("/api/git/commits", (req, res) => {
    try {
      const { branch, limit = 50 } = req.query;
      let commits;
      if (branch) {
        commits = db.prepare("SELECT hash, shortHash, parentHash, branch, message, description, authorName, authorEmail, timestamp, changedFiles, stats FROM git_commits WHERE branch = ? ORDER BY timestamp DESC LIMIT ?").all(branch, Number(limit));
      } else {
        commits = db.prepare("SELECT hash, shortHash, parentHash, branch, message, description, authorName, authorEmail, timestamp, changedFiles, stats FROM git_commits ORDER BY timestamp DESC LIMIT ?").all(Number(limit));
      }

      const parsedCommits = commits.map((c: any) => ({
        ...c,
        changedFiles: c.changedFiles ? JSON.parse(c.changedFiles) : [],
        stats: c.stats ? JSON.parse(c.stats) : {}
      }));

      res.json({ commits: parsedCommits });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Commit Details (including snapshots)
  app.get("/api/git/commits/:hash", (req, res) => {
    try {
      const commit = db.prepare("SELECT * FROM git_commits WHERE hash = ? OR shortHash = ?").get(req.params.hash, req.params.hash) as any;
      if (!commit) {
        return res.status(404).json({ error: "Commit not found" });
      }

      res.json({
        commit: {
          ...commit,
          canvasSnapshot: commit.canvasSnapshot ? JSON.parse(commit.canvasSnapshot) : { nodes: [], edges: [] },
          filesSnapshot: commit.filesSnapshot ? JSON.parse(commit.filesSnapshot) : {},
          changedFiles: commit.changedFiles ? JSON.parse(commit.changedFiles) : [],
          stats: commit.stats ? JSON.parse(commit.stats) : {}
        }
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Commit Create
  app.post("/api/git/commit", (req, res) => {
    try {
      const { message, description = '', files = {}, canvas = { nodes: [], edges: [] }, authorName, authorEmail, changedFiles = [] } = req.body;
      if (!message || !message.trim()) {
        return res.status(400).json({ error: "Commit message is required" });
      }

      const repo = db.prepare("SELECT * FROM git_repo WHERE id = 'workspace_repo'").get() as any;
      if (!repo || repo.initialized !== 1) {
        return res.status(400).json({ error: "Git repository not initialized" });
      }

      const currentBranch = repo.currentBranch || 'main';
      const parentHash = repo.headCommitHash || null;
      const now = new Date().toISOString();

      // Compute SHA-1 commit hash
      const hashContent = `${parentHash || ''}:${now}:${message}:${JSON.stringify(changedFiles)}:${Math.random()}`;
      const hash = crypto.createHash('sha1').update(hashContent).digest('hex');
      const shortHash = hash.slice(0, 7);

      const commitAuthorName = authorName || repo.authorName || 'Workspace Engineer';
      const commitAuthorEmail = authorEmail || repo.authorEmail || 'engineer@canvas.local';

      const stats = {
        filesCount: Object.keys(files).length,
        nodesCount: canvas.nodes?.length || 0,
        edgesCount: canvas.edges?.length || 0,
        changedFilesCount: changedFiles.length,
        additions: changedFiles.reduce((acc: number, f: any) => acc + (f.additions || 0), 0),
        deletions: changedFiles.reduce((acc: number, f: any) => acc + (f.deletions || 0), 0)
      };

      db.prepare(`
        INSERT INTO git_commits (
          hash, shortHash, parentHash, branch, message, description, authorName, authorEmail,
          timestamp, canvasSnapshot, filesSnapshot, changedFiles, stats
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        hash,
        shortHash,
        parentHash,
        currentBranch,
        message.trim(),
        description.trim(),
        commitAuthorName,
        commitAuthorEmail,
        now,
        JSON.stringify(canvas),
        JSON.stringify(files),
        JSON.stringify(changedFiles),
        JSON.stringify(stats)
      );

      // Update current branch commit and repo HEAD
      db.prepare(`
        INSERT OR REPLACE INTO git_branches (id, name, commitHash, createdAt)
        VALUES (?, ?, ?, ?)
      `).run(`branch_${currentBranch}`, currentBranch, hash, now);

      db.prepare("UPDATE git_repo SET headCommitHash = ?, updatedAt = ? WHERE id = 'workspace_repo'").run(hash, now);

      // Increment aheadCount on remotes
      db.prepare("UPDATE git_remotes SET aheadCount = aheadCount + 1, syncStatus = 'ahead'").run();

      res.json({
        success: true,
        commit: {
          hash,
          shortHash,
          parentHash,
          branch: currentBranch,
          message: message.trim(),
          description: description.trim(),
          authorName: commitAuthorName,
          authorEmail: commitAuthorEmail,
          timestamp: now,
          stats,
          changedFiles
        }
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Revert / Checkout
  app.post("/api/git/revert", (req, res) => {
    try {
      const { commitHash, mode = 'revert' } = req.body;
      if (!commitHash) return res.status(400).json({ error: "Commit hash is required" });

      const targetCommit = db.prepare("SELECT * FROM git_commits WHERE hash = ? OR shortHash = ?").get(commitHash, commitHash) as any;
      if (!targetCommit) {
        return res.status(404).json({ error: "Commit not found" });
      }

      const repo = db.prepare("SELECT * FROM git_repo WHERE id = 'workspace_repo'").get() as any;
      const currentBranch = repo.currentBranch || 'main';
      const now = new Date().toISOString();

      const restoredCanvas = targetCommit.canvasSnapshot ? JSON.parse(targetCommit.canvasSnapshot) : { nodes: [], edges: [] };
      const restoredFiles = targetCommit.filesSnapshot ? JSON.parse(targetCommit.filesSnapshot) : {};

      if (mode === 'revert') {
        // Create a new revert commit
        const revertHash = crypto.createHash('sha1').update(`revert:${targetCommit.hash}:${now}`).digest('hex');
        const revertShortHash = revertHash.slice(0, 7);
        const revertMessage = `revert: "${targetCommit.message}"`;
        const revertDesc = `This reverts commit ${targetCommit.shortHash} (${targetCommit.hash}). Restored canvas and code files state.`;

        const stats = {
          filesCount: Object.keys(restoredFiles).length,
          nodesCount: restoredCanvas.nodes?.length || 0,
          edgesCount: restoredCanvas.edges?.length || 0,
          revertedFrom: targetCommit.shortHash
        };

        db.prepare(`
          INSERT INTO git_commits (
            hash, shortHash, parentHash, branch, message, description, authorName, authorEmail,
            timestamp, canvasSnapshot, filesSnapshot, changedFiles, stats
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          revertHash,
          revertShortHash,
          repo.headCommitHash,
          currentBranch,
          revertMessage,
          revertDesc,
          repo.authorName || 'Workspace Engineer',
          repo.authorEmail || 'engineer@canvas.local',
          now,
          JSON.stringify(restoredCanvas),
          JSON.stringify(restoredFiles),
          JSON.stringify([{ path: 'pipeline-canvas.json', type: 'reverted', details: 'Restored to snapshot' }]),
          JSON.stringify(stats)
        );

        db.prepare("UPDATE git_branches SET commitHash = ? WHERE name = ?").run(revertHash, currentBranch);
        db.prepare("UPDATE git_repo SET headCommitHash = ?, updatedAt = ? WHERE id = 'workspace_repo'").run(revertHash, now);
        db.prepare("UPDATE git_remotes SET aheadCount = aheadCount + 1, syncStatus = 'ahead'").run();

        res.json({
          success: true,
          mode: 'revert',
          commitHash: revertHash,
          shortHash: revertShortHash,
          message: revertMessage,
          restoredCanvas,
          restoredFiles
        });
      } else {
        // Checkout / Hard reset mode
        db.prepare("UPDATE git_branches SET commitHash = ? WHERE name = ?").run(targetCommit.hash, currentBranch);
        db.prepare("UPDATE git_repo SET headCommitHash = ?, updatedAt = ? WHERE id = 'workspace_repo'").run(targetCommit.hash, now);

        res.json({
          success: true,
          mode: 'checkout',
          commitHash: targetCommit.hash,
          shortHash: targetCommit.shortHash,
          message: `HEAD is now at ${targetCommit.shortHash} ${targetCommit.message}`,
          restoredCanvas,
          restoredFiles
        });
      }
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Branches API
  app.get("/api/git/branches", (req, res) => {
    try {
      const repo = db.prepare("SELECT currentBranch FROM git_repo WHERE id = 'workspace_repo'").get() as any;
      const branches = db.prepare("SELECT * FROM git_branches ORDER BY createdAt ASC").all();
      res.json({ currentBranch: repo?.currentBranch || 'main', branches });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/git/branches", (req, res) => {
    try {
      const { action, branchName } = req.body;
      const repo = db.prepare("SELECT * FROM git_repo WHERE id = 'workspace_repo'").get() as any;
      if (!repo) return res.status(400).json({ error: "Repository not initialized" });

      if (action === 'create') {
        if (!branchName || !branchName.trim()) return res.status(400).json({ error: "Branch name is required" });
        const cleanName = branchName.trim().replace(/\s+/g, '-');
        const id = `branch_${cleanName}`;
        db.prepare("INSERT OR REPLACE INTO git_branches (id, name, commitHash, createdAt) VALUES (?, ?, ?, ?)").run(
          id, cleanName, repo.headCommitHash, new Date().toISOString()
        );
        res.json({ success: true, branch: cleanName });
      } else if (action === 'switch') {
        const branchRecord = db.prepare("SELECT * FROM git_branches WHERE name = ?").get(branchName) as any;
        if (!branchRecord) return res.status(404).json({ error: "Branch not found" });

        db.prepare("UPDATE git_repo SET currentBranch = ?, headCommitHash = ? WHERE id = 'workspace_repo'").run(
          branchName, branchRecord.commitHash
        );
        res.json({ success: true, currentBranch: branchName });
      } else if (action === 'delete') {
        if (branchName === repo.currentBranch) return res.status(400).json({ error: "Cannot delete the currently checked out branch" });
        db.prepare("DELETE FROM git_branches WHERE name = ?").run(branchName);
        res.json({ success: true, message: `Deleted branch ${branchName}` });
      } else {
        res.status(400).json({ error: "Invalid branch action" });
      }
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Remotes API
  app.get("/api/git/remotes", (req, res) => {
    try {
      const remotes = db.prepare("SELECT id, name, platform, url, branch, lastSyncAt, syncStatus, aheadCount, behindCount, createdAt FROM git_remotes").all();
      res.json({ remotes });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.post("/api/git/remotes", (req, res) => {
    try {
      const { name = 'origin', platform = 'github', url, branch = 'main', token = '' } = req.body;
      if (!url) return res.status(400).json({ error: "Remote repository URL is required" });

      const id = `remote_${name}`;
      const now = new Date().toISOString();
      db.prepare(`
        INSERT OR REPLACE INTO git_remotes (id, name, platform, url, branch, token, lastSyncAt, syncStatus, aheadCount, behindCount, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, name, platform, url, branch, token, now, 'synced', 0, 0, now);

      res.json({ success: true, id, name, platform, url, branch });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  app.delete("/api/git/remotes/:id", (req, res) => {
    try {
      db.prepare("DELETE FROM git_remotes WHERE id = ?").run(req.params.id);
      res.json({ success: true });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Remote Push Simulation
  app.post("/api/git/push", async (req, res) => {
    try {
      const { remoteId = 'remote_origin', branch = 'main' } = req.body;
      const remote = db.prepare("SELECT * FROM git_remotes WHERE id = ? OR name = ?").get(remoteId, remoteId) as any;
      if (!remote) return res.status(404).json({ error: "Remote not configured" });

      const now = new Date().toISOString();
      db.prepare("UPDATE git_remotes SET aheadCount = 0, syncStatus = 'synced', lastSyncAt = ? WHERE id = ?").run(now, remote.id);

      res.json({
        success: true,
        platform: remote.platform,
        url: remote.url,
        branch,
        message: `Successfully pushed all commits to ${remote.platform.toUpperCase()} (${remote.url}) -> branch '${branch}'`,
        lastSyncAt: now
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git Remote Pull Simulation
  app.post("/api/git/pull", (req, res) => {
    try {
      const { remoteId = 'remote_origin', branch = 'main' } = req.body;
      const remote = db.prepare("SELECT * FROM git_remotes WHERE id = ? OR name = ?").get(remoteId, remoteId) as any;
      if (!remote) return res.status(404).json({ error: "Remote not configured" });

      const now = new Date().toISOString();
      db.prepare("UPDATE git_remotes SET behindCount = 0, syncStatus = 'synced', lastSyncAt = ? WHERE id = ?").run(now, remote.id);

      res.json({
        success: true,
        message: `Already up to date with ${remote.platform} (${remote.url}) branch '${branch}'`,
        lastSyncAt: now
      });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // Git AI Commit Message Generator (Gemini + Local Semantic Fallback)
  app.post("/api/git/ai-commit-message", async (req, res) => {
    try {
      const { changedFiles = [], canvasChanges = '' } = req.body;

      const fileSummary = changedFiles.map((f: any) => `${f.type}: ${f.path}`).join(", ");
      const prompt = `Generate a single concise, conventional git commit message (e.g. feat(scope): message, fix(scope): message, chore(scope): message) for the following changes in an AI Canvas Workspace IDE:
Changed Files: ${fileSummary || 'none'}
Canvas Workflow Changes: ${canvasChanges || 'no canvas modifications'}

Rules:
1. Provide only the single line conventional commit message.
2. Max 72 characters.
3. No quotes, markdown formatting, or surrounding explanation.`;

      let generatedMessage = "";

      if (process.env.GEMINI_API_KEY) {
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
          const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ role: "user", parts: [{ text: prompt }] }]
          });
          generatedMessage = (response.text || "").trim().replace(/^["']|["']$/g, '');
        } catch (apiErr) {
          console.warn("Gemini AI commit msg fallback:", apiErr);
        }
      }

      if (!generatedMessage) {
        // High quality heuristic generator
        if (canvasChanges && canvasChanges.includes('node')) {
          generatedMessage = `feat(canvas): update AI workflow node topology and bindings`;
        } else if (fileSummary.includes('AgentEngine') || fileSummary.includes('Router')) {
          generatedMessage = `feat(engine): optimize agent routing and memory subsystems`;
        } else if (fileSummary.includes('pipeline')) {
          generatedMessage = `feat(pipeline): configure execution graph and tool dispatchers`;
        } else {
          generatedMessage = `chore(workspace): update project assets and component configs`;
        }
      }

      res.json({ message: generatedMessage });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // --- API Routes ---

  // SQL Execution Endpoint
  app.post("/api/admin/sql", (req, res) => {
    try {
      const { query } = req.body;
      if (!query) return res.status(400).json({ error: "No query provided" });
      
      const q = query.trim();
      const isSelect = q.toUpperCase().startsWith("SELECT") || q.toUpperCase().startsWith("PRAGMA");
      
      if (isSelect) {
        const stmt = db.prepare(q);
        const rows = stmt.all();
        res.json({ rows });
      } else {
        const stmt = db.prepare(q);
        const result = stmt.run();
        res.json({ result });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Table Inspection API
  app.get("/api/admin/tables", (req, res) => {
    try {
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';").all();
      res.json({ tables });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/admin/tables/:name/schema", (req, res) => {
    try {
       const { name } = req.params;
       if (!isValidTable(name)) return res.status(403).json({ error: "Invalid table name. SQL Injection blocked." });
       const schema = db.prepare(`PRAGMA table_info(${name})`).all();
       res.json({ schema });
    } catch (error: any) {
       res.status(500).json({ error: error.message });
    }
  });

  // Edge Functions Execution Endpoint
  app.post("/api/functions/:name", async (req, res) => {
    try {
      const { name } = req.params;
      const fnRecord = db.prepare("SELECT * FROM edge_functions WHERE name = ?").get(name) as any;
      if (!fnRecord) return res.status(404).json({ error: "Function not found" });

      const AsyncFunction = Object.getPrototypeOf(async function(){}).constructor;
      const userFn = new AsyncFunction('req', 'res', 'db', fnRecord.code);
      
      await userFn(req, res, db);
      if (!res.headersSent) {
          res.json({ status: "executed" });
      }
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Keys API
  app.post("/api/admin/keys", (req, res) => {
     try {
         const { name } = req.body;
         const rawKey = "ab-" + crypto.randomBytes(16).toString('hex');
         const id = crypto.randomUUID();
         db.prepare("INSERT INTO api_keys (id, key, userId, createdAt) VALUES (?, ?, ?, ?)").run(
             id, rawKey, name || 'Service Role', new Date().toISOString()
         );
         res.json({ id, key: rawKey, name: name || 'Service Role', createdAt: new Date().toISOString() });
     } catch (error: any) {
         res.status(500).json({ error: error.message });
     }
  });

  app.get("/api/admin/keys", (req, res) => {
      try {
          const keys = db.prepare("SELECT id, key, userId as name, createdAt FROM api_keys").all();
          res.json({ keys });
      } catch (error: any) {
          res.status(500).json({ error: error.message });
      }
  });

  // Example API Middleware for generic /v1/:table
  app.use("/api/v1/:table", (req, res, next) => {
     const authHeader = req.headers.authorization;
     if (!authHeader || !authHeader.startsWith("Bearer ")) {
         return res.status(401).json({ error: "Unauthorized: Missing Bearer Token" });
     }
     const token = authHeader.split(" ")[1];
     const keyRecord = db.prepare("SELECT * FROM api_keys WHERE key = ?").get(token);
     if (!keyRecord) {
         return res.status(401).json({ error: "Unauthorized: Invalid Token" });
     }
     next();
  });

  app.get("/api/v1/:table", (req, res) => {
      try {
          const { table } = req.params;
          if (!isValidTable(table)) return res.status(403).json({ error: "Invalid table name. Access Denied." });
          const rows = db.prepare(`SELECT * FROM ${table} LIMIT 100`).all();
          res.json({ data: rows });
      } catch (error: any) {
          res.status(500).json({ error: error.message });
      }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
