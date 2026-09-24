const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
  `  app.get("/api/aiza/traffic-bot/status", (req, res) => {
    res.json({ status: trafficInterval ? "running" : "stopped" });
  });

  });`,
  `  app.get("/api/aiza/traffic-bot/status", (req, res) => {
    res.json({ status: trafficInterval ? "running" : "stopped" });
  });`
);

fs.writeFileSync('server.ts', code);
