import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { shippingAgentService } from '@/services';
import {
  CreateShippingAgentOrganizationDto,
  CreateShippingAgentRepresentativeDto,
  ShippingAgentOrganization,
} from '@/types/shippingAgent.types';
import './ShippingAgentOrganizationsPage.css';

const emptyRepresentative: CreateShippingAgentRepresentativeDto = {
  name: '',
  citizenId: '',
  nationality: '',
  email: '',
  phoneNumber: '',
};

const ShippingAgentOrganizationsPage = () => {
  const { t } = useTranslation();

  const [organizations, setOrganizations] = useState<ShippingAgentOrganization[]>([]);
  const [filters, setFilters] = useState({ legalName: '', alternativeName: '', taxNumber: '' });
  const [orgForm, setOrgForm] = useState<CreateShippingAgentOrganizationDto>({
    legalName: '',
    alternativeName: '',
    address: '',
    taxNumber: '',
    representatives: [],
  });
  const [representativeDraft, setRepresentativeDraft] =
    useState<CreateShippingAgentRepresentativeDto>(emptyRepresentative);
  const [inlineRepresentativeForms, setInlineRepresentativeForms] = useState<
    Record<string, CreateShippingAgentRepresentativeDto>
  >({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const totalRepresentatives = useMemo(
    () => organizations.reduce((sum, org) => sum + (org.representatives?.length || 0), 0),
    [organizations]
  );

  useEffect(() => {
    loadOrganizations();
  }, []);

  const loadOrganizations = async (activeFilters?: typeof filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await shippingAgentService.getOrganizations(activeFilters);
      setOrganizations(data || []);
    } catch (err: any) {
      console.error('Error loading organizations:', err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        t('shippingAgents.errors.loadFailed');
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    const activeFilters: typeof filters = {
      legalName: filters.legalName.trim(),
      alternativeName: filters.alternativeName.trim(),
      taxNumber: filters.taxNumber.trim(),
    };

    const hasFilters = Object.values(activeFilters).some((value) => value);
    loadOrganizations(hasFilters ? activeFilters : undefined);
  };

  const handleClearFilters = () => {
    setFilters({ legalName: '', alternativeName: '', taxNumber: '' });
    loadOrganizations();
  };

  const addRepresentativeToForm = () => {
    setError(null);
    setSuccessMessage(null);

    if (
      !representativeDraft.name.trim() ||
      !representativeDraft.email.trim() ||
      !representativeDraft.citizenId.trim() ||
      !representativeDraft.nationality.trim() ||
      !representativeDraft.phoneNumber.trim()
    ) {
      setError(t('shippingAgents.errors.repFieldsRequired'));
      return;
    }

    setOrgForm((prev) => ({
      ...prev,
      representatives: [...prev.representatives, { ...representativeDraft }],
    }));
    setRepresentativeDraft(emptyRepresentative);
  };

  const removeRepresentativeFromForm = (index: number) => {
    setOrgForm((prev) => ({
      ...prev,
      representatives: prev.representatives.filter((_, i) => i !== index),
    }));
  };

  const resetOrganizationForm = () => {
    setOrgForm({
      legalName: '',
      alternativeName: '',
      address: '',
      taxNumber: '',
      representatives: [],
    });
    setRepresentativeDraft(emptyRepresentative);
  };

  const handleCreateOrganization = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (
      !orgForm.legalName.trim() ||
      !orgForm.address.trim() ||
      !orgForm.taxNumber.trim()
    ) {
      setError(t('shippingAgents.errors.orgFieldsRequired'));
      return;
    }

    if (orgForm.representatives.length === 0) {
      setError(t('shippingAgents.errors.repRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const created = await shippingAgentService.createOrganization(orgForm);
      setSuccessMessage(
        t('shippingAgents.messages.orgCreated', { name: created.legalName })
      );
      resetOrganizationForm();
      await loadOrganizations(filters);
    } catch (err: any) {
      console.error('Error creating organization:', err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        t('shippingAgents.errors.orgCreateFailed');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const getInlineForm = (organizationId: string) =>
    inlineRepresentativeForms[organizationId] || { ...emptyRepresentative };

  const updateInlineForm = (organizationId: string, field: keyof CreateShippingAgentRepresentativeDto, value: string) => {
    setInlineRepresentativeForms((prev) => ({
      ...prev,
      [organizationId]: {
        ...(prev[organizationId] || { ...emptyRepresentative }),
        [field]: value,
      },
    }));
  };

  const handleAddRepresentativeToOrganization = async (organizationId: string) => {
    const draft = getInlineForm(organizationId);
    setError(null);
    setSuccessMessage(null);

    if (
      !draft.name.trim() ||
      !draft.email.trim() ||
      !draft.citizenId.trim() ||
      !draft.nationality.trim() ||
      !draft.phoneNumber.trim()
    ) {
      setError(t('shippingAgents.errors.repFieldsRequired'));
      return;
    }

    setSubmitting(true);
    try {
      await shippingAgentService.addRepresentativeToOrganization(organizationId, draft);
      setSuccessMessage(t('shippingAgents.messages.repAdded'));
      setInlineRepresentativeForms((prev) => ({
        ...prev,
        [organizationId]: { ...emptyRepresentative },
      }));
      await loadOrganizations(filters);
    } catch (err: any) {
      console.error('Error adding representative:', err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        t('shippingAgents.errors.repCreateFailed');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleRepresentativeStatus = async (repId: string, isActive: boolean) => {
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);
    try {
      if (isActive) {
        await shippingAgentService.deactivateRepresentative(repId);
        setSuccessMessage(t('shippingAgents.messages.repDeactivated'));
      } else {
        await shippingAgentService.reactivateRepresentative(repId);
        setSuccessMessage(t('shippingAgents.messages.repReactivated'));
      }
      await loadOrganizations(filters);
    } catch (err: any) {
      console.error('Error toggling representative status:', err);
      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        err?.message ||
        t('shippingAgents.errors.repUpdateFailed');
      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const representativesPreview = orgForm.representatives;

  return (
    <div className="shipping-agents-page">
      <div className="shipping-agents-header">
        <div>
          <p className="eyebrow">{t('shippingAgents.eyebrow')}</p>
          <h1>{t('shippingAgents.title')}</h1>
          <p className="subtitle">{t('shippingAgents.subtitle')}</p>
        </div>
        <div className="pill-stats">
          <span>{t('shippingAgents.totals.organizations', { count: organizations.length })}</span>
          <span>{t('shippingAgents.totals.representatives', { count: totalRepresentatives })}</span>
        </div>
      </div>

      {error && <div className="banner error">{error}</div>}
      {successMessage && <div className="banner success">{successMessage}</div>}

      <section className="card search-card">
        <div className="card-header">
          <div>
            <p className="eyebrow subtle">{t('shippingAgents.search.eyebrow')}</p>
            <h2>{t('shippingAgents.search.title')}</h2>
          </div>
          <div className="search-actions">
            <button className="ghost" onClick={handleClearFilters} disabled={loading}>
              {t('common.clear')}
            </button>
            <button className="primary" onClick={handleSearch} disabled={loading}>
              {t('common.search')}
            </button>
          </div>
        </div>
        <div className="search-grid">
          <label className="field">
            <span>{t('shippingAgents.fields.legalName')}</span>
            <input
              type="text"
              placeholder={t('shippingAgents.placeholders.legalName')}
              value={filters.legalName}
              onChange={(e) => setFilters((prev) => ({ ...prev, legalName: e.target.value }))}
            />
          </label>
          <label className="field">
            <span>{t('shippingAgents.fields.alternativeName')}</span>
            <input
              type="text"
              placeholder={t('shippingAgents.placeholders.alternativeName')}
              value={filters.alternativeName}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, alternativeName: e.target.value }))
              }
            />
          </label>
          <label className="field">
            <span>{t('shippingAgents.fields.taxNumber')}</span>
            <input
              type="text"
              placeholder={t('shippingAgents.placeholders.taxNumber')}
              value={filters.taxNumber}
              onChange={(e) => setFilters((prev) => ({ ...prev, taxNumber: e.target.value }))}
            />
          </label>
        </div>
      </section>

      <section className="card form-card">
        <div className="card-header">
          <div>
            <p className="eyebrow subtle">{t('shippingAgents.create.eyebrow')}</p>
            <h2>{t('shippingAgents.create.title')}</h2>
            <p className="subtitle">{t('shippingAgents.create.subtitle')}</p>
          </div>
          <div className="pill hint">{t('shippingAgents.create.hint')}</div>
        </div>

        <form className="org-form" onSubmit={handleCreateOrganization}>
          <div className="grid two">
            <label className="field">
              <span>{t('shippingAgents.fields.legalName')}</span>
              <input
                type="text"
                required
                value={orgForm.legalName}
                onChange={(e) => setOrgForm((prev) => ({ ...prev, legalName: e.target.value }))}
                placeholder={t('shippingAgents.placeholders.legalName')}
              />
            </label>
            <label className="field">
              <span>{t('shippingAgents.fields.alternativeName')} ({t('shippingAgents.labels.optional')})</span>
              <input
                type="text"
                value={orgForm.alternativeName || ''}
                onChange={(e) =>
                  setOrgForm((prev) => ({ ...prev, alternativeName: e.target.value }))
                }
                placeholder={t('shippingAgents.placeholders.alternativeName')}
              />
            </label>
          </div>

          <div className="grid two">
            <label className="field">
              <span>{t('shippingAgents.fields.address')}</span>
              <input
                type="text"
                required
                value={orgForm.address}
                onChange={(e) => setOrgForm((prev) => ({ ...prev, address: e.target.value }))}
                placeholder={t('shippingAgents.placeholders.address')}
              />
            </label>
            <label className="field">
              <span>{t('shippingAgents.fields.taxNumber')}</span>
              <input
                type="text"
                required
                value={orgForm.taxNumber}
                onChange={(e) => setOrgForm((prev) => ({ ...prev, taxNumber: e.target.value }))}
                placeholder={t('shippingAgents.placeholders.taxNumber')}
              />
            </label>
          </div>

          <div className="representative-builder">
            <div className="builder-header">
              <div>
                <p className="eyebrow subtle">{t('shippingAgents.create.repEyebrow')}</p>
                <h3>{t('shippingAgents.create.repTitle')}</h3>
                <p className="subtitle">{t('shippingAgents.create.repSubtitle')}</p>
              </div>
              <button
                type="button"
                className="ghost"
                onClick={addRepresentativeToForm}
                disabled={submitting}
              >
                {t('shippingAgents.actions.addRepresentative')}
              </button>
            </div>

            <div className="grid five">
              <label className="field">
                <span>{t('shippingAgents.fields.repName')}</span>
                <input
                  type="text"
                  value={representativeDraft.name}
                  onChange={(e) =>
                    setRepresentativeDraft((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={t('shippingAgents.placeholders.repName')}
                />
              </label>
              <label className="field">
                <span>{t('shippingAgents.fields.citizenId')}</span>
                <input
                  type="text"
                  value={representativeDraft.citizenId}
                  onChange={(e) =>
                    setRepresentativeDraft((prev) => ({ ...prev, citizenId: e.target.value }))
                  }
                  placeholder={t('shippingAgents.placeholders.citizenId')}
                />
              </label>
              <label className="field">
                <span>{t('shippingAgents.fields.nationality')}</span>
                <input
                  type="text"
                  value={representativeDraft.nationality}
                  onChange={(e) =>
                    setRepresentativeDraft((prev) => ({ ...prev, nationality: e.target.value }))
                  }
                  placeholder={t('shippingAgents.placeholders.nationality')}
                />
              </label>
              <label className="field">
                <span>{t('shippingAgents.fields.email')}</span>
                <input
                  type="email"
                  value={representativeDraft.email}
                  onChange={(e) =>
                    setRepresentativeDraft((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder={t('shippingAgents.placeholders.email')}
                />
              </label>
              <label className="field">
                <span>{t('shippingAgents.fields.phoneNumber')}</span>
                <input
                  type="tel"
                  value={representativeDraft.phoneNumber}
                  onChange={(e) =>
                    setRepresentativeDraft((prev) => ({ ...prev, phoneNumber: e.target.value }))
                  }
                  placeholder={t('shippingAgents.placeholders.phoneNumber')}
                />
              </label>
            </div>

            <div className="chip-row">
              <span className="chip">{t('shippingAgents.create.repRequirement')}</span>
              <span className="chip muted">
                {t('shippingAgents.create.repCount', { count: representativesPreview.length })}
              </span>
            </div>

            {representativesPreview.length > 0 && (
              <div className="representatives-preview">
                {representativesPreview.map((rep, index) => (
                  <div key={`${rep.email}-${index}`} className="rep-card">
                    <div>
                      <p className="rep-name">{rep.name}</p>
                      <p className="rep-meta">{rep.email} | {rep.phoneNumber}</p>
                      <p className="rep-meta">
                        {rep.citizenId} | {rep.nationality}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => removeRepresentativeFromForm(index)}
                      aria-label={t('common.delete')}
                    >
                      x
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="form-actions">
            <button type="button" className="ghost" onClick={resetOrganizationForm} disabled={submitting}>
              {t('common.clear')}
            </button>
            <button type="submit" className="primary" disabled={submitting}>
              {submitting ? t('common.loading') : t('shippingAgents.actions.createOrganization')}
            </button>
          </div>
        </form>
      </section>

      <section className="card list-card">
        <div className="card-header">
          <div>
            <p className="eyebrow subtle">{t('shippingAgents.list.eyebrow')}</p>
            <h2>{t('shippingAgents.list.title')}</h2>
          </div>
          <div className="pill hint">
            {t('shippingAgents.list.description')}
          </div>
        </div>

        {loading ? (
          <div className="loading-block">{t('common.loading')}</div>
        ) : organizations.length === 0 ? (
          <div className="empty-state">
            <p>{t('shippingAgents.list.empty')}</p>
          </div>
        ) : (
          <div className="org-grid">
            {organizations.map((org) => (
              <div key={org.id} className="org-card">
                <div className="org-card-header">
                  <div>
                    <p className="eyebrow subtle">{org.taxNumber}</p>
                    <h3>{org.legalName}</h3>
                    {org.alternativeName && <p className="alt-name">{org.alternativeName}</p>}
                    <p className="org-address">{org.address}</p>
                  </div>
                  <span className="chip">{t('shippingAgents.fields.taxNumber')}: {org.taxNumber}</span>
                </div>

                <div className="representatives-section">
                  <div className="section-header">
                    <h4>{t('shippingAgents.fields.representatives')}</h4>
                    <span className="chip muted">
                      {t('shippingAgents.create.repCount', { count: org.representatives?.length || 0 })}
                    </span>
                  </div>

                  {org.representatives && org.representatives.length > 0 ? (
                    <div className="rep-list">
                      {org.representatives.map((rep) => (
                        <div key={rep.id} className="rep-list-item">
                          <div>
                            <p className="rep-name">{rep.name}</p>
                            <p className="rep-meta">{rep.email} | {rep.phoneNumber}</p>
                            <p className="rep-meta">
                              {rep.citizenId} | {rep.nationality}
                            </p>
                          </div>
                          <div className="rep-actions">
                            <span className={`status ${rep.active ? 'active' : 'inactive'}`}>
                              {rep.active
                                ? t('shippingAgents.status.active')
                                : t('shippingAgents.status.inactive')}
                            </span>
                            <button
                              className="ghost small"
                              onClick={() => handleToggleRepresentativeStatus(rep.id, rep.active)}
                              disabled={submitting}
                            >
                              {rep.active
                                ? t('shippingAgents.actions.deactivate')
                                : t('shippingAgents.actions.reactivate')}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="empty-inline">{t('shippingAgents.list.noRepresentatives')}</p>
                  )}
                </div>

                <div className="inline-form">
                  <div className="section-header">
                    <div>
                      <p className="eyebrow subtle">{t('shippingAgents.inline.eyebrow')}</p>
                      <h4>{t('shippingAgents.inline.title')}</h4>
                    </div>
                    <button
                      className="primary small"
                      onClick={() => handleAddRepresentativeToOrganization(org.id)}
                      disabled={submitting}
                    >
                      {t('shippingAgents.inline.add')}
                    </button>
                  </div>
                  <div className="grid three">
                    <label className="field">
                      <span>{t('shippingAgents.fields.repName')}</span>
                      <input
                        type="text"
                        value={getInlineForm(org.id).name}
                        onChange={(e) => updateInlineForm(org.id, 'name', e.target.value)}
                        placeholder={t('shippingAgents.placeholders.repName')}
                      />
                    </label>
                    <label className="field">
                      <span>{t('shippingAgents.fields.email')}</span>
                      <input
                        type="email"
                        value={getInlineForm(org.id).email}
                        onChange={(e) => updateInlineForm(org.id, 'email', e.target.value)}
                        placeholder={t('shippingAgents.placeholders.email')}
                      />
                    </label>
                    <label className="field">
                      <span>{t('shippingAgents.fields.phoneNumber')}</span>
                      <input
                        type="tel"
                        value={getInlineForm(org.id).phoneNumber}
                        onChange={(e) => updateInlineForm(org.id, 'phoneNumber', e.target.value)}
                        placeholder={t('shippingAgents.placeholders.phoneNumber')}
                      />
                    </label>
                  </div>
                  <div className="grid two">
                    <label className="field">
                      <span>{t('shippingAgents.fields.citizenId')}</span>
                      <input
                        type="text"
                        value={getInlineForm(org.id).citizenId}
                        onChange={(e) => updateInlineForm(org.id, 'citizenId', e.target.value)}
                        placeholder={t('shippingAgents.placeholders.citizenId')}
                      />
                    </label>
                    <label className="field">
                      <span>{t('shippingAgents.fields.nationality')}</span>
                      <input
                        type="text"
                        value={getInlineForm(org.id).nationality}
                        onChange={(e) => updateInlineForm(org.id, 'nationality', e.target.value)}
                        placeholder={t('shippingAgents.placeholders.nationality')}
                      />
                    </label>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default ShippingAgentOrganizationsPage;
