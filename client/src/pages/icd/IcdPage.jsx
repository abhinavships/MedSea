// src/pages/icd/IcdPage.jsx
import { useState } from "react";
import { ICD_LIST } from "../../data/seedData";
import { useUI }    from "../../context/UIContext";
import Icon from "../../components/ui/Icon";

export default function IcdPage() {
  const { toast } = useUI();
  const [search, setSearch]     = useState("");
  const [selected, setSelected] = useState([]);

  const filtered = ICD_LIST.filter(i =>
    i.code.toLowerCase().includes(search.toLowerCase()) ||
    i.name.toLowerCase().includes(search.toLowerCase())
  );

  const toggle = (code) =>
    setSelected(s => s.includes(code) ? s.filter(c => c !== code) : [...s, code]);

  const handleAssign = () => {
    toast(`${selected.length} ICD code(s) assigned to record!`);
    setSelected([]);
  };

  return (
    <div className="fade-up">
      <div className="topbar">
        <div>
          <div className="page-title">ICD-10 Codes</div>
          <div className="page-sub">Search and assign diagnostic codes</div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:20 }}>
        {/* Code browser */}
        <div className="card">
          <div className="search-box" style={{ width:"100%", marginBottom:16 }}>
            <Icon name="search" size={14} color="var(--text-muted)" />
            <input
              placeholder="Search by code or description…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
            {filtered.length === 0 && (
              <div className="empty-state"><div className="empty-icon">🔍</div><p>No codes found</p></div>
            )}
            {filtered.map(i => {
              const isSelected = selected.includes(i.code);
              return (
                <div
                  key={i.code}
                  className="icd-item"
                  onClick={() => toggle(i.code)}
                  style={{
                    borderColor: isSelected ? "var(--s400)" : undefined,
                    background:  isSelected ? "var(--s50)" : undefined,
                  }}
                >
                  <span className="icd-code">{i.code}</span>
                  <span className="icd-name">{i.name}</span>
                  {isSelected && (
                    <span style={{ marginLeft:"auto", color:"var(--s500)", fontWeight:700 }}>✓</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected panel */}
        <div className="card">
          <div className="section-title">
            Selected ({selected.length})
          </div>

          {selected.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>Click codes to select them</p>
            </div>
          ) : (
            <>
              <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:16 }}>
                {selected.map(code => {
                  const icd = ICD_LIST.find(i => i.code === code);
                  if (!icd) return null;
                  return (
                    <div key={code} className="icd-item">
                      <span className="icd-code">{icd.code}</span>
                      <span className="icd-name" style={{ fontSize:12 }}>{icd.name}</span>
                      <span
                        style={{ marginLeft:"auto", cursor:"pointer", color:"var(--coral)", fontWeight:700 }}
                        onClick={() => toggle(code)}
                      >✕</span>
                    </div>
                  );
                })}
              </div>
              <button className="btn btn-primary" style={{ width:"100%", justifyContent:"center" }} onClick={handleAssign}>
                Assign to Record
              </button>
              <button className="btn btn-outline" style={{ width:"100%", justifyContent:"center", marginTop:8 }} onClick={() => setSelected([])}>
                Clear All
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
