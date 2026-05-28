import React from 'react';

export default function CompanyDetailDrawer({ company, onClose }) {
  if (!company) return null;

  return (
    <div className="procurement-drawer" id="company-detail-drawer">
      <div className="drawer-header">
        <div className="drawer-company-title">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="20" 
            height="20" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="var(--primary)" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M4 22V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v18" />
            <path d="M10 22v-4a2 2 0 0 1 2-2v0a2 2 0 0 1 2 2v4" />
            <path d="M18 10h.01" />
            <path d="M18 6h.01" />
            <path d="M18 14h.01" />
            <path d="M14 6h.01" />
            <path d="M14 10h.01" />
            <path d="M14 14h.01" />
            <path d="M10 6h.01" />
            <path d="M10 10h.01" />
            <path d="M10 14h.01" />
            <path d="M6 6h.01" />
            <path d="M6 10h.01" />
            <path d="M6 14h.01" />
          </svg>
          {company.name}
          <span className={`badge-fit ${company.fit === 'High' ? 'badge-fit-high' : 'badge-fit-medium'}`} style={{ fontSize: '0.65rem', padding: '1px 6px' }}>
            {company.fit} Fit
          </span>
        </div>
        
        <button 
          onClick={onClose} 
          className="drawer-close-btn" 
          title="Close details panel"
          aria-label="Close"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="18" 
            height="18" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="drawer-grid">
        <div className="drawer-metric">
          <span className="drawer-metric-label">Industry Sector</span>
          <span className="drawer-metric-value">{company.industry}</span>
        </div>

        <div className="drawer-metric">
          <span className="drawer-metric-label">Target Export Country</span>
          <span className="drawer-metric-value">{company.region}</span>
        </div>

        <div className="drawer-metric">
          <span className="drawer-metric-label">Estimated Revenue</span>
          <span className="drawer-metric-value">{company.revenue}</span>
        </div>

        <div className="drawer-metric">
          <span className="drawer-metric-label">Registered Office</span>
          <span className="drawer-metric-value">{company.location}</span>
        </div>

        <div className="drawer-metric drawer-full-width">
          <span className="drawer-metric-label">Discovery Keywords Matched</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '6px' }}>
            {company.keywords.map((kw, i) => (
              <span 
                key={i} 
                style={{ 
                  backgroundColor: '#f1f5f9', 
                  color: '#334155', 
                  fontSize: '0.725rem', 
                  padding: '3px 8px', 
                  borderRadius: '4px',
                  border: '1px solid #e2e8f0',
                  fontWeight: '500'
                }}
              >
                #{kw}
              </span>
            ))}
          </div>
        </div>

        <div className="drawer-metric drawer-full-width">
          <span className="drawer-metric-label" style={{ color: 'var(--primary)', fontWeight: '700' }}>
            Live Procurement Demand Signals
          </span>
          <div className="procurement-signals-list">
            {company.procurementSignals.map((signal, idx) => (
              <div key={idx} className="signal-item">
                <span className="signal-bullet">✦</span>
                <span>{signal}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
