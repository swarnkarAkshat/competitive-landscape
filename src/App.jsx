import React, { useState } from 'react';
import Header from './components/Header';
import FiltersCard from './components/FiltersCard';
import ResultsCard from './components/ResultsCard';
import CompanyDetailDrawer from './components/CompanyDetailDrawer';
import { companiesData } from './data/companies';

export default function App() {
  // 1. State Definitions
  const initialFilters = {
    industry: '',
    region: '',
    revMin: '',
    revMax: '',
    keywords: ''
  };

  const [filters, setFilters] = useState(initialFilters);
  const [companies, setCompanies] = useState(companiesData);
  const [loading, setLoading] = useState(false);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [errors, setErrors] = useState({});
  const [toasts, setToasts] = useState([]);

  // 2. Derive unique lists dynamically from database for dropdown selections
  const uniqueIndustries = [...new Set(companiesData.map(c => c.industry))].sort();
  const uniqueRegions = [...new Set(companiesData.map(c => c.region))].sort();

  // 3. Toast Helper Function
  const showToast = (message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substr(2, 9);
    setToasts(prev => [...prev, { id, message, type }]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  // 4. Form Validation Logic
  const validateForm = () => {
    const newErrors = {};

    if (filters.revMin) {
      const min = parseFloat(filters.revMin);
      if (isNaN(min) || min < 0) {
        newErrors.revMin = "Min revenue must be a positive number";
      }
    }

    if (filters.revMax) {
      const max = parseFloat(filters.revMax);
      if (isNaN(max) || max < 0) {
        newErrors.revMax = "Max revenue must be a positive number";
      }
    }

    if (filters.revMin && filters.revMax) {
      const min = parseFloat(filters.revMin);
      const max = parseFloat(filters.revMax);
      if (!isNaN(min) && !isNaN(max) && min > max) {
        newErrors.revMin = "Min revenue cannot exceed Max revenue";
        newErrors.revMax = "Max revenue must be greater than or equal to Min";
      }
    }

    if (filters.keywords && filters.keywords.length > 250) {
      newErrors.keywords = "Sourcing keywords cannot exceed 250 characters";
    }

    return newErrors;
  };

  // 5. Local Search Fallback Algorithm
  const runLocalFiltering = (currentFilters) => {
    return companiesData.filter(company => {
      // Industry Check
      if (currentFilters.industry && company.industry !== currentFilters.industry) {
        return false;
      }

      // Region Check
      if (currentFilters.region && company.region !== currentFilters.region) {
        return false;
      }

      // Revenue Min Check
      if (currentFilters.revMin) {
        const min = parseFloat(currentFilters.revMin);
        if (!isNaN(min) && company.revenueNum < min) {
          return false;
        }
      }

      // Revenue Max Check
      if (currentFilters.revMax) {
        const max = parseFloat(currentFilters.revMax);
        if (!isNaN(max) && company.revenueNum > max) {
          return false;
        }
      }

      // Keywords Check (Search name, industry, and exact keywords arrays case-insensitively)
      if (currentFilters.keywords) {
        const query = currentFilters.keywords.toLowerCase().trim();
        const matchesName = company.name.toLowerCase().includes(query);
        const matchesIndustry = company.industry.toLowerCase().includes(query);
        const matchesKeywordsArray = company.keywords.some(kw => kw.toLowerCase().includes(query));
        const matchesLocation = company.location.toLowerCase().includes(query);

        if (!matchesName && !matchesIndustry && !matchesKeywordsArray && !matchesLocation) {
          return false;
        }
      }

      return true;
    });
  };

  // 6. Handlers
  const handleFilterChange = (key, value) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSearch = async () => {
    // Clear previous errors on a new search
    setErrors({});

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      showToast("Please correct the form errors.", "error");
      return;
    }

    setLoading(true);
    setSelectedCompany(null); // Clear active detail view on search

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 600000); // 10-minute timeout limit

    try {
      showToast("Syncing parameters with n8n webhook...", "info");

      const payload = {
        industry: filters.industry,
        region: filters.region,
        revenue_min: filters.revMin,
        revenue_max: filters.revMax,
        product_keywords: filters.keywords
      };

      const response = await fetch('https://n8n.ianman.com/webhook/leadhunter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server returned response code ${response.status}`);
      }

      const contentType = response.headers.get("content-type");
      let data = null;
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch (e) {
          // Non-JSON or empty response payload
        }
      }

      // Normalize n8n response: map company_name → name, handle full website URLs, add safe defaults
      const normalizeWebhookData = (raw) => {
        return raw.map((item, idx) => ({
          id: item.icp_row_id ?? item.id ?? `wh-${idx}`,
          name: item.company_name ?? item.name ?? 'Unknown Company',
          website: (item.website ?? '').replace(/^https?:\/\//, '').replace(/\/$/, ''),
          websiteFull: item.website ?? '',
          location: item.location ?? '',
          industry: item.industry ?? item.source_prompt ?? '—',
          region: item.region ?? '—',
          revenue: item.revenue ?? '—',
          revenueNum: item.revenueNum ?? 0,
          fit: item.fit ?? 'Medium',
          keywords: Array.isArray(item.keywords) ? item.keywords : [],
          procurementSignals: Array.isArray(item.procurementSignals) ? item.procurementSignals : []
        }));
      };

      // If the webhook returned a valid array of company leads, populate the list
      const hasCompanyName = data && Array.isArray(data) && data.length > 0 &&
        (data[0].name || data[0].company_name);
      
      if (hasCompanyName) {
        const normalized = normalizeWebhookData(data);
        setCompanies(normalized);
        showToast(`Successfully loaded ${normalized.length} leads from webhook!`, "success");
      } else {
        // Successful webhook sync but no lead objects returned; run the resilient local filter
        const filtered = runLocalFiltering(filters);
        setCompanies(filtered);
        showToast("Parameters synced with webhook. Running local match...", "success");
      }

    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("n8n Webhook Sync Failed. Launching high-fidelity local database fallback:", err);

      const filtered = runLocalFiltering(filters);
      setCompanies(filtered);

      if (err.name === 'AbortError') {
        showToast("Webhook request timeout. Resilient local fallback active.", "error");
      } else {
        showToast("Webhook connection offline. Resilient local fallback active.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setCompanies(companiesData);
    setSelectedCompany(null);
    setErrors({});
    setLoading(false);
    showToast("Filters reset successfully.", "info");
  };

  return (
    <div className="dashboard-container">
      {/* Top Header Row */}
      <Header />

      {/* Responsive Split Screen Layout */}
      <main className="dashboard-grid">

        {/* Left Side: Filters Card Panel */}
        <section aria-label="Filters Panel">
          <FiltersCard
            filters={filters}
            onChange={handleFilterChange}
            onSearch={handleSearch}
            onReset={handleReset}
            industries={uniqueIndustries}
            regions={uniqueRegions}
            errors={errors}
          />
        </section>

        {/* Right Side: Discovery Results Section */}
        <section aria-label="Discovery Results Panel" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>

          {/* Results Table Card */}
          <ResultsCard
            companies={companies}
            loading={loading}
            selectedCompanyId={selectedCompany ? selectedCompany.id : null}
            onRowClick={(company) => setSelectedCompany(company)}
          />

          {/* Sourcing Signals drawer below the table when active */}
          <CompanyDetailDrawer
            company={selectedCompany}
            onClose={() => setSelectedCompany(null)}
          />

        </section>
      </main>

      {/* Slide-Up Custom Toast Notifications Overlay */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`} role="alert" aria-live="polite">
            {t.type === 'success' && (
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
            {t.type === 'error' && (
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            )}
            {t.type === 'info' && (
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--brand-orange)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            )}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
