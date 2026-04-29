import React, { useState, useEffect, useRef } from 'react';
import { fisheriesAPI } from '../../services/api';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const FisheriesModule: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [species, setSpecies] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedSpecies, setSelectedSpecies] = useState('');

  useEffect(() => {
    fetchData();
    fetchSpecies();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params: any = { limit: 100 };
      if (selectedSpecies) params.species_name = selectedSpecies;
      const response = await fisheriesAPI.getAll(params);
      setData(response.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchSpecies = async () => {
    try {
      const response = await fisheriesAPI.getSpecies();
      setSpecies(response.data);
    } catch (error) {
      console.error('Error fetching species:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedSpecies]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.csv')) {
      setUploadMessage({ type: 'error', text: 'Please upload a CSV file' });
      return;
    }

    setUploading(true);
    setUploadMessage(null);

    try {
      const response = await fisheriesAPI.uploadCSV(file);
      if (response.data.status === 'success') {
        setUploadMessage({
          type: 'success',
          text: `Successfully uploaded ${response.data.records_created} records!`,
        });
        fetchData(); // Refresh data
        fetchSpecies(); // Refresh species list
      } else {
        setUploadMessage({
          type: 'error',
          text: response.data.message || 'Upload failed',
        });
      }
    } catch (error: any) {
      setUploadMessage({
        type: 'error',
        text: error.response?.data?.detail || 'Upload failed. Please try again.',
      });
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const speciesCount: { [key: string]: number } = {};
  data.forEach((record) => {
    speciesCount[record.species_name] = (speciesCount[record.species_name] || 0) + 1;
  });

  const chartData = {
    labels: Object.keys(speciesCount).slice(0, 10),
    datasets: [
      {
        label: 'Observations',
        data: Object.values(speciesCount).slice(0, 10),
        backgroundColor: 'rgba(45, 212, 191, 0.6)', // teal-400
        borderColor: '#2dd4bf',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const chartOptions: ChartOptions<any> = {
    responsive: true,
    plugins: {
      legend: {
        labels: { color: '#e0f2fe' }
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#7dd3fc' }
      },
      y: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#7dd3fc' }
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center glass-panel p-6 rounded-2xl">
        <div>
          <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-teal-200 to-emerald-400">
            Fisheries & Biodiversity
          </h1>
          <p className="mt-2 text-ocean-200">Species records, distribution, and abundance</p>
        </div>
        <div className="flex gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".csv"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white rounded-xl shadow-lg shadow-teal-900/20 transition-all disabled:opacity-50 font-medium"
          >
            {uploading ? 'Uploading...' : 'Upload CSV'}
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

      {/* Filters */}
      <div className="glass-card p-6 rounded-2xl flex items-center gap-4">
        <label className="text-ocean-100 font-medium whitespace-nowrap">Filter by Species:</label>
        <select
          value={selectedSpecies}
          onChange={(e) => setSelectedSpecies(e.target.value)}
          className="form-select-dark w-full md:w-64"
        >
          <option value="">All Species</option>
          {species.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Map & Chart Grid */}
      {(data.length > 0 || Object.keys(speciesCount).length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Map */}
          {data.length > 0 && (
            <div className="glass-card p-4 rounded-2xl h-[500px] relative z-0">
              <h2 className="text-ocean-100 font-semibold mb-4 px-2">Species Distribution</h2>
              <div className="rounded-xl overflow-hidden h-[calc(100%-3rem)] w-full border border-white/10">
                <MapContainer
                  center={[parseFloat(data[0]?.latitude) || 10, parseFloat(data[0]?.longitude) || 76]}
                  zoom={6}
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; OpenStreetMap contributors' />
                  {data.map((record, idx) => (
                    <CircleMarker
                      key={idx}
                      center={[parseFloat(record.latitude), parseFloat(record.longitude)]}
                      radius={5}
                      color="#10b981"
                      fillColor="#34d399"
                      fillOpacity={0.6}
                      weight={1}
                    >
                      <Popup>
                        <div className="text-gray-900">
                          <p className="font-bold border-b pb-1 mb-1">{record.species_name}</p>
                          <p>Abundance: {record.abundance || '-'}</p>
                          <p>Biomass: {record.biomass_kg || '-'} kg</p>
                          <p>Date: {new Date(record.sample_date).toLocaleDateString()}</p>
                        </div>
                      </Popup>
                    </CircleMarker>
                  ))}
                </MapContainer>
              </div>
            </div>
          )}

          {/* Chart */}
          {Object.keys(speciesCount).length > 0 && (
            <div className="glass-card p-6 rounded-2xl">
              <h2 className="text-ocean-100 font-semibold mb-4">Abundance Overview</h2>
              <div className="h-[420px] flex items-center justify-center">
                <Bar data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Data Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        <div className="px-6 py-4 border-b border-white/5">
          <h2 className="text-ocean-100 font-semibold">Records ({data.length})</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-deep-900/50">
              <tr>
                {['Date', 'Species', 'Location', 'Abundance', 'Biomass (kg)'].map((h) => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-ocean-300 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-transparent">
              {data.slice(0, 50).map((record, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-100 group-hover:text-cyan-300 transition-colors">
                    {new Date(record.sample_date).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-teal-300">{record.species_name}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-300">
                    {parseFloat(record.latitude).toFixed(4)}, {parseFloat(record.longitude).toFixed(4)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{record.abundance || '-'}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{record.biomass_kg || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .form-select-dark {
            background-color: rgba(15, 23, 42, 0.6);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 0.75rem;
            padding: 0.75rem 2.5rem 0.75rem 1rem;
            color: #f0f9ff;
            outline: none;
            transition: all 0.2s;
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%23bae6fd' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
            background-position: right 0.5rem center;
            background-repeat: no-repeat;
            background-size: 1.5em 1.5em;
            appearance: none;
        }
        .form-select-dark:focus {
            border-color: #2dd4bf;
            box-shadow: 0 0 0 2px rgba(45, 212, 191, 0.1);
        }
        option {
            background-color: #0f172a;
            color: #f0f9ff;
        }
      `}</style>
    </div>
  );
};

export default FisheriesModule;

