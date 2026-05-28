import React, { useState, useEffect } from 'react';

export default function ResultsCard({
  companies,
  loading,
  selectedCompanyId,
  onRowClick
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20; // 20 companies per page

  // Reset to page 1 whenever a new search populates the list
  useEffect(() => {
    setCurrentPage(1);
  }, [companies]);

  const totalPages = Math.ceil(companies.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedCompanies = companies.slice(startIndex, startIndex + itemsPerPage);

  const handlePrevPage = () => setCurrentPage(p => Math.max(1, p - 1));
  const handleNextPage = () => setCurrentPage(p => Math.min(totalPages, p + 1));

  // Renders 4 rows of animated pulse skeletons during loading phase
  const renderSkeletons = () => {
    return Array.from({ length: 4 }).map((_, idx) => (
      <tr key={`skeleton-${idx}`} className="skeleton-row">
        <td>
          <div className="cell-company">
            <div className="cell-company-icon skeleton-pulse" style={{ color: 'transparent', border: 'none' }}>-</div>
            <div className="skeleton-text skeleton-pulse"></div>
          </div>
        </td>
        <td>
          <div className="skeleton-text skeleton-pulse" style={{ width: '80%' }}></div>
        </td>
        <td>
          <div className="skeleton-text skeleton-pulse" style={{ width: '70%' }}></div>
        </td>
      </tr>
    ));
  };

  return (
    <div className="dashboard-card" style={{ minHeight: '480px', display: 'flex', flexDirection: 'column' }}>
      <div className="results-card-header">
        <div className="results-title-container">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            width="22" 
            height="22" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="var(--primary)" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
          <span className="results-title">Discovery Results</span>
        </div>
        {!loading && (
          <span className="badge-count">
            {companies.length} {companies.length === 1 ? 'Company' : 'Companies'} Found
          </span>
        )}
      </div>

      <div className="table-container" style={{ maxHeight: '600px', overflowY: 'auto', flex: 1 }}>
        <table className="enterprise-table" id="icp-results-table">
          <thead style={{ position: 'sticky', top: 0, zIndex: 10, background: 'white' }}>
            <tr>
              <th>Company Name</th>
              <th>Website</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              renderSkeletons()
            ) : paginatedCompanies.length > 0 ? (
              paginatedCompanies.map((company) => {
                const isSelected = selectedCompanyId === company.id;
                const initialLetter = company.name ? company.name.charAt(0).toUpperCase() : '?';
                
                return (
                  <tr 
                    key={company.id} 
                    className={isSelected ? 'selected' : ''}
                    onClick={() => onRowClick(company)}
                    title="Click to view detailed procurement intelligence"
                  >
                    <td className="cell-company">
                      <div className="cell-company-icon">
                        {initialLetter}
                      </div>
                      {company.name}
                    </td>
                    <td>
                      <a 
                        href={`https://${company.website}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="cell-website-link"
                        onClick={(e) => e.stopPropagation()} // Prevent row click event
                      >
                        {company.website}
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          width="12" 
                          height="12" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <path d="M15 3h6v6" />
                          <path d="M10 14 21 3" />
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                        </svg>
                      </a>
                    </td>
                    <td>
                      <span className="cell-location">
                        <svg 
                          xmlns="http://www.w3.org/2000/svg" 
                          width="12" 
                          height="12" 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="var(--text-muted)" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        {company.location}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan="3">
                  <div className="empty-state">
                    <div className="empty-state-icon">
                      <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        width="24" 
                        height="24" 
                        viewBox="0 0 24 24" 
                        fill="none" 
                        stroke="currentColor" 
                        strokeWidth="2" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                      >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" x2="16.65" y1="21" y2="16.65" />
                        <line x1="8" x2="14" y1="11" y2="11" />
                      </svg>
                    </div>
                    <div className="empty-state-title">No matching profiles found</div>
                    <div className="empty-state-desc">
                      Try expanding your search query or adjusting your industry, region, and revenue range.
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {companies.length > itemsPerPage && !loading && (
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          padding: '16px', 
          borderTop: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          borderBottomLeftRadius: '12px',
          borderBottomRightRadius: '12px'
        }}>
          <span style={{ fontSize: '0.875rem', color: '#64748b' }}>
            Showing <strong>{startIndex + 1}</strong> to <strong>{Math.min(startIndex + itemsPerPage, companies.length)}</strong> of <strong>{companies.length}</strong> entries
          </span>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <button 
              className="btn btn-secondary" 
              onClick={handlePrevPage} 
              disabled={currentPage === 1}
              style={{ padding: '6px 12px', fontSize: '0.875rem', opacity: currentPage === 1 ? 0.5 : 1 }}
            >
              Previous
            </button>
            <span style={{ fontSize: '0.875rem', fontWeight: '500', color: '#334155', padding: '0 4px' }}>
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="btn btn-secondary" 
              onClick={handleNextPage} 
              disabled={currentPage === totalPages}
              style={{ padding: '6px 12px', fontSize: '0.875rem', opacity: currentPage === totalPages ? 0.5 : 1 }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
