// AI Assistant Panel Component
import React, { useState } from "react";
import { observer } from "mobx-react-lite";
import { useDesktopStore } from "../../stores/desktop-store";

const AiAssistantPanel: React.FC = observer(() => {
  const store = useDesktopStore();
  const [input, setInput] = useState("");

  const handleSend = async () => {
    if (!input.trim()) return;
    // Append user message
    store.addAiMessage({ role: "user", content: input });
    setInput("");
    store.setAiRunning(true);
    store.setAiStatusMessage("Thinking…");
    try {
      const resp = await fetch(`${store.apiBaseUrl}/api/ai/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: input, history: store.aiConversation }),
      });
      const data = await resp.json();
      store.addAiMessage({ role: "assistant", content: data.content });
      if (Array.isArray(data.actions)) {
        await store.executeAiActions(data.actions);
      }
    } catch (e) {
      store.addAiMessage({ role: "assistant", content: "Error communicating with AI backend." });
    } finally {
      store.setAiRunning(false);
      store.setAiStatusMessage("");
    }
  };

  const handleClear = () => store.clearAiConversation();
  const handleStop = () => {
    store.setAiRunning(false);
    store.setAiStatusMessage("Execution stopped by user.");
  };

  if (!store.aiPanelOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-lg flex flex-col z-50">
      <div className="flex items-center justify-between p-2 border-b">
        <h3 className="text-lg font-medium">AI Assistant</h3>
        <div className="flex space-x-2">
          <button onClick={handleClear} title="Clear" className="text-sm text-gray-600">✖️</button>
          <button onClick={handleStop} title="Stop" className="text-sm text-gray-600">⏹️</button>
          <button onClick={() => store.setAiPanelOpen(false)} title="Close" className="text-sm text-gray-600">❌</button>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {store.aiConversation.map((msg, i) => (
          <div key={i} className={msg.role === "assistant" ? "text-blue-700" : "text-gray-800"}>
            <strong>{msg.role === "assistant" ? "AI" : "You"}:</strong> {msg.content}
          </div>
        ))}
      </div>
      {store.aiRunning && (
        <div className="p-1 text-sm text-green-600">{store.aiStatusMessage || "Processing…"}</div>
      )}
      <div className="p-2 border-t flex">
        <input
          type="text"
          className="flex-1 border rounded p-1 mr-2"
          placeholder="Ask the AI..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter") handleSend(); }}
        />
        <button onClick={handleSend} className="bg-blue-500 text-white px-3 rounded" disabled={store.aiRunning}>Send</button>
      </div>
    </div>
  );
});

export default AiAssistantPanel;
