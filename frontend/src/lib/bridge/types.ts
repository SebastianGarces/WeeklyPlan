export type BridgeEventType =
  | "wcm:navigate"
  | "wcm:action-complete"
  | "wcm:ready"
  | "wcm:route-change"
  | "wcm:resize"
  | "wcm:error"
  | "host:theme-change"
  | "host:session-update"
  | "host:auth-token"
  | "host:navigate";

export interface BridgeEvent {
  type: BridgeEventType;
  payload?: Record<string, unknown>;
  source: "wcm" | "host";
  timestamp: number;
}
