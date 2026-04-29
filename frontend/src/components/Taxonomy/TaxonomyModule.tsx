import React, { useState, useEffect, useRef } from 'react';
import { taxonomyAPI } from '../../services/api';

const TaxonomyModule: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    species_name: '',
    species_code: '',
    kingdom: '',
    phylum: '',
    class_name: '',
    order: '',
    family: '',
    genus: '',
    description: '',
    habitat: '',
    conservation_status: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 100 };
      if (searchTerm) params.species_name = searchTerm;
      const response = await taxonomyAPI.getAll(params);
      setData(response.data || []);
    } catch (error: any) {
      console.error('Error fetching taxonomy data:', error);
      setUploadMessage({
        type: 'error',
        text: `Failed to fetch data: ${error.response?.data?.detail || error.message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [searchTerm]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.json')) {
      setUploadMessage({ type: 'error', text: 'Please upload a JSON file' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      const response = await taxonomyAPI.uploadJSON(file);
      if (response.data.status === 'success') {
        const errorCount = response.data.errors?.length || 0;
        const successMsg = `Successfully uploaded ${response.data.records_created} records!`;
        const errorMsg = errorCount > 0 ? ` (${errorCount} errors)` : '';
        setUploadMessage({
          type: 'success',
          text: successMsg + errorMsg,
        });
        setTimeout(() => fetchData(), 500);
      } else {
        setUploadMessage({
          type: 'error',
          text: response.data.message || 'Upload failed',
        });
      }
    } catch (error: any) {
      setUploadMessage({
        type: 'error',
        text: error.response?.data?.detail || error.message || 'Upload failed. Please try again.',
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleCreateRecord = async () => {
    if (!formData.species_name.trim()) {
      setUploadMessage({ type: 'error', text: 'Species name is required' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      await taxonomyAPI.create(formData);
      setUploadMessage({
        type: 'success',
        text: 'Taxonomy record created successfully!',
      });
      setShowCreateForm(false);
      setFormData({
        species_name: '',
        species_code: '',
        kingdom: '',
        phylum: '',
        class_name: '',
        order: '',
        family: '',
        genus: '',
        description: '',
        habitat: '',
        conservation_status: '',
      });
      fetchData();
    } catch (error: any) {
      setUploadMessage({
        type: 'error',
        text: error.response?.data?.detail || 'Failed to create record',
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center glass-panel p-6 rounded-2xl">
        <div>
          <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-200 to-pink-400">
            Taxonomy
          </h1>
          <p className="mt-2 text-ocean-200">Species classification and taxonomic information</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-400 hover:to-pink-500 text-white rounded-xl shadow-lg shadow-purple-900/20 transition-all font-medium"
          >
            {showCreateForm ? 'Cancel' : 'Add New Species'}
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white rounded-xl shadow-lg shadow-teal-900/20 transition-all disabled:opacity-50 font-medium"
          >
            {uploading ? 'Uploading...' : 'Upload JSON'}
          </button>
        </div>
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

      {/* Create Form */}
      {showCreateForm && (
        <div className="glass-card p-6 rounded-2xl">
          <h2 className="text-xl font-semibold text-ocean-100 mb-4">Add New Species</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: 'Species Name *', key: 'species_name', required: true },
              { label: 'Species Code', key: 'species_code' },
              { label: 'Kingdom', key: 'kingdom' },
              { label: 'Phylum', key: 'phylum' },
              { label: 'Class', key: 'class_name' },
              { label: 'Order', key: 'order' },
              { label: 'Family', key: 'family' },
              { label: 'Genus', key: 'genus' },
              { label: 'Habitat', key: 'habitat' },
              { label: 'Conservation Status', key: 'conservation_status' },
            ].map(field => (
              <div key={field.key}>
                <label className="block text-sm font-medium text-ocean-200 mb-1">{field.label}</label>
                <input
                  type="text"
                  value={(formData as any)[field.key]}
                  onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                  className="form-input-dark"
                  required={field.required}
                />
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ocean-200 mb-1">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="form-input-dark"
                rows={3}
              />
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              onClick={handleCreateRecord}
              disabled={uploading || !formData.species_name.trim()}
              className="px-4 py-2 bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-500 hover:to-cyan-500 text-white rounded-xl transition-all disabled:opacity-50 font-medium"
            >
              {uploading ? 'Creating...' : 'Create Record'}
            </button>
            <button
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 bg-white/10 hover:bg-white/20 text-ocean-200 rounded-xl transition-all"
            >
              Cancel
            </button>
          </div>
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

      {/* Data Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((record) => (
          <div key={record.id} className="glass-card p-6 rounded-2xl hover:scale-[1.02] transition-transform duration-300">
            <h3 className="text-xl font-semibold text-purple-300 mb-3">{record.species_name}</h3>
            <div className="space-y-2 text-sm">
              {record.species_code && (
                <p className="text-ocean-200">
                  <span className="font-medium text-ocean-300">Code:</span> {record.species_code}
                </p>
              )}
              {[
                { label: 'Kingdom', key: 'kingdom' },
                { label: 'Phylum', key: 'phylum' },
                { label: 'Class', key: 'class_name' },
                { label: 'Order', key: 'order' },
                { label: 'Family', key: 'family' },
                { label: 'Genus', key: 'genus' },
                { label: 'Habitat', key: 'habitat' },
              ].map(({ label, key }) =>
                record[key] ? (
                  <p key={key} className="text-ocean-200">
                    <span className="font-medium text-ocean-300">{label}:</span> {record[key]}
                  </p>
                ) : null
              )}
              {record.conservation_status && (
                <p className="text-ocean-200">
                  <span className="font-medium text-ocean-300">Status:</span>{' '}
                  <span className="text-orange-400">{record.conservation_status}</span>
                </p>
              )}
              {record.description && (
                <p className="mt-2 text-ocean-300 text-xs italic">
                  {record.description.substring(0, 150)}...
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {loading && (
        <div className="text-center py-12 text-ocean-300">Loading taxonomy data...</div>
      )}

      {data.length === 0 && !loading && (
        <div className="text-center py-12 glass-panel p-8 rounded-2xl">
          <p className="text-ocean-300 text-lg">No taxonomy records found.</p>
          <p className="mt-2 text-sm text-ocean-400">Click "Add New Species" or "Upload JSON" to add data.</p>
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
            border-color: #a855f7;
            box-shadow: 0 0 0 2px rgba(168, 85, 247, 0.1);
        }
        textarea.form-input-dark {
            resize: vertical;
            min-height: 80px;
        }
      `}</style>
    </div>
  );
};

export default TaxonomyModule;
