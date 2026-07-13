export type WSMessage = { type: string; [k: string]: any };

let ws: WebSocket | null = null;
let handlers: ((msg: WSMessage) => void)[] = [];

export function connectWs(url: string | undefined, token?: string) {
  if (!url) return;
  try {
    if (ws) ws.close();
    ws = new WebSocket(url);
    ws.onopen = () => {
      if (token) ws?.send(JSON.stringify({ type: "auth", token }));
    };
    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data) as WSMessage;
        handlers.forEach((h) => h(msg));
      } catch { /* ignore */ }
    };
    ws.onclose = () => { ws = null; };
  } catch (e) {
    console.error("Websocket connect failed", e);
  }
}

export function onWsMessage(fn: (msg: WSMessage) => void) {
  handlers.push(fn);
  return () => {
    handlers = handlers.filter((h) => h !== fn);
  };
}

export function sendWs(msg: WSMessage) {
  if (!ws || ws.readyState !== WebSocket.OPEN) return false;
  ws.send(JSON.stringify(msg));
  return true;
}
