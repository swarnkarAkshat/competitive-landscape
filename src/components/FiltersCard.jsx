import React from 'react';

export default function FiltersCard({
  filters,
  onChange,
  onSearch,
  onReset,
  industries = [],
  regions = [],
  errors = {}
}) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onSearch();
  };

  return (
    <div className="dashboard-card">
      <div className="filters-card-header">
        <div className="filters-title-container">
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
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          <span className="filters-title">Procurement Filters</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="filters-form">
        {/* 1. Industry Dropdown */}
        <div className="form-group">
          <label className="form-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
            </svg>
            Target Industry
          </label>
          <select 
            className="form-select" 
            value={filters.industry} 
            onChange={(e) => onChange('industry', e.target.value)}
          >
            <option value="">All Industries</option>
            {industries.map((ind) => (
              <option key={ind} value={ind}>{ind}</option>
            ))}
          </select>
        </div>

        {/* 2. Global Export Country Dropdown */}
        <div className="form-group">
          <label className="form-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
              <path d="M2 12h20" />
            </svg>
            Global Export Country
          </label>
          <select 
            className="form-select" 
            value={filters.region} 
            onChange={(e) => onChange('region', e.target.value)}
          >
            <option value="">All Countries</option>
            {regions.map((reg) => (
              <option key={reg} value={reg}>{reg}</option>
            ))}
          </select>
        </div>

        {/* 3 & 4. Revenue Min/Max Inputs */}
        <div className="form-group">
          <label className="form-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" x2="12" y1="2" y2="22" />
              <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
            </svg>
            Annual Revenue (USD Millions)
          </label>
          <div className="form-row-grid">
            <input 
              type="number" 
              className={`form-input ${errors.revMin ? 'input-error' : ''}`} 
              placeholder="Min ($M)" 
              value={filters.revMin}
              onChange={(e) => onChange('revMin', e.target.value)}
              min="0"
            />
            <input 
              type="number" 
              className={`form-input ${errors.revMax ? 'input-error' : ''}`} 
              placeholder="Max ($M)" 
              value={filters.revMax}
              onChange={(e) => onChange('revMax', e.target.value)}
              min="0"
            />
          </div>
          {errors.revMin && <span className="error-text">{errors.revMin}</span>}
          {errors.revMax && <span className="error-text">{errors.revMax}</span>}
        </div>

        {/* 5. Product Keywords Textarea */}
        <div className="form-group">
          <label className="form-label">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l5.58-5.58c.94-.94.94-2.48 0-3.42L12 2Z" />
              <path d="M7 7h.01" />
            </svg>
            Sourcing Keywords
          </label>
          <textarea 
            className={`form-textarea ${errors.keywords ? 'input-error' : ''}`} 
            placeholder="e.g., steel, FMCG packaging, valves, hydraulics" 
            value={filters.keywords}
            onChange={(e) => onChange('keywords', e.target.value)}
          />
          {errors.keywords && <span className="error-text">{errors.keywords}</span>}
        </div>

        {/* Action Buttons */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" title="Search Sourcing Leads">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            Search Leads
          </button>
          
          <button type="button" className="btn btn-secondary" onClick={onReset} title="Reset all search parameters">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
              <path d="M3 3v5h5" />
            </svg>
            Reset
          </button>
        </div>
      </form>

      {/* Powered by footer text inside the filters card */}
      <footer className="filters-footer">
        Powered by ESSNPS<br />Procurement Intelligence
      </footer>
    </div>
  );
}
