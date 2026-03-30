import React from "react";

interface MockSidebarProps {
  activeIndex: number;
}

const navItems = [
  { label: "My Commits", icon: "◎" },
  { label: "Plan Overview", icon: "✎" },
  { label: "Reconciliation", icon: "⇌" },
  { label: "Week History", icon: "↻" },
  { label: "My Analytics", icon: "▥" },
];

const managementItems = [
  { label: "Team Dashboard", icon: "⊞" },
  { label: "Weekly Report", icon: "☷" },
];

export const MockSidebar: React.FC<MockSidebarProps> = ({ activeIndex }) => {
  return (
    <div
      style={{
        width: 240,
        backgroundColor: "#1A1A2E",
        display: "flex",
        flexDirection: "column",
        flexShrink: 0,
        borderRight: "1px solid rgba(255,255,255,0.05)",
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          padding: "20px 20px 16px",
        }}
      >
        <div
          style={{
            width: 32,
            height: 32,
            borderRadius: 8,
            backgroundColor: "#2563EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 14,
            color: "white",
          }}
        >
          ◎
        </div>
        <span style={{ fontSize: 15, fontWeight: 700, color: "white" }}>
          WeeklyPlan
        </span>
      </div>

      {/* Planning */}
      <div style={{ padding: "0 12px" }}>
        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: "rgba(255,255,255,0.25)",
            letterSpacing: 1.2,
            padding: "16px 12px 8px",
          }}
        >
          PLANNING
        </div>
        {navItems.map((item, i) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "8px 12px",
              borderRadius: 6,
              fontSize: 13,
              color: activeIndex === i ? "white" : "rgba(255,255,255,0.35)",
              backgroundColor: activeIndex === i ? "#25254A" : "transparent",
              fontWeight: activeIndex === i ? 500 : 400,
            }}
          >
            <span style={{ fontSize: 14 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}

        <div
          style={{
            fontSize: 10,
            fontWeight: 600,
            color: "rgba(255,255,255,0.25)",
            letterSpacing: 1.2,
            padding: "20px 12px 8px",
          }}
        >
          MANAGEMENT
        </div>
        {managementItems.map((item, i) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              padding: "8px 12px",
              borderRadius: 6,
              fontSize: 13,
              color: activeIndex === 5 + i ? "white" : "rgba(255,255,255,0.35)",
              backgroundColor: activeIndex === 5 + i ? "#25254A" : "transparent",
              fontWeight: activeIndex === 5 + i ? 500 : 400,
            }}
          >
            <span style={{ fontSize: 14 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>

      {/* User */}
      <div style={{ marginTop: "auto", borderTop: "1px solid #25254A", padding: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 4px" }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 600,
              color: "white",
            }}
          >
            JM
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 500, color: "white" }}>Jordan Manager</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.3)" }}>manager</div>
          </div>
        </div>
      </div>
    </div>
  );
};
