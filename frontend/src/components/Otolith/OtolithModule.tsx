import React, { useState, useEffect, useRef } from 'react';
import { otolithAPI } from '../../services/api';

const OtolithModule: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [specimenId, setSpecimenId] = useState('');
  const [speciesName, setSpeciesName] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const response = await otolithAPI.getAll({ limit: 100 });
      setData(response.data || []);
    } catch (error: any) {
      console.error('Error fetching otolith data:', error);
      setUploadMessage({
        type: 'error',
        text: `Failed to fetch data: ${error.response?.data?.detail || error.message || 'Unknown error'}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleViewImage = async (id: number) => {
    try {
      const response = await otolithAPI.getImage(id);
      const url = URL.createObjectURL(response.data);
      setImageUrl(url);
      const record = data.find((d) => d.id === id);
      setSelectedRecord(record);
    } catch (error) {
      console.error('Error fetching image:', error);
      setUploadMessage({ type: 'error', text: 'Failed to load image' });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!specimenId.trim()) {
      setUploadMessage({ type: 'error', text: 'Please enter a specimen ID' });
      return;
    }

    if (!file.type.startsWith('image/')) {
      setUploadMessage({ type: 'error', text: 'Please upload an image file' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      await otolithAPI.upload(specimenId, file, speciesName || undefined);
      setUploadMessage({
        type: 'success',
        text: 'Otolith image uploaded and processed successfully!',
      });
      setSpecimenId('');
      setSpeciesName('');
      setTimeout(() => fetchData(), 500);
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

  const triggerFileInput = () => {
    if (!specimenId.trim()) {
      setUploadMessage({ type: 'error', text: 'Please enter a specimen ID first' });
      return;
    }
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 rounded-2xl">
        <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-400">
          Otolith Morphology
        </h1>
        <p className="mt-2 text-ocean-200">Otolith images and morphometric analysis</p>
      </div>

      {/* Upload Section */}
      <div className="glass-card p-6 rounded-2xl">
        <h2 className="font-semibold text-ocean-100 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Upload Otolith Image
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Specimen ID *"
            value={specimenId}
            onChange={(e) => setSpecimenId(e.target.value)}
            className="form-input-dark"
            required
          />
          <input
            type="text"
            placeholder="Species Name (optional)"
            value={speciesName}
            onChange={(e) => setSpeciesName(e.target.value)}
            className="form-input-dark"
          />
          <div className="flex gap-2">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              onClick={triggerFileInput}
              disabled={uploading || !specimenId.trim()}
              className="px-5 py-2.5 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-400 hover:to-indigo-500 text-white rounded-xl shadow-lg shadow-blue-900/20 transition-all disabled:opacity-50 font-medium flex-1"
            >
              {uploading ? 'Uploading...' : 'Upload Image'}
            </button>
          </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Records List */}
        <div className="lg:col-span-2">
          <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
            <div className="px-6 py-4 border-b border-white/5 bg-white/5">
              <h2 className="font-semibold text-ocean-100">Otolith Records ({data.length})</h2>
            </div>
            {loading && (
              <div className="p-8 text-center text-ocean-300">Loading otolith records...</div>
            )}
            {!loading && data.length === 0 && (
              <div className="p-8 text-center text-ocean-400">No otolith records found. Upload an image to get started.</div>
            )}
            <div className="divide-y divide-white/5">
              {data.map((record) => (
                <div key={record.id} className="p-4 hover:bg-white/5 transition-colors">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-semibold text-blue-300">{record.specimen_id}</h3>
                      {record.species_name && (
                        <p className="text-sm text-ocean-300">Species: {record.species_name}</p>
                      )}
                      {record.classification_result && (
                        <p className="text-sm text-ocean-300">
                          Classification: {record.classification_result} (
                          {record.confidence_score ? (record.confidence_score * 100).toFixed(1) : 0}%)
                        </p>
                      )}
                      {record.morphometric_features && (
                        <div className="mt-2 text-xs text-ocean-400 space-y-0.5">
                          <p>Length: {record.morphometric_features.length_mm} mm</p>
                          <p>Area: {record.morphometric_features.area_mm2} mm²</p>
                          <p>Circularity: {record.morphometric_features.circularity?.toFixed(3)}</p>
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => handleViewImage(record.id)}
                      className="px-4 py-2 bg-gradient-to-r from-ocean-600 to-cyan-600 hover:from-ocean-500 hover:to-cyan-500 text-white rounded-lg text-sm transition-all"
                    >
                      View Image
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Image Viewer */}
        <div className="glass-card p-6 rounded-2xl">
          <h2 className="font-semibold text-ocean-100 mb-4">Image Viewer</h2>
          {imageUrl && selectedRecord ? (
            <div>
              <img src={imageUrl} alt={selectedRecord.specimen_id} className="w-full rounded-lg mb-4 border border-white/10" />
              <div className="text-sm space-y-2">
                <p className="text-ocean-200">
                  <span className="font-medium text-ocean-300">Specimen ID:</span> {selectedRecord.specimen_id}
                </p>
                {selectedRecord.species_name && (
                  <p className="text-ocean-200">
                    <span className="font-medium text-ocean-300">Species:</span> {selectedRecord.species_name}
                  </p>
                )}
                {selectedRecord.morphometric_features && (
                  <div className="mt-4">
                    <p className="font-medium text-ocean-300 mb-2">Morphometric Features:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs text-ocean-400">
                      <li>Length: {selectedRecord.morphometric_features.length_mm} mm</li>
                      <li>Width: {selectedRecord.morphometric_features.width_mm} mm</li>
                      <li>Area: {selectedRecord.morphometric_features.area_mm2} mm²</li>
                      <li>Perimeter: {selectedRecord.morphometric_features.perimeter_mm} mm</li>
                      <li>Circularity: {selectedRecord.morphometric_features.circularity?.toFixed(3)}</li>
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-ocean-400 text-center py-12">Select a record to view image</p>
          )}
        </div>
      </div>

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
            border-color: #3b82f6;
            box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.1);
        }
      `}</style>
    </div>
  );
};

export default OtolithModule;
