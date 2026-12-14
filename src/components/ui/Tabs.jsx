import { useState, useId, useRef } from "react";

// TABS: give it a list like [{ id, label, content }] and it shows one
// panel at a time. The tab buttons use the proper ARIA roles so a
// screen reader announces them as tabs. Keyboard: Left / Right arrows move
// between tabs, Home / End jump to the first / last (the pattern from the ARIA guide).
export default function Tabs({ tabs, startTab }) {
  const baseId = useId();
  const [activeId, setActiveId] = useState(startTab || tabs[0].id);
  const tabRefs = useRef({});

  const activeTab = tabs.find((tab) => tab.id === activeId) || tabs[0];

  const handleKeyDown = (e) => {
    const index = tabs.findIndex((tab) => tab.id === activeTab.id);
    let next = null;

    if (e.key === "ArrowRight") next = (index + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;

    if (next !== null) {
      e.preventDefault();
      setActiveId(tabs[next].id);
      tabRefs.current[tabs[next].id]?.focus();
    }
  };

  return (
    <div>
      <div className="ui-tabs" role="tablist" onKeyDown={handleKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            id={baseId + "-tab-" + tab.id}
            aria-selected={tab.id === activeTab.id}
            aria-controls={baseId + "-panel-" + tab.id}
            tabIndex={tab.id === activeTab.id ? 0 : -1}
            className={"ui-tab" + (tab.id === activeTab.id ? " ui-tab--active" : "")}
            onClick={() => setActiveId(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div
        role="tabpanel"
        id={baseId + "-panel-" + activeTab.id}
        aria-labelledby={baseId + "-tab-" + activeTab.id}
        className="ui-tabpanel"
      >
        {activeTab.content}
      </div>
    </div>
  );
}
