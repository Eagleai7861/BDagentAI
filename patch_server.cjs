const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const regex = /      \/\/ Spawn Python Engine for Gemma GGUF Reasoning(.*?)      if \(!parsed\) {/s;
code = code.replace(regex, `      // Spawn Python Engine for Gemma GGUF Reasoning & Inference
      let parsed: any = null;
      if (!parsed) {`);

fs.writeFileSync('server.ts', code);
