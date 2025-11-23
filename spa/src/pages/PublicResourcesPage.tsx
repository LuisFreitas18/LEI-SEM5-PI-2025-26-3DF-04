import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { publicResourcesService } from '@/services';
import { PublicResourceFile } from '@/types/publicResource.types';
import { useAuth } from '@/contexts/AuthContext';
import './PublicResourcesPage.css';

const formatBytes = (bytes: number): string => {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(value >= 10 ? 0 : 1)} ${sizes[i]}`;
};

const PublicResourcesPage = () => {
  const { isAuthenticated, login, hasRole } = useAuth();
  const isAdmin = hasRole('Administrator');
  const { t } = useTranslation();

  const [files, setFiles] = useState<PublicResourceFile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated) {
      loadFiles();
    }
  }, [isAuthenticated]);

  const loadFiles = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await publicResourcesService.list();
      setFiles(data);
    } catch (err: any) {
      console.error('Failed to load public resources', err);
      setError(t('publicResources.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (file: PublicResourceFile) => {
    try {
      const result = await publicResourcesService.download(file.name);
      const url = window.URL.createObjectURL(result.blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download failed', err);
      setError(t('publicResources.downloadError'));
    }
  };

  const handleUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setError(null);
    setStatusMessage(null);
    setUploading(true);

    try {
      await publicResourcesService.upload(file);
      setStatusMessage(t('publicResources.uploadSuccess'));
      await loadFiles();
    } catch (err: any) {
      console.error('Upload failed', err);
      setError(err.response?.data || t('publicResources.uploadError'));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (file: PublicResourceFile) => {
    if (!window.confirm(t('publicResources.deleteConfirm', { name: file.name }))) return;

    setError(null);
    setStatusMessage(null);

    try {
      await publicResourcesService.delete(file.name);
      setStatusMessage(t('publicResources.deleteSuccess'));
      await loadFiles();
    } catch (err: any) {
      console.error('Delete failed', err);
      setError(t('publicResources.deleteError'));
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="public-resources-page">
        <div className="card">
          <h1>{t('publicResources.loginTitle')}</h1>
          <p>{t('publicResources.loginPrompt')}</p>
          <button className="primary-btn" onClick={() => login()}>
            {t('publicResources.loginButton')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="public-resources-page">
      <div className="header-row">
        <div>
          <p className="eyebrow">{t('publicResources.eyebrow')}</p>
          <h1>{t('publicResources.title')}</h1>
          <p className="muted">{t('publicResources.description')}</p>
        </div>
        {isAdmin && (
          <label className="upload-btn">
            <input type="file" onChange={handleUpload} disabled={uploading} />
            {uploading ? t('publicResources.uploading') : t('publicResources.uploadLabel')}
          </label>
        )}
      </div>

      {error && <div className="alert error">{error}</div>}
      {statusMessage && <div className="alert success">{statusMessage}</div>}

      {loading ? (
        <div className="loading">{t('publicResources.loading')}</div>
      ) : files.length === 0 ? (
        <div className="empty">
          <p>{t('publicResources.empty')}</p>
          {isAdmin && <p>{t('publicResources.emptyAdmin')}</p>}
        </div>
      ) : (
        <div className="files-grid">
          {files.map((file) => (
            <div key={file.name} className="file-card">
              <div className="file-header">
                <div>
                  <div className="file-name">{file.name}</div>
                  <div className="file-meta">
                    <span>{formatBytes(file.size)}</span>
                    <span> · </span>
                    <span>{new Date(file.lastModifiedUtc).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="file-actions">
                <button className="ghost-btn" onClick={() => handleDownload(file)}>
                  {t('publicResources.download')}
                </button>
                {isAdmin && (
                  <button className="danger-btn" onClick={() => handleDelete(file)}>
                    {t('publicResources.remove')}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PublicResourcesPage;
