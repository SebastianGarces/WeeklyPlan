import React from "react";

interface MockBrowserProps {
  url: string;
  children: React.ReactNode;
}

export const MockBrowser: React.FC<MockBrowserProps> = ({ url, children }) => {
  return (
    <div
      style={{
        width: 1920,
        height: 1080,
        backgroundColor: "#1A1A2E",
        display: "flex",
        flexDirection: "column",
        fontFamily: "Inter, system-ui, sans-serif",
      }}
    >
      {/* Title bar */}
      <div
        style={{
          height: 48,
          backgroundColor: "#0D0D1A",
          display: "flex",
          alignItems: "center",
          paddingLeft: 16,
          paddingRight: 16,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
          flexShrink: 0,
        }}
      >
        <div style={{ display: "flex", gap: 8 }}>
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#FF5F57" }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#FEBC2E" }} />
          <div style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: "#28C840" }} />
        </div>
        <div
          style={{
            flex: 1,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              backgroundColor: "rgba(255,255,255,0.05)",
              borderRadius: 6,
              padding: "4px 24px",
              fontSize: 12,
              color: "rgba(255,255,255,0.3)",
              fontFamily: "monospace",
            }}
          >
            {url}
          </div>
        </div>
        <div style={{ width: 60 }} />
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {children}
      </div>
    </div>
  );
};
