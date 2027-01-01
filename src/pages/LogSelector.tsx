import { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppStore } from "../store/useAppStore";
import { STANZAS, CATEGORIES } from "../constants/stanzas";
import { PageWrapper } from "../components/PageWrapper";
import { useT } from "../i18n/useT";
import { CategoryIcon } from "../components/CategoryIcon";

const cardV = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  show:   { opacity: 1, scale: 1,    y: 0 },
};
const container = { show: { transition: { staggerChildren: 0.025 } } };
const ALL = "All";

export function LogSelector() {
  const { enabledStanzas, toggleStanza, enableCategory, disableCategory, disableAll } = useAppStore();
  const t = useT();
  const l = t.logTypes;
  const [activeCategory, setActiveCategory] = useState<string>(ALL);

  const allCategories = [ALL, ...CATEGORIES];
  const filtered = useMemo(
    () => activeCategory === ALL ? STANZAS : STANZAS.filter(s => s.category === activeCategory),
    [activeCategory]
  );

  function handleSelectAll() {
    STANZAS.forEach(s => { if (!enabledStanzas.has(s.name)) toggleStanza(s.name); });
  }

  function handleCategoryToggle() {
    if (activeCategory === ALL) return;
    const names = STANZAS.filter(s => s.category === activeCategory).map(s => s.name);
    const allEnabled = names.every(n => enabledStanzas.has(n));
    allEnabled ? disableCategory(activeCategory, names) : enableCategory(activeCategory, names);
  }

  return (
    <PageWrapper>
      <div className="flex flex-col h-full p-8">
        <div className="flex items-start justify-between mb-6">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-widest mb-1" style={{ color: "var(--v3)" }}>
              {l.category}
            </p>
            <h1 className="text-2xl font-semibold tracking-tight" style={{ color: "var(--v1)" }}>{l.title}</h1>
            <p className="text-[13px] mt-1" style={{ color: "var(--v3)" }}>
              <span className="font-mono text-v-blue">{enabledStanzas.size}</span>
              <span> {l.of} {STANZAS.length} {l.selected}</span>
            </p>
          </div>
          <div className="flex gap-2 mt-1">
            {activeCategory !== ALL && (
              <button onClick={handleCategoryToggle} className="v-btn v-btn-ghost text-[12px] py-1.5">
                {l.toggleAll}
              </button>
            )}
            <button onClick={handleSelectAll} className="v-btn v-btn-ghost text-[12px] py-1.5">{l.selectAll}</button>
            <button onClick={disableAll}       className="v-btn v-btn-ghost text-[12px] py-1.5">{l.clear}</button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-1.5 mb-5">
          {allCategories.map(cat => {
            const catList = cat === ALL ? STANZAS : STANZAS.filter(s => s.category === cat);
            const count   = catList.filter(s => enabledStanzas.has(s.name)).length;
            const active  = activeCategory === cat;
            return (
              <button key={cat} onClick={() => setActiveCategory(cat)}
                className="px-3 py-1 rounded-md text-[12px] border transition-all duration-150"
                style={{
                  background:   active ? "var(--bg-3)" : "transparent",
                  borderColor:  active ? "var(--border-3)" : "var(--border)",
                  color:        active ? "var(--v1)" : "var(--v3)",
                }}
              >
                {cat}
                {count > 0 && <span className="ml-1.5 font-mono text-v-blue">{count}</span>}
              </button>
            );
          })}
        </div>

        {/* Cards grid */}
        <div className="flex-1 overflow-auto -mx-1 px-1">
          <AnimatePresence mode="wait">
            <motion.div key={activeCategory} variants={container} initial="hidden" animate="show"
              className="grid grid-cols-3 gap-2">
              {filtered.map(stanza => {
                const enabled = enabledStanzas.has(stanza.name);
                return (
                  <motion.button key={stanza.name} variants={cardV}
                    onClick={() => toggleStanza(stanza.name)}
                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                    transition={{ duration: 0.12 }}
                    className="text-left p-4 rounded-xl border transition-all duration-200"
                    style={enabled
                      ? { background: "rgba(0,112,243,0.05)", borderColor: "rgba(0,112,243,0.3)",
                          boxShadow: "0 0 0 1px rgba(0,112,243,0.15), 0 4px 20px rgba(0,112,243,0.08)" }
                      : { background: "var(--card-bg)", borderColor: "var(--border)" }
                    }
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="leading-none" style={{ color: enabled ? "#0070F3" : "var(--v3)" }}>
                        <CategoryIcon category={stanza.category} size={16} />
                      </span>
                      <div className="w-3.5 h-3.5 rounded-full border-2 transition-all duration-150"
                        style={enabled
                          ? { background: "#0070F3", borderColor: "#0070F3" }
                          : { background: "transparent", borderColor: "var(--border-3)" }
                        } />
                    </div>
                    <p className="text-[12px] font-mono font-medium leading-tight mb-2.5 truncate"
                      style={{ color: enabled ? "#0070F3" : "var(--v2)" }}>
                      {stanza.name.replace(".log", "")}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="v-tag v-tag-blue">{stanza.index}</span>
                      <span className="v-tag truncate max-w-[120px]">{stanza.sourcetype}</span>
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </PageWrapper>
  );
}
