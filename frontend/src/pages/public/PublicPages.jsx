import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, fetchHomepage, fetchPublicDirectories } from '../../services/transportApi';
import { fetchBookingCompanies, fetchBookingCompany } from '../../services/bookingApi';
import TrafficMap from '../dashboard/shared/TrafficMap';

const SectionIntro = ({ eyebrow, title, body }) => (
  <div className="section-intro">
    <p className="stage-eyebrow">{eyebrow}</p>
    <h2>{title}</h2>
    <p>{body}</p>
  </div>
);

function usePublicDirectories() {
  const [directories, setDirectories] = useState({ saccos: [], schools: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicDirectories()
      .then((data) => { if (active) setDirectories(data); })
      .catch((requestError) => { if (active) setError(requestError.message || 'Could not load the public directory.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return { directories, loading, error };
}

export const Home = () => {
  const [overview, setOverview] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;
    fetchHomepage()
      .then((data) => { if (active) setOverview(data); })
      .catch((error) => { if (active) setLoadError(error.message || 'Could not load Control Deck data.'); });
    return () => { active = false; };
  }, []);

  const stats = overview?.public_stats;
  const pulse = [
    { label: 'Active SACCOs', value: stats?.active_saccos, note: 'Active SACCO administrator accounts' },
    { label: 'Partner Schools', value: stats?.partner_schools, note: 'Active school and location profiles' },
    { label: 'Registered SACCO Routes', value: stats?.registered_routes, note: 'Routes registered by different SACCOs' },
  ];

  return (
  <div className="public-page home-page" style={{ padding: '0.5rem' }}>
    <section className="transit-hero" style={{ padding: '1.5rem', minHeight: '320px', marginBottom: '0.75rem' }}>
      <div className="transit-hero-copy">
        <p className="stage-eyebrow">
          Gateway
        </p>
        <h2 style={{ fontSize: '1.75rem', lineHeight: 1.2, marginBottom: '0.5rem' }}>
          Strategic Transport Command
        </h2>
        <p style={{ fontSize: '0.9rem', marginBottom: '1rem', maxWidth: '480px' }}>
          One desk for public movement, school coordination, and booking access. The figures and configured routes below come from the backend.
        </p>
        <div className="hero-actions" style={{ gap: '0.5rem' }}>
          <Link to="/auth/register" className="nav-btn nav-btn-primary" style={{ padding: '0.5rem 1rem' }}>
          Create Account
          </Link>
          <Link to="/booking" className="nav-btn nav-btn-outline" style={{ padding: '0.5rem 1rem' }}>
            Booking Desk
          </Link>
        </div>
      </div>
      <div className="route-map-card" style={{ padding: '1rem' }}>
        <div className="route-map-header" style={{ marginBottom: '0.75rem' }}>
          <strong>Network Grid</strong>
          <span>
            Routes registered by different SACCOs
          </span>
        </div>
        {loadError ? 
        <p role="alert">
          {loadError}
        </p> 
        : overview && overview.featured_routes?.length ? (
          <div className="route-lines" style={{ gap: '0.4rem' }}>
            {overview.featured_routes.map((route, index) => (
              <div className={`route-line ${['amber', 'teal', 'green'][index % 3]}`} key={route.id} style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}>
                <span>
                  {route.route_name}
                </span>
                <span>
                  {route.location || route.sacco_name}
                </span>
              </div>
            ))}
          </div>
        ) : 
        <p>
          {overview ? 'No routes are currently registered for active SACCOs.' : 'Loading registered routes...'}
        </p>
        }
      </div>
    </section>

    <section className="transport-pulse-grid" style={{ gap: '0.5rem', marginBottom: '0.75rem' }}>
      {pulse.map((item) => (
        <article className="transport-pulse-card" key={item.label} style={{ padding: '0.75rem' }}>
          <span style={{ fontSize: '0.7rem' }}>
            {item.label}
          </span>
          <strong style={{ fontSize: '1.25rem' }}>
            {item.value ?? (loadError ? 'Unavailable' : 'Loading...')}
          </strong>
          <p style={{ fontSize: '0.75rem', marginTop: '0.2rem' }}>
            {item.note}
          </p>
        </article>
      ))}
    </section>
    {loadError && 
    <p role="alert" className="page-subtitle" style={{ color: 'var(--color-danger)' }}>
      {loadError}
    </p>
    }

    <section className="operations-split compact-ops" style={{ gap: '0.5rem' }}>
      <div className="operations-panel" style={{ padding: '1rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>Operational Snapshot</h3>
        <div className="ops-list" style={{ gap: '0.4rem' }}>
          <div className="ops-item">
            <strong style={{ fontSize: '0.85rem' }}>
              SACCO Visibility
            </strong>
            <span style={{ fontSize: '0.8rem' }}>
              Track presence and route availability.
            </span>
          </div>
          <div className="ops-item">
            <strong style={{ fontSize: '0.85rem' }}>
              School Trust
            </strong>
            <span style={{ fontSize: '0.8rem' }}>
              Participating schools and admins.
            </span>
          </div>
        </div>
      </div>
      <div className="operations-panel accent" style={{ padding: '1rem' }}>
        <h3 style={{ fontSize: '1rem', marginBottom: '0.5rem' }}>System Access</h3>
        <div className="ops-tags" style={{ gap: '0.35rem' }}>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
            Traffic Board
          </span>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
            SACCO Directory
          </span>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
            School Directory
          </span>
          <span style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
            Help Centre
          </span>
        </div>
      </div>
    </section>
  </div>
  );
};

export const TrafficUpdates = () => (
  <div className="public-page">
    <SectionIntro
      eyebrow="Traffic Updates"
      title="Live traffic flow and incidents around Nairobi"
      body="TomTom traffic flow and incident overlays update on the map. Pan or zoom to inspect other covered areas."
    />
    <div className="info-card" style={{ padding: 0, overflow: 'hidden' }}>
      <TrafficMap center={[36.8219, -1.2921]} zoom={11} />
    </div>
  </div>
);

function DirectoryDetails({ item, directoryType }) {
  const [activeTab, setActiveTab] = useState('routes');
  const routes = item?.routes || [];
  const terminals = routes.flatMap((route) => (route.terminals || []).map((name, index) => ({
    routeId: route.id,
    routeName: route.name,
    name,
    order: index + 1,
  })));
  const heading = directoryType === 'sacco' ? 'SACCO' : 'School';
  const tabs = [
    { id: 'routes', label: 'Routes', count: routes.length },
    { id: 'terminals', label: 'Terminals', count: terminals.length },
    ...(directoryType === 'sacco' ? [{ id: 'fares', label: 'Fares', count: routes.reduce((total, route) => total + (route.fares?.length || 0), 0) }] : []),
  ];
  const fareRows = routes.flatMap((route) => (route.fares || []).map((fare) => ({ ...fare, routeName: route.name })));
  const formatFare = (amount) => amount === null || amount === undefined ? '—' : `KES ${Number(amount).toLocaleString('en-KE')}`;

  return (
    <section className="info-card" style={{ padding: 0, overflow: 'hidden', border: '1px solid var(--color-border)' }} aria-label={`${heading} routes, terminals and fares`}>
      <div role="tablist" aria-label={`${heading} details`} style={{ display: 'flex', gap: 4, padding: '0 14px', borderBottom: '1px solid var(--color-border)', overflowX: 'auto' }}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`${directoryType}-details-${item.id}-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flex: '0 0 auto', padding: '13px 12px', border: 0,
              borderBottom: activeTab === tab.id ? '3px solid var(--color-brand)' : '3px solid transparent',
              background: 'transparent', color: activeTab === tab.id ? 'var(--color-text-main)' : 'var(--color-teal)',
              font: 'inherit', cursor: 'pointer',
            }}
          >
            {tab.label} 
            <span style={{ opacity: 0.72 }}>
              ({tab.count})
            </span>
          </button>
        ))}
      </div>

      <div id={`${directoryType}-details-${item.id}-${activeTab}`} role="tabpanel" style={{ padding: 16 }}>
        <div className="info-topline" style={{ marginBottom: 12 }}>
          <strong>
            {item.name} · {activeTab === 'routes' ? 'Routes' : activeTab === 'terminals' ? 'Terminals' : 'Fares'}
          </strong>
          <span className="page-subtitle" style={{ margin: 0 }}>
            {activeTab === 'routes' ? `${routes.length} routes` : activeTab === 'terminals' ? `${terminals.length} terminals` : `${fareRows.length} fares`}
          </span>
        </div>
        <div className="data-table-wrap">
          {activeTab === 'routes' ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Route</th>
                  <th>Terminals</th>
                  <th>Terminal sequence</th>
                  <th>Fares</th>
                  </tr>
                  </thead>
              <tbody>
                {routes.map((route, index) => (
                  <tr key={route.id}>
                    <td>{index + 1}</td>
                    <td>{route.name}</td>
                    <td>{route.terminals?.length || 0}</td>
                    <td>{route.terminals?.length ? route.terminals.join(' → ') : 'No terminals registered'}</td>
                    <td>{route.fares?.length || 0}</td>
                  </tr>
                ))}
                {routes.length === 0 && 
                <tr>
                  <td colSpan="5" className="empty-table-cell">No routes registered for this {heading.toLowerCase()}.</td>
                </tr>
                  }
              </tbody>
            </table>
          ) : activeTab === 'terminals' ? (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Terminal</th>
                  <th>Route</th>
                  <th>Order</th>
                </tr>
              </thead>
              <tbody>
                {terminals.map((terminal, index) => (
                  <tr key={`${terminal.routeId}-${terminal.order}`}>
                    <td>{index + 1}</td>
                    <td>{terminal.name}</td>
                    <td>{terminal.routeName}</td>
                    <td>{terminal.order}</td>
                  </tr>
                ))}
                {terminals.length === 0 &&
                <tr>
                  <td colSpan="4" className="empty-table-cell">No terminals registered for this {heading.toLowerCase()}.</td>
                </tr>
                }
              </tbody>
            </table>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Route</th>
                  <th>From</th>
                  <th>To</th>
                  <th>Standard fare</th>
                  <th>Peak fare</th>
                  <th>Off-peak fare</th>
                </tr>
              </thead>
              <tbody>
                {fareRows.map((fare, index) => (
                  <tr key={fare.id}>
                    <td>{index + 1}</td>
                    <td>{fare.routeName}</td>
                    <td>{fare.from_terminal_name}</td>
                    <td>{fare.to_terminal_name}</td>
                    <td>{formatFare(fare.amount)}</td>
                    <td>{formatFare(fare.peak_amount)}</td>
                    <td>{formatFare(fare.off_peak_amount)}</td>
                  </tr>
                ))}
                {fareRows.length === 0 && 
                <tr>
                  <td colSpan="7" className="empty-table-cell">
                    No fares have been registered for this SACCO yet.
                  </td>
                </tr>
                }
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}

function DirectoryTable({ items, directoryType, selectedId, onSelect, loading, error }) {
  const [detailsOpen, setDetailsOpen] = useState(true);
  const isSacco = directoryType === 'sacco';
  const label = isSacco ? 'SACCOs' : 'schools';
  const heading = isSacco ? 'SACCO' : 'School';
  const selectedItem = items.find((item) => item.id === selectedId) || items[0] || null;

  return (
    <>
      <div className="info-card" style={{ padding: 0 }}>
        <div className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>{heading}</th>
                <th>Location</th>
                <th>{heading} administrator</th>
                <th>Phone</th>
                <th>Email</th>
                <th>Routes</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, index) => (
                <tr key={item.id} style={{ background: selectedItem?.id === item.id ? 'rgba(255, 206, 0, 0.09)' : undefined }}>
                  <td>{index + 1}</td>
                  <td><strong>{item.name}</strong></td>
                  <td>{item.location || 'Not provided'}</td>
                  <td>{item.admin || 'Not provided'}</td>
                  <td>{item.phone || 'Not provided'}</td>
                  <td>{item.email || 'Not provided'}</td>
                  <td>{item.routes?.length || 0}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline"
                      style={{ width: 'auto', padding: '0.35rem 0.7rem' }}
                      aria-expanded={selectedItem?.id === item.id && detailsOpen}
                      onClick={() => {
                        if (selectedItem?.id === item.id) {
                          setDetailsOpen((isOpen) => !isOpen);
                        } else {
                          onSelect(item.id);
                          setDetailsOpen(true);
                        }
                      }}
                    >
                      {selectedItem?.id === item.id && detailsOpen ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && !error && items.length === 0 && 
              <tr>
                <td colSpan="8" className="empty-table-cell">
                  No active {label} are registered yet.
                </td>
              </tr>
              }
              {loading && 
              <tr>
                <td colSpan="8" className="empty-table-cell">
                  Loading {label} from the backend…
                </td>
              </tr>}
              {error && 
              <tr>
                <td colSpan="8" role="alert" className="empty-table-cell" style={{ color: 'var(--color-danger)' }}>
                  {error}
                </td>
              </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
      {selectedItem && detailsOpen && 
      <DirectoryDetails key={`${directoryType}-${selectedItem.id}`} item={selectedItem} directoryType={directoryType} />
      }
    </>
  );
}

export const SaccosList = () => {
  const { directories, loading, error } = usePublicDirectories();
  const [selectedId, setSelectedId] = useState(null);

  return <div className="public-page">
    <SectionIntro
      eyebrow="SACCO Directory"
      title="Registered SACCOs, routes, and administrator contacts"
      body="Select a SACCO to inspect its routes and ordered terminal stops. Directory data comes from the backend."
    />
    <DirectoryTable items={directories.saccos} directoryType="sacco" selectedId={selectedId} onSelect={setSelectedId} loading={loading} error={error} />
  </div>;
};

export const SchoolsList = () => {
  const { directories, loading, error } = usePublicDirectories();
  const [selectedId, setSelectedId] = useState(null);

  return <div className="public-page">
    <SectionIntro
      eyebrow="School Routes"
      title="Registered school routes, terminals, and administrators"
      body="Select a school to inspect its routes and ordered terminal stops recorded in the backend."
    />
    <DirectoryTable items={directories.schools} directoryType="school" selectedId={selectedId} onSelect={setSelectedId} loading={loading} error={error} />
  </div>;
};

export const TermsConditions = () => (
  <div className="public-page narrow-page">
    <SectionIntro
      eyebrow="Terms"
      title="Transport rules and operational expectations"
      body="These terms guide how operators, drivers, parents, schools, and passengers use the system."
    />
    <div className="info-card prose-card">
      <p>Only accurate and verifiable registration details should be submitted into the system.</p>
      <p>Drivers should only operate after approval under the correct transport role.</p>
      <p>Passengers are expected to follow booking instructions, payment prompts, and seat allocation rules.</p>
    </div>
  </div>
);

export const PrivacyPolicy = () => (
  <div className="public-page narrow-page">
    <SectionIntro
      eyebrow="Privacy"
      title="How transport data and user records are handled"
      body="The system stores just enough information to support safe travel coordination, accountability, and communication."
    />
    <div className="info-card prose-card">
      <p>Contact details are used for route coordination, alerts, booking confirmation, and support.</p>
      <p>Student and parent records must only be accessed by authorized school and transport users.</p>
      <p>Booking, route, and operator information should remain protected from unauthorized access.</p>
    </div>
  </div>
);

export const HelpCenter = () => (
  <div className="public-page">
    <SectionIntro
      eyebrow="Help"
      title="Guide new users through the platform"
      body="This page is dedicated to helping first-time users understand how to browse the public dashboard and access the system correctly."
    />
    <div className="operations-split">
      <div className="operations-panel">
        <h3>How to use the system</h3>
        <div className="ops-list">
          <div className="ops-item">
            <strong>
              1. Start with the public dashboard
            </strong>
            <span>
              Use the left rail to view traffic, SACCOs, schools, policies, help, and booking services.
            </span>
          </div>
          <div className="ops-item">
            <strong>
              2. Register using your role
            </strong>
            <span>
              Choose the correct role and complete the exact fields requested for that user type.
            </span>
          </div>
          <div className="ops-item">
            <strong>
              3. Log in with your saved details
            </strong>
            <span>
              After registration, use the same email and password to access your own page.
            </span>
          </div>
        </div>
      </div>
      <div className="operations-panel accent">
        <h3>Passenger support</h3>
        <p>
          If you face a problem with a vehicle or service, you can submit a formal complaint against SACCOs, schools, or booking companies.
        </p>
        <Link to="/complaints" className="btn btn-primary" style={{ display: 'inline-block', marginTop: '1rem' }}>
          Go to Complaints Desk
        </Link>
      </div>
    </div>
  </div>
);

export const PassengerComplaints = () => {
  const [step, setStep] = React.useState(1);
  const [options, setOptions] = React.useState({ saccos: [], schools: [], booking_companies: [] });
  const [formData, setFormData] = React.useState({
    service_type: '',
    service_name: '',
    route_name: '',
    location: '',
    passenger_phone: '',
    passenger_email: '',
    message: ''
  });
  const [loading, setLoading] = React.useState(false);
  const [optionsLoading, setOptionsLoading] = React.useState(true);
  const [optionsError, setOptionsError] = React.useState('');
  const [optionsRetry, setOptionsRetry] = React.useState(0);
  const [error, setError] = React.useState('');
  const [success, setSuccess] = React.useState(null);

  React.useEffect(() => {
    let cancelled = false;
    setOptionsLoading(true);
    setOptionsError('');

    apiRequest('/api/complaints/options')
      .then((data) => {
        if (!cancelled) {
          setOptions({
            saccos: data.saccos || [],
            schools: data.schools || [],
            booking_companies: data.booking_companies || [],
          });
        }
      })
      .catch((err) => {
        if (!cancelled) setOptionsError(err.message || 'Could not load service operators.');
      })
      .finally(() => {
        if (!cancelled) setOptionsLoading(false);
      });

    return () => { cancelled = true; };
  }, [optionsRetry]);

  const handleTypeSelect = (type) => {
    setFormData({ ...formData, service_type: type, service_name: '', route_name: '', location: '' });
    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await apiRequest('/api/complaints', { method: 'POST', body: formData });
      setSuccess(response);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="public-page narrow-page">
        <div className="card text-center" style={{ padding: '4rem 2rem', border: '2px solid var(--color-brand)' }}>
          <div className="status-pill live" style={{ marginBottom: '1.5rem', fontSize: '0.9rem', padding: '0.5rem 1rem' }}>Submission status</div>
          <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>{success.message}</h2>
          <p className="page-subtitle" style={{ maxWidth: '500px', margin: '0 auto 2rem' }}>
            Complaint reference: {success.complaint_id}
          </p>
          <button 
          onClick={() => { 
            setSuccess(null); 
            setStep(1); 
            setFormData(
              { service_type: '', service_name: '', route_name: '', location: '', passenger_phone: '', passenger_email: '', message: '' }
              ); }} 
          className="btn btn-primary">
            File another report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="public-page narrow-page">
      <div className="section-intro">
        <p className="stage-eyebrow">
          Redress Desk
        </p>
        <h2>Transport Conduct Reporting</h2>
        <p>
          Ensure every operator in our network remains accountable. Select the service type below to start your report.
        </p>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem' }}>
        {[1, 2, 3].map(s => (
          <div key={s} style={{ 
            flex: 1, 
            height: '4px', 
            background: step >= s ? 'var(--color-brand)' : 'var(--color-border)',
            opacity: step >= s ? 1 : 0.3,
            borderRadius: '2px'
          }} />
        ))}
      </div>

      <div className="card" style={{ position: 'relative' }}>
        {error && 
        <p className="auth-feedback auth-feedback-error">
          {error}
        </p>}

        {step === 1 && (
          <div className="fade-in">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>
              Select Service Category
            </h3>
            <div className="complaint-category-grid">
              <button 
              type="button" aria-pressed={formData.service_type === 'sacco'} 
              className={`complaint-category-card ${formData.service_type === 'sacco' ? 'active' : ''}`} 
              onClick={() => handleTypeSelect('sacco')}>
                <strong>
                  SACCO Service
                </strong>
                <span>
                  Matatus & Urban Transit
                </span>
              </button>
              <button 
              type="button" 
              aria-pressed={formData.service_type === 'school'} 
              className={`complaint-category-card ${formData.service_type === 'school' ? 'active' : ''}`} 
              onClick={() => handleTypeSelect('school')}>
                <strong>
                  School Transport
                </strong>
                <span>
                  Student Pickup Services
                </span>
              </button>
              <button 
              type="button" 
              aria-pressed={formData.service_type === 'booking'} 
              className={`complaint-category-card ${formData.service_type === 'booking' ? 'active' : ''}`} 
              onClick={() => handleTypeSelect('booking')}>
                <strong>
                  Booking Service
                </strong>
                <span>
                  Long Distance Companies
                </span>
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="fade-in">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>
              Assign to Operator
            </h3>
            <div className="form-group">
              <label className="form-label">
                Select {formData.service_type === 'sacco' ? 'SACCO' : formData.service_type === 'school' ? 'School' : 'Company'}
              </label>
              {optionsError && (
                <div className="auth-feedback auth-feedback-error" role="alert">
                  {optionsError}{' '}
                  <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setOptionsRetry((retry) => retry + 1)}>
                    Retry
                  </button>
                </div>
              )}
              <select 
                className="form-select" 
                value={formData.service_name} 
                disabled={optionsLoading || Boolean(optionsError)}
                onChange={(e) => setFormData({ ...formData, service_name: e.target.value, route_name: '', location: '' })}
              >
                <option value="">
                  {optionsLoading ? 'Loading operators...' : optionsError ? 'Unable to load operators' : 'Choose operator...'}
                </option>
                {formData.service_type === 'sacco' 
                && options.saccos.map(s => 
                <option key={s.name} value={s.name}>{s.name}</option>
                )}
                {formData.service_type === 'school' 
                && options.schools.map(s => 
                <option key={`${s.name}-${s.locations?.[0] || ''}`} value={s.name}>{s.name}</option>
                )}
                {formData.service_type === 'booking' 
                && options.booking_companies.map(s => 
                <option key={s.name} value={s.name}>{s.name}</option>
                )}
              </select>
              {!optionsLoading && !optionsError && !(
                formData.service_type === 'sacco' ? options.saccos.length :
                  formData.service_type === 'school' ? options.schools.length : options.booking_companies.length
              ) && 
              <small className="page-subtitle">No registered operators are available for this category yet.</small>
              }
            </div>

            {formData.service_type === 'school' ? (
              <div className="form-group">
                <label className="form-label">
                  Zone / Location
                </label>
                <select 
                  className="form-select" 
                  value={formData.location} 
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  disabled={!formData.service_name}
                >
                  <option value="">Choose location...</option>
                  {options.schools.find(
                    s => s.name === formData.service_name)
                    ?.locations.map(l => 
                    <option key={l} value={l}>{l}</option>
                    )}
                </select>
              </div>
            ) : (
              <div className="form-group">
                <label className="form-label">
                  Specific Route
                </label>
                <select 
                  className="form-select" 
                  value={formData.route_name} 
                  onChange={(e) => setFormData({ ...formData, route_name: e.target.value })}
                  disabled={!formData.service_name}
                >
                  <option value="">Choose route...</option>
                  {formData.service_type === 'sacco' && options.saccos.find(
                    s => s.name === formData.service_name)
                    ?.routes.map(r => 
                    <option key={r} value={r}>{r}</option>
                    )}
                  {formData.service_type === 'booking' && options.booking_companies.find(
                    s => s.name === formData.service_name)
                    ?.routes.map(r => 
                    <option key={r} value={r}>{r}</option>
                    )}
                </select>
              </div>
            )}

            <div className="hero-actions" style={{ marginTop: '2rem' }}>
              <button 
              className="btn btn-outline" 
              onClick={() => setStep(1)}>
                Previous
              </button>
              <button 
                className="btn btn-primary" 
                onClick={() => setStep(3)} 
                disabled={!formData.service_name || (formData.service_type === 'school' ? !formData.location : !formData.route_name)}
              >
                Continue
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit} className="fade-in">
            <h3 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Finalize Report</h3>
            <div className="auth-grid auth-grid-two">
              <div className="form-group">
                <label className="form-label">
                  Contact Phone
                </label>
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="07..." 
                  value={formData.passenger_phone}
                  onChange={(e) => setFormData({ ...formData, passenger_phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  Contact Email (Optional)
                </label>
                <input 
                  type="email" 
                  className="form-input" 
                  placeholder="name@email.com" 
                  value={formData.passenger_email}
                  onChange={(e) => setFormData({ ...formData, passenger_email: e.target.value })}
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Details of Incident</label>
              <textarea 
                required 
                className="form-input" 
                style={{ minHeight: '140px', borderRadius: '4px' }} 
                placeholder="Please describe exactly what happened..." 
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>

            <div className="hero-actions" style={{ marginTop: '2rem' }}>
              <button type="button" className="btn btn-outline" onClick={() => setStep(2)}>
                Back
              </button>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading || !formData.message || (!formData.passenger_phone && !formData.passenger_email)}
              >
                {loading ? 'Processing...' : 'Submit Final Report'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export const BookingServices = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchBookingCompanies()
      .then(async ({ companies: listedCompanies = [] }) => {
        const details = await Promise.all(listedCompanies.map(async (company) => {
          const response = await fetchBookingCompany(encodeURIComponent(company.slug));
          return response.company;
        }));
        if (active) setCompanies(details);
      })
      .catch((requestError) => { if (active) setError(requestError.message || 'Could not load booking services.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return <div className="public-page">
    <SectionIntro
      eyebrow="Booking Services"
      title="Long-distance travel companies open to passengers"
      body="Browse company routes and fares returned by the booking service."
    />
    <div className="info-grid">
      {companies.map((company) => (
        <article className="info-card" key={company.id}>
          <div className="info-topline">
            <strong>{company.name}</strong>
            <span className="status-pill live">
              {company.location || 'Location not provided'}
            </span>
          </div>
          {company.routes?.length ? company.routes.map((route) => (
            <p key={route.id}>
              <strong>
                {route.route_name || route.name}:
              </strong>
              {' '}
              {route.departure && route.destination
                ? `${route.departure} to ${route.destination}`
                : (route.location || 'Location not provided')}
              {route.terminals?.length ? ` — ${route.terminals.map((terminal) => terminal.terminal_name).join(' → ')}` : ''}
              {route.fare !== undefined && route.fare !== null ? ` | KES ${Number(route.fare).toLocaleString()}` : ''}
            </p>
          )) : 
          <p>No routes are available for this company yet.</p>
          }
          {company.contact_phone && 
          <p>
            <strong>Phone:</strong> 
            {company.contact_phone}
          </p>
          }
          {company.contact_email && 
          <p>
            <strong>Email:</strong> 
            {company.contact_email}
          </p>}
          <Link to="/dashboard/passenger/book" className="inline-route-link">
            Open booking flow
          </Link>
        </article>
      ))}
      {loading && 
      <p className="page-subtitle">
        Loading booking services from the backend...
      </p>
      }
      {!loading && !error && companies.length === 0 && 
      <p className="page-subtitle">
        No booking companies are registered yet.
      </p>
      }
      {error && 
      <p role="alert" className="page-subtitle" style={{ color: 'var(--color-danger)' }}>
        {error}
      </p>
      }
    </div>
  </div>
};
