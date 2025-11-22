import { useEffect, useState } from 'react';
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
      setError('Nao foi possivel carregar os recursos.');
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
      setError('Erro ao fazer download.');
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
      setStatusMessage('Ficheiro carregado com sucesso.');
      await loadFiles();
    } catch (err: any) {
      console.error('Upload failed', err);
      setError(err.response?.data || 'Erro ao enviar o ficheiro.');
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const handleDelete = async (file: PublicResourceFile) => {
    if (!window.confirm(`Remover "${file.name}"?`)) return;

    setError(null);
    setStatusMessage(null);

    try {
      await publicResourcesService.delete(file.name);
      setStatusMessage('Ficheiro removido.');
      await loadFiles();
    } catch (err: any) {
      console.error('Delete failed', err);
      setError('Erro ao remover o ficheiro.');
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="public-resources-page">
        <div className="card">
          <h1>Recursos Publicos</h1>
          <p>Autentica-te para ver e descarregar os documentos partilhados.</p>
          <button className="primary-btn" onClick={() => login()}>
            Entrar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="public-resources-page">
      <div className="header-row">
        <div>
          <p className="eyebrow">Recursos Publicos Partilhados</p>
          <h1>Documentos para todos os utilizadores autenticados</h1>
          <p className="muted">
            Estes ficheiros sao lidos por todos os utilizadores registados. Apenas Administradores podem
            adicionar ou remover.
          </p>
        </div>
        {isAdmin && (
          <label className="upload-btn">
            <input type="file" onChange={handleUpload} disabled={uploading} />
            {uploading ? 'A enviar...' : 'Upload (Admin)'}
          </label>
        )}
      </div>

      {error && <div className="alert error">{error}</div>}
      {statusMessage && <div className="alert success">{statusMessage}</div>}

      {loading ? (
        <div className="loading">A carregar...</div>
      ) : files.length === 0 ? (
        <div className="empty">
          <p>Nao ha ficheiros ainda.</p>
          {isAdmin && <p>Faz upload do primeiro documento para o partilhar.</p>}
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
                    <span>•</span>
                    <span>{new Date(file.lastModifiedUtc).toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <div className="file-actions">
                <button className="ghost-btn" onClick={() => handleDownload(file)}>
                  Download
                </button>
                {isAdmin && (
                  <button className="danger-btn" onClick={() => handleDelete(file)}>
                    Remover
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
