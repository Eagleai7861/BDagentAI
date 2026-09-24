import React from "react";
import { CodeMirrorBridge } from "./CodeMirrorBridge";
import { LivePreviewView } from "./LivePreviewView";
import { useWorkspaceStore } from "../../store/workspaceStore";

export function SplitPaneSynchronizer({
  activeFile = "src/main.tsx",
}: {
  activeFile?: string;
}) {
  const files = useWorkspaceStore((s) => s.files);
  const setFile = useWorkspaceStore((s) => s.setFile);

  // Extract just the filename or correct path to match our mock files
  let normalizedFile = activeFile;
  if (!files[activeFile]) {
    const name = activeFile.split("/").pop() || activeFile;
    normalizedFile = `src/components/${name}`;
  }

  const handleCodeChange = (newCode: string) => {
    setFile(normalizedFile, newCode);
  };

  const currentCode =
    files[normalizedFile] ||
    `// Create new component: ${activeFile}\n\nexport function Component() {\n  return <div>New Node</div>;\n}\n`;

  return (
    <div className="h-full w-full bg-[#1e1e1e] flex flex-col">
      <div className="h-[60%] md:h-1/2 border-b border-[#333]">
        <CodeMirrorBridge
          filename={activeFile}
          initialCode={currentCode}
          onChangeCode={handleCodeChange}
        />
      </div>
      <div className="h-[40%] md:h-1/2 relative bg-white">
        <LivePreviewView />
      </div>
    </div>
  );
}
