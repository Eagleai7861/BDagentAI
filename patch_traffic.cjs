const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const trafficLogic = `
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
    .then(data => console.log(\`[Ghost Traffic Robot] Simulated guest query executed. ID: \${data?.message?.id || 'unknown'}\`))
    .catch(e => console.error(\`[Ghost Traffic Robot] Execution failed:\`, e.message));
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
`;

code = code.replace(
  /  app\.get\("\/api\/aiza\/keep-alive\/status", \(req, res\) => \{[\s\S]*?\}\);/,
  match => match + "\n" + trafficLogic
);

fs.writeFileSync('server.ts', code);
