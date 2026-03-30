/**
 * WCM Host Adapter — embed the Weekly Commit Module in your app
 *
 * Usage:
 *   import { WCMHost } from './host-adapter';
 *   const wcm = new WCMHost({ url: 'https://wcm.example.com', container: '#wcm-container' });
 *   wcm.mount({ token: 'jwt...' });
 */

const WCM_CHANNEL = "wcm-bridge:";

interface WCMHostConfig {
  url: string;
  container: string | HTMLElement;
  hostOrigin?: string;
}

export class WCMHost {
  private iframe: HTMLIFrameElement | null = null;
  private config: WCMHostConfig;
  private listeners: Map<string, ((payload: Record<string, unknown>) => void)[]> =
    new Map();
  private boundHandleMessage: (e: MessageEvent) => void;

  constructor(config: WCMHostConfig) {
    this.config = config;
    this.boundHandleMessage = this.handleMessage.bind(this);
    window.addEventListener("message", this.boundHandleMessage);
  }

  mount(options: { token: string; route?: string }) {
    const container =
      typeof this.config.container === "string"
        ? document.querySelector(this.config.container)
        : this.config.container;

    if (!container)
      throw new Error(`Container not found: ${this.config.container}`);

    this.iframe = document.createElement("iframe");
    this.iframe.src = this.config.url + (options.route || "/commits");
    this.iframe.style.cssText = "width:100%;border:none;";
    this.iframe.setAttribute("allow", "clipboard-write");
    this.iframe.setAttribute(
      "sandbox",
      "allow-scripts allow-same-origin allow-forms allow-popups"
    );

    container.appendChild(this.iframe);

    // Inject auth when ready
    this.on("wcm:ready", () => {
      this.send("host:auth-token", { token: options.token });
    });
  }

  unmount() {
    if (this.iframe) {
      this.iframe.remove();
      this.iframe = null;
    }
    window.removeEventListener("message", this.boundHandleMessage);
  }

  send(type: string, payload?: Record<string, unknown>) {
    if (!this.iframe?.contentWindow) return;
    this.iframe.contentWindow.postMessage(
      {
        channel: WCM_CHANNEL,
        type,
        payload,
        source: "host",
        timestamp: Date.now(),
      },
      this.config.url
    );
  }

  on(
    type: string,
    handler: (payload: Record<string, unknown>) => void
  ): () => void {
    if (!this.listeners.has(type)) this.listeners.set(type, []);
    this.listeners.get(type)!.push(handler);
    return () => {
      const handlers = this.listeners.get(type);
      if (handlers) {
        const idx = handlers.indexOf(handler);
        if (idx >= 0) handlers.splice(idx, 1);
      }
    };
  }

  private handleMessage(e: MessageEvent) {
    if (
      this.config.url &&
      !e.origin.startsWith(new URL(this.config.url).origin)
    )
      return;
    if (e.data?.channel !== WCM_CHANNEL) return;

    const { type, payload } = e.data;

    // Auto-resize
    if (type === "wcm:resize" && this.iframe && payload?.height) {
      this.iframe.style.height = payload.height + "px";
    }

    // Notify listeners
    const handlers = this.listeners.get(type);
    if (handlers) handlers.forEach((h) => h(payload));
  }
}
