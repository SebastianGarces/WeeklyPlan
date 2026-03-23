export type BridgeEventType =
  | "wcm:navigate"
  | "wcm:action-complete"
  | "host:theme-change"
  | "host:session-update";

export interface BridgeEvent {
  type: BridgeEventType;
  payload?: Record<string, unknown>;
  source: "wcm" | "host";
  timestamp: number;
}
