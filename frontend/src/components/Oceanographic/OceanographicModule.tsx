import React, { useState, useEffect, useRef } from 'react';
import { oceanographicAPI } from '../../services/api';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

const OceanographicModule: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    min_lat: '',
    max_lat: '',
    min_lon: '',
    max_lon: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (clearFilters: boolean = false) => {
    setLoading(true);
    setUploadMessage(null);

    try {
      const activeFilters: typeof filters = clearFilters ? {
        start_date: '',
        end_date: '',
        min_lat: '',
        max_lat: '',
        min_lon: '',
        max_lon: '',
      } : filters;
      const params: any = { limit: 100 };
      if (activeFilters.start_date) params.start_date = activeFilters.start_date;
      if (activeFilters.end_date) params.end_date = activeFilters.end_date;
      if (activeFilters.min_lat) params.min_lat = parseFloat(activeFilters.min_lat);
      if (activeFilters.max_lat) params.max_lat = parseFloat(activeFilters.max_lat);
      if (activeFilters.min_lon) params.min_lon = parseFloat(activeFilters.min_lon);
      if (activeFilters.max_lon) params.max_lon = parseFloat(activeFilters.max_lon);

      const response = await oceanographicAPI.getAll(params);
      setData(response.data || []);

      if (response.data && response.data.length > 0) {
        setUploadMessage({
          type: 'success',
          text: `Loaded ${response.data.length} records`,
        });
        setTimeout(() => setUploadMessage(null), 3000);
      }
    } catch (error: any) {
      console.error('Error fetching oceanographic data:', error);
      setUploadMessage({
        type: 'error',
        text: `Failed to refresh: ${error.response?.data?.detail || error.message || 'Unknown error'}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => fetchData(false);

  const handleClearFilters = () => {
    setFilters({
      start_date: '',
      end_date: '',
      min_lat: '',
      max_lat: '',
      min_lon: '',
      max_lon: '',
    });
    setTimeout(() => fetchData(true), 100);
  };

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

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
      const response = await oceanographicAPI.uploadCSV(file);
      if (response.data.status === 'success') {
        setUploadMessage({
          type: 'success',
          text: `Successfully uploaded ${response.data.records_created} records!`,
        });
        setTimeout(() => fetchData(false), 500);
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

  const chartData = {
    labels: data.slice(0, 20).map((d) => new Date(d.sample_date).toLocaleDateString()),
    datasets: [
      {
        label: 'Temperature (°C)',
        data: data.slice(0, 20).map((d) => d.temperature_c),
        borderColor: '#22d3ee', // cyan-400
        backgroundColor: 'rgba(34, 211, 238, 0.1)',
        tension: 0.4,
      },
      {
        label: 'Salinity (PSU)',
        data: data.slice(0, 20).map((d) => d.salinity_psu),
        borderColor: '#2dd4bf', // teal-400
        backgroundColor: 'rgba(45, 212, 191, 0.1)',
        tension: 0.4,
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
          <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-ocean-100 to-cyan-300">
            Oceanographic Data
          </h1>
          <p className="mt-2 text-ocean-200">Physical, chemical, and biological oceanography data</p>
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
            className="px-5 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-white rounded-xl shadow-lg shadow-teal-900/20 transition-all disabled:opacity-50 font-medium"
          >
            {uploading ? 'Uploading...' : 'Upload CSV'}
          </button>
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="px-5 py-2.5 bg-white/10 hover:bg-white/20 text-ocean-100 border border-white/10 rounded-xl transition-all disabled:opacity-50 flex items-center gap-2"
          >
            <span className={loading ? "animate-spin" : ""}>⟳</span>
            <span>Refresh</span>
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
      <div className="glass-card p-6 rounded-2xl">
        <h2 className="text-xl font-semibold text-ocean-100 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Filters
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <input type="date" name="start_date" value={filters.start_date} onChange={handleFilterChange} className="form-input-dark" placeholder="Start Date" />
          <input type="date" name="end_date" value={filters.end_date} onChange={handleFilterChange} className="form-input-dark" placeholder="End Date" />
          <input type="number" name="min_lat" value={filters.min_lat} onChange={handleFilterChange} className="form-input-dark" placeholder="Min Latitude" />
          <input type="number" name="max_lat" value={filters.max_lat} onChange={handleFilterChange} className="form-input-dark" placeholder="Max Latitude" />
        </div>
        <div className="mt-6 flex gap-3">
          <button onClick={() => fetchData(false)} disabled={loading} className="btn-primary">Apply Filters</button>
          <button onClick={handleClearFilters} disabled={loading} className="btn-secondary">Clear Filters</button>
        </div>
      </div>

      {/* Loading State */}
      {loading && data.length === 0 && (
        <div className="glass-panel p-12 text-center rounded-2xl">
          <div className="animate-spin text-cyan-400 text-4xl mb-4 inline-block">⟳</div>
          <p className="text-ocean-300">Loading oceanographic data...</p>
        </div>
      )}

      {/* Map & Chart Grid */}
      {data.length > 0 && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card p-4 rounded-2xl h-[500px] relative z-0">
            <h2 className="text-ocean-100 font-semibold mb-4 px-2">Spatial Distribution</h2>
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
                    radius={6}
                    color="#0ea5e9"
                    fillColor="#22d3ee"
                    fillOpacity={0.6}
                    weight={2}
                  >
                    <Popup>
                      <div className="text-gray-900">
                        <p className="font-bold border-b pb-1 mb-1">Station Data</p>
                        <p>Temp: {record.temperature_c}°C</p>
                        <p>Salinity: {record.salinity_psu} PSU</p>
                        <p>Date: {new Date(record.sample_date).toLocaleDateString()}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                ))}
              </MapContainer>
            </div>
          </div>

          <div className="glass-card p-6 rounded-2xl">
            <h2 className="text-ocean-100 font-semibold mb-4">Time Series Analysis</h2>
            <div className="h-[420px] flex items-center justify-center">
              <Line data={chartData} options={{ ...chartOptions, maintainAspectRatio: false }} />
            </div>
          </div>
        </div>
      )}

      {/* Data Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-white/5">
        <div className="px-6 py-4 border-b border-white/5 flex justify-between items-center bg-white/5">
          <h2 className="text-ocean-100 font-semibold">Data Records ({data.length})</h2>
          {loading && <span className="text-sm text-cyan-400 animate-pulse">Refreshing...</span>}
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-white/5">
            <thead className="bg-deep-900/50">
              <tr>
                {['Date', 'Location', 'Temp (°C)', 'Salinity', 'Oxygen'].map((h) => (
                  <th key={h} className="px-6 py-4 text-left text-xs font-semibold text-ocean-300 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 bg-transparent">
              {data.length === 0 && !loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-ocean-400">
                    No oceanographic data available. Upload a CSV to get started.
                  </td>
                </tr>
              ) : (
                data.slice(0, 50).map((record, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-100 group-hover:text-cyan-300 transition-colors">
                      {new Date(record.sample_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-300">
                      {parseFloat(record.latitude).toFixed(4)}, {parseFloat(record.longitude).toFixed(4)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{record.temperature_c || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{record.salinity_psu || '-'}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-ocean-200">{record.dissolved_oxygen_mgl || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
            border-color: #22d3ee;
            box-shadow: 0 0 0 2px rgba(34, 211, 238, 0.1);
        }
        .btn-primary {
            padding: 0.5rem 1rem;
            background: linear-gradient(to right, #0891b2, #0284c7);
            color: white;
            border-radius: 0.5rem;
            font-weight: 500;
            transition: opacity 0.2s;
        }
        .btn-primary:hover { opacity: 0.9; }
        .btn-secondary {
            padding: 0.5rem 1rem;
            background: rgba(255, 255, 255, 0.1);
            color: #bae6fd;
            border-radius: 0.5rem;
            transition: background 0.2s;
        }
        .btn-secondary:hover { background: rgba(255, 255, 255, 0.15); }
      `}</style>
    </div>
  );
};

export default OceanographicModule;

