import React, { useState, useEffect, useRef, ErrorInfo } from 'react';
import { ednaAPI } from '../../services/api';

// Error boundary component
class EDnaErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('EDna Module Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      let errorMessage = 'An unexpected error occurred';
      if (this.state.error) {
        if (typeof this.state.error === 'string') {
          errorMessage = this.state.error;
        } else if (this.state.error.message) {
          errorMessage = this.state.error.message;
        } else if (typeof this.state.error === 'object') {
          const err = this.state.error as any;
          errorMessage = err.msg || err.message || err.detail || JSON.stringify(err);
        }
      }

      return (
        <div className="space-y-6 p-6">
          <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-6 backdrop-blur-md">
            <h2 className="text-red-300 font-semibold mb-2">Error in eDNA Module</h2>
            <p className="text-red-200 mb-4 break-words">{errorMessage}</p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

const EDnaModule: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sampleId, setSampleId] = useState('');
  const [stationId, setStationId] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const params: any = { limit: 100 };
      if (searchTerm) params.species_name = searchTerm;
      const response = await ednaAPI.getAll(params);

      if (Array.isArray(response.data)) {
        setData(response.data);
      } else {
        setData([]);
      }
    } catch (error: any) {
      console.error('Error fetching eDNA data:', error);

      let errorMsg = 'Unknown error';
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (Array.isArray(detail)) {
          errorMsg = detail.map((err: any) => {
            if (typeof err === 'string') return err;
            return err.msg || err.message || JSON.stringify(err);
          }).join(', ');
        } else if (typeof detail === 'string') {
          errorMsg = detail;
        } else if (detail.message) {
          errorMsg = detail.message;
        } else {
          errorMsg = JSON.stringify(detail);
        }
      } else if (error.message) {
        errorMsg = error.message;
      }

      setError(errorMsg);
      setUploadMessage({
        type: 'error',
        text: `Failed to fetch data: ${errorMsg}`,
      });
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchTerm]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.target.files?.[0];
    if (!file) return;

    if (!sampleId.trim()) {
      setUploadMessage({ type: 'error', text: 'Please enter a sample ID' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      setError(null);
      const uploadData: any = {};
      if (stationId && stationId.trim()) {
        uploadData.station_id = stationId.trim();
      }
      if (latitude && latitude.trim()) {
        const lat = parseFloat(latitude);
        if (!isNaN(lat)) {
          uploadData.latitude = lat;
        }
      }
      if (longitude && longitude.trim()) {
        const lon = parseFloat(longitude);
        if (!isNaN(lon)) {
          uploadData.longitude = lon;
        }
      }

      await ednaAPI.uploadSequence(sampleId, file, uploadData);

      setUploadMessage({
        type: 'success',
        text: 'eDNA sequence uploaded successfully!',
      });

      setSampleId('');
      setStationId('');
      setLatitude('');
      setLongitude('');

      setTimeout(() => {
        fetchData().catch((err) => {
          console.error('Error refreshing after upload:', err);
        });
      }, 1500);
    } catch (error: any) {
      console.error('Upload error:', error);

      let errorMsg = 'Upload failed. Please try again.';
      if (error.response?.data?.detail) {
        const detail = error.response.data.detail;
        if (Array.isArray(detail)) {
          errorMsg = detail.map((err: any) => {
            if (typeof err === 'string') return err;
            const location = err.loc ? err.loc.join('.') : '';
            const msg = err.msg || err.message || 'Validation error';
            return location ? `${location}: ${msg}` : msg;
          }).join(', ');
        } else if (typeof detail === 'string') {
          errorMsg = detail;
        } else if (detail.message) {
          errorMsg = detail.message;
        } else {
          errorMsg = detail.msg || detail.message || JSON.stringify(detail);
        }
      } else if (error.message) {
        errorMsg = error.message;
      }

      setError(errorMsg);
      setUploadMessage({
        type: 'error',
        text: errorMsg,
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const triggerFileInput = (e?: React.MouseEvent<HTMLButtonElement>) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!sampleId.trim()) {
      setUploadMessage({ type: 'error', text: 'Please enter a sample ID first' });
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-green-200 to-emerald-400">
          Molecular Biology & eDNA
        </h1>
        <p className="mt-2 text-ocean-200">Environmental DNA sequences and species detection</p>
      </div>

      {/* Upload Section */}
      <div className="glass-card p-6 rounded-2xl">
        <h2 className="font-semibold text-ocean-100 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
          </svg>
          Upload eDNA Sequence
        </h2>
        <form onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); }} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            <input
              type="text"
              placeholder="Sample ID *"
              value={sampleId}
              onChange={(e) => setSampleId(e.target.value)}
              className="form-input-dark"
              required
            />
            <input
              type="text"
              placeholder="Station ID (optional)"
              value={stationId}
              onChange={(e) => setStationId(e.target.value)}
              className="form-input-dark"
            />
            <input
              type="number"
              placeholder="Latitude (optional)"
              value={latitude}
              onChange={(e) => setLatitude(e.target.value)}
              className="form-input-dark"
            />
            <input
              type="number"
              placeholder="Longitude (optional)"
              value={longitude}
              onChange={(e) => setLongitude(e.target.value)}
              className="form-input-dark"
            />
          </div>
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".fasta,.fastq,.txt"
              className="hidden"
            />
            <button
              type="button"
              onClick={triggerFileInput}
              disabled={uploading || !sampleId.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white rounded-xl shadow-lg shadow-emerald-900/20 transition-all disabled:opacity-50 font-medium"
            >
              {uploading ? 'Uploading...' : 'Upload Sequence'}
            </button>
          </div>
        </form>
      </div>

      {uploadMessage && (
        <div
          className={`p-4 rounded-xl backdrop-blur-md border ${uploadMessage.type === 'success'
              ? 'bg-green-500/10 border-green-500/20 text-green-300'
              : 'bg-red-500/10 border-red-500/20 text-red-300'
            }`}
        >
          {uploadMessage.text}
        </div>
      )}

      {/* Search */}
      <div className="glass-card p-4 rounded-2xl">
        <input
          type="text"
          placeholder="Search by species name..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="form-input-dark"
        />
      </div>

      {/* Data Cards */}
      {loading && data.length === 0 && (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <div className="animate-spin text-emerald-400 text-4xl mb-4">⟳</div>
          <p className="text-ocean-300">Loading eDNA data...</p>
        </div>
      )}

      <div className="space-y-4">
        {data && Array.isArray(data) && data.map((record) => {
          if (!record || !record.id) {
            return null;
          }
          return (
            <div key={record.id} className="glass-card p-6 rounded-2xl hover:scale-[1.01] transition-transform duration-300">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-emerald-300">{record.sample_id}</h3>
                  {record.station_id && (
                    <p className="text-sm text-ocean-300">Station: {record.station_id}</p>
                  )}
                  {record.sample_date && (
                    <p className="text-sm text-ocean-300">
                      Date: {(() => {
                        try {
                          return new Date(record.sample_date).toLocaleDateString();
                        } catch {
                          return record.sample_date;
                        }
                      })()}
                    </p>
                  )}
                  {record.latitude && record.longitude && (
                    <p className="text-sm text-ocean-300">
                      Location: {(() => {
                        try {
                          const lat = typeof record.latitude === 'string' ? parseFloat(record.latitude) : record.latitude;
                          const lon = typeof record.longitude === 'string' ? parseFloat(record.longitude) : record.longitude;
                          return `${lat?.toFixed(4) || record.latitude}, ${lon?.toFixed(4) || record.longitude}`;
                        } catch {
                          return `${record.latitude}, ${record.longitude}`;
                        }
                      })()}
                    </p>
                  )}
                </div>
                {record.sequence_type && (
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-full text-sm border border-blue-500/30">
                    {record.sequence_type}
                  </span>
                )}
              </div>

              {record.detected_species && Array.isArray(record.detected_species) && record.detected_species.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-semibold text-ocean-200 mb-2">Detected Species:</h4>
                  <div className="space-y-2">
                    {record.detected_species.map((species: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-center p-2 bg-white/5 rounded-lg border border-white/10">
                        <span className="font-medium text-emerald-300">{species?.species_name || 'Unknown'}</span>
                        <span className="text-sm text-ocean-300">
                          Confidence: {species?.confidence ? (parseFloat(species.confidence) * 100).toFixed(1) : 0}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {(!record.detected_species || !Array.isArray(record.detected_species) || record.detected_species.length === 0) && (
                <p className="text-ocean-400 text-sm mt-4">No species detected</p>
              )}
            </div>
          );
        })}
      </div>

      {data.length === 0 && !loading && (
        <div className="text-center py-12 glass-panel p-8 rounded-2xl">
          <p className="text-ocean-300 text-lg">No eDNA records found.</p>
          <p className="mt-2 text-sm text-ocean-400">Upload a sequence file to get started.</p>
        </div>
      )}

      {/* Error display */}
      {error && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 backdrop-blur-md">
          <p className="text-yellow-200 text-sm break-words">Warning: {String(error)}</p>
          <button
            onClick={() => {
              setError(null);
              fetchData();
            }}
            className="mt-2 px-3 py-1 bg-yellow-600 text-white rounded-xl text-sm hover:bg-yellow-700"
          >
            Retry
          </button>
        </div>
      )}

      <style>{`
        .form-input-dark {
            width: 100%;
            background-color: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 0.75rem;
            padding: 0.75rem 1rem;
            color: #f0f9ff;
            outline: none;
            transition: all 0.2s;
        }
        .form-input-dark:focus {
            border-color: #10b981;
            box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.1);
        }
      `}</style>
    </div>
  );
};

const EDnaModuleWithErrorBoundary: React.FC = () => {
  return (
    <EDnaErrorBoundary>
      <EDnaModule />
    </EDnaErrorBoundary>
  );
};

export default EDnaModuleWithErrorBoundary;
