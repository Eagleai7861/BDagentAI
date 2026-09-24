import { getLlama, LlamaChatSession } from "node-llama-cpp";
async function test() {
  console.log("Loading model...");
  const llama = await getLlama();
  const model = await llama.loadModel({ modelPath: "models/gemma-2-2b-it-Q4_K_M.gguf" });
  const context = await model.createContext();
  const session = new LlamaChatSession({ contextSequence: context.getSequence() });
  console.log("Prompting...");
  const answer = await session.prompt("Say hello world in 3 words");
  console.log(answer);
}
test().catch(console.error);
