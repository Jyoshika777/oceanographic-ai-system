import React, { useState } from 'react';
import { analyticsAPI } from '../../services/api';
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

const AnalyticsModule: React.FC = () => {
  const [correlationData, setCorrelationData] = useState<any>(null);
  const [clusteringData, setClusteringData] = useState<any>(null);
  const [riskData, setRiskData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [riskParams, setRiskParams] = useState({ latitude: '10', longitude: '76', depth: '' });

  const fetchCorrelation = async () => {
    setLoading(true);
    setCorrelationData(null);
    try {
      const response = await analyticsAPI.getCorrelation({});
      setCorrelationData(response.data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message || 'Failed to analyze correlation';
      setCorrelationData({
        status: 'error',
        error: errorMsg,
        message: errorMsg,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchClustering = async () => {
    setLoading(true);
    setClusteringData(null);
    try {
      const response = await analyticsAPI.getClustering({ n_clusters: 5 });
      setClusteringData(response.data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message || 'Failed to perform clustering';
      setClusteringData({
        status: 'error',
        message: errorMsg,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRisk = async () => {
    if (!riskParams.latitude || !riskParams.longitude) {
      setRiskData({
        status: 'error',
        message: 'Please enter both latitude and longitude',
      });
      return;
    }

    setLoading(true);
    setRiskData(null);
    try {
      const params: any = {
        latitude: parseFloat(riskParams.latitude),
        longitude: parseFloat(riskParams.longitude),
      };
      if (riskParams.depth) params.depth = parseFloat(riskParams.depth);
      const response = await analyticsAPI.getBiodiversityRisk(params);
      setRiskData(response.data);
    } catch (error: any) {
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message || 'Failed to predict risk';
      setRiskData({
        status: 'error',
        message: errorMsg,
      });
    } finally {
      setLoading(false);
    }
  };

  const correlationChartData = correlationData?.correlation_matrix
    ? {
      labels: Object.keys(correlationData.correlation_matrix.temperature || {}),
      datasets: [
        {
          label: 'Temperature Correlation',
          data: Object.values(correlationData.correlation_matrix.temperature || {}).map(
            (v: any) => v?.pearson?.correlation || 0
          ),
          backgroundColor: 'rgba(34, 211, 238, 0.6)',
          borderColor: '#22d3ee',
          borderRadius: 4,
        },
      ],
    }
    : null;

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
      <div className="glass-panel p-6 rounded-2xl">
        <h1 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-orange-400">
          AI Analytics
        </h1>
        <p className="mt-2 text-ocean-200">Correlation analysis, clustering, and risk predictions</p>
      </div>

      {/* Correlation Analysis */}
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-ocean-100">Correlation Analysis</h2>
          <button
            onClick={fetchCorrelation}
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-400 hover:to-yellow-500 text-white rounded-xl shadow-lg shadow-orange-900/20 transition-all disabled:opacity-50 font-medium"
          >
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
        {correlationData && (
          <div>
            {correlationData.status === 'success' ? (
              <div>
                {correlationChartData && (
                  <div className="h-[300px] mb-4">
                    <Bar data={correlationChartData} options={{ ...chartOptions, maintainAspectRatio: false }} />
                  </div>
                )}
                <div className="text-sm text-ocean-300">
                  <p>Data Points Analyzed: {correlationData.data_points}</p>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 backdrop-blur-md">
                <p className="text-yellow-300 font-semibold mb-2">Analysis Not Available</p>
                <p className="text-yellow-200 text-sm mb-2">{correlationData.error || correlationData.message || 'Failed to analyze correlation'}</p>
                <div className="text-yellow-200 text-xs mt-3">
                  <p className="font-semibold">Requirements:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Upload Oceanographic data (CSV file)</li>
                    <li>Upload Fisheries data (CSV file)</li>
                    <li>Need at least 10 matching data points (same location & date)</li>
                    <li>Both datasets should have overlapping coordinates and dates</li>
                  </ul>
                  <p className="mt-2 text-xs italic">Tip: Upload sample data from Oceanographic and Fisheries modules first.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {!correlationData && (
          <div className="text-center py-8 text-ocean-400">
            <p className="text-sm">Click "Analyze" to calculate correlations between oceanographic parameters and fisheries metrics</p>
          </div>
        )}
      </div>

      {/* Clustering */}
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-ocean-100">Species Clustering</h2>
          <button
            onClick={fetchClustering}
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-400 hover:to-yellow-500 text-white rounded-xl shadow-lg shadow-orange-900/20 transition-all disabled:opacity-50 font-medium"
          >
            {loading ? 'Clustering...' : 'Cluster'}
          </button>
        </div>
        {clusteringData && (
          <div>
            {clusteringData.status === 'success' ? (
              <div>
                <p className="mb-2 font-semibold text-ocean-200">Number of Clusters: {clusteringData.n_clusters}</p>
                <p className="mb-4 text-sm text-ocean-300">
                  Species Analyzed: {clusteringData.n_species}
                </p>
                <div className="space-y-4">
                  {Object.entries(clusteringData.clusters || {}).map(([clusterId, cluster]: [string, any]) => (
                    <div key={clusterId} className="p-4 bg-white/5 rounded-xl border border-white/10">
                      <h3 className="font-semibold text-yellow-300 mb-2">Cluster {clusterId}</h3>
                      <p className="text-sm text-ocean-300 mb-2">
                        Species Count: {cluster.species_count}
                      </p>
                      {cluster.species && cluster.species.length > 0 && (
                        <div className="mb-3">
                          <p className="text-xs font-medium text-ocean-400 mb-1">Species:</p>
                          <p className="text-xs text-ocean-200">{cluster.species.join(', ')}</p>
                        </div>
                      )}
                      <div className="text-sm text-ocean-200 space-y-1">
                        <p>Avg Temperature: {cluster.center.temperature_c?.toFixed(2)}°C</p>
                        <p>Avg Salinity: {cluster.center.salinity_psu?.toFixed(2)} PSU</p>
                        <p>Avg Oxygen: {cluster.center.oxygen_mgl?.toFixed(2)} mg/L</p>
                        {cluster.center.chlorophyll_mgl && (
                          <p>Avg Chlorophyll: {cluster.center.chlorophyll_mgl?.toFixed(2)} mg/L</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 backdrop-blur-md">
                <p className="text-yellow-300 font-semibold mb-2">Clustering Not Available</p>
                <p className="text-yellow-200 text-sm mb-2">{clusteringData.message || 'Failed to perform clustering'}</p>
                <div className="text-yellow-200 text-xs mt-3">
                  <p className="font-semibold">Requirements:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Upload Fisheries data (CSV file)</li>
                    <li>Upload Oceanographic data (CSV file)</li>
                    <li>Need at least 5 different species</li>
                    <li>Each species needs at least 3 observations with matching oceanographic data</li>
                    <li>Species must have overlapping coordinates and dates with oceanographic data</li>
                  </ul>
                  <p className="mt-2 text-xs italic">Tip: Upload sample data from both modules and ensure they share similar locations and dates.</p>
                </div>
              </div>
            )}
          </div>
        )}

        {!clusteringData && (
          <div className="text-center py-8 text-ocean-400">
            <p className="text-sm">Click "Cluster" to group species by their preferred environmental conditions</p>
          </div>
        )}
      </div>

      {/* Biodiversity Risk */}
      <div className="glass-card p-6 rounded-2xl">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-ocean-100">Biodiversity Risk Prediction</h2>
        </div>
        <div className="grid grid-cols-3 gap-4 mb-4">
          <input
            type="number"
            placeholder="Latitude"
            value={riskParams.latitude}
            onChange={(e) => setRiskParams({ ...riskParams, latitude: e.target.value })}
            className="form-input-dark"
          />
          <input
            type="number"
            placeholder="Longitude"
            value={riskParams.longitude}
            onChange={(e) => setRiskParams({ ...riskParams, longitude: e.target.value })}
            className="form-input-dark"
          />
          <input
            type="number"
            placeholder="Depth (optional)"
            value={riskParams.depth}
            onChange={(e) => setRiskParams({ ...riskParams, depth: e.target.value })}
            className="form-input-dark"
          />
        </div>
        <button
          onClick={fetchRisk}
          disabled={loading}
          className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-yellow-600 hover:from-orange-400 hover:to-yellow-500 text-white rounded-xl shadow-lg shadow-orange-900/20 transition-all disabled:opacity-50 font-medium"
        >
          {loading ? 'Predicting...' : 'Predict Risk'}
        </button>
        {riskData && (
          <div className="mt-4">
            {riskData.status === 'success' ? (
              <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                <div className="flex items-center mb-4">
                  <span
                    className={`text-2xl font-bold ${riskData.risk_level === 'High'
                        ? 'text-red-400'
                        : riskData.risk_level === 'Medium'
                          ? 'text-orange-400'
                          : 'text-green-400'
                      }`}
                  >
                    {riskData.risk_level} Risk
                  </span>
                  <span className="ml-4 text-ocean-300">Score: {riskData.risk_score}</span>
                </div>

                {riskData.current_conditions && (
                  <div className="mb-4 p-3 bg-white/5 rounded-xl">
                    <h4 className="font-semibold text-ocean-200 mb-2 text-sm">Current Conditions:</h4>
                    <div className="grid grid-cols-2 gap-2 text-xs text-ocean-300">
                      <p>Avg Temperature: {riskData.current_conditions.average_temperature_c}°C</p>
                      <p>Avg Oxygen: {riskData.current_conditions.average_oxygen_mgl} mg/L</p>
                      {riskData.current_conditions.average_ph && (
                        <p>Avg pH: {riskData.current_conditions.average_ph}</p>
                      )}
                      <p>Data Points: {riskData.current_conditions.data_points_analyzed}</p>
                    </div>
                  </div>
                )}

                {riskData.risk_factors && riskData.risk_factors.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-semibold text-ocean-200 mb-2">Risk Factors:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {riskData.risk_factors.map((factor: string, idx: number) => (
                        <li key={idx} className="text-sm text-ocean-300">
                          {factor}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {riskData.recommendations && riskData.recommendations.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-ocean-200 mb-2">Recommendations:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {riskData.recommendations.map((rec: string, idx: number) => (
                        <li key={idx} className="text-sm text-ocean-300">
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 backdrop-blur-md">
                <p className="text-yellow-300 font-semibold mb-2">Risk Prediction Not Available</p>
                <p className="text-yellow-200 text-sm mb-2">{riskData.message || 'Failed to predict risk'}</p>
                <div className="text-yellow-200 text-xs mt-3">
                  <p className="font-semibold">Requirements:</p>
                  <ul className="list-disc list-inside mt-1 space-y-1">
                    <li>Upload Oceanographic data (CSV file)</li>
                    <li>Need at least 5 data points within ±1 degree of the specified location</li>
                    <li>Data should include temperature, oxygen, and pH measurements</li>
                  </ul>
                  <p className="mt-2 text-xs italic">Tip: Try coordinates where you have uploaded oceanographic data, or upload data first.</p>
                </div>
              </div>
            )}
          </div>
        )}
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
            border-color: #fbbf24;
            box-shadow: 0 0 0 2px rgba(251, 191, 36, 0.1);
        }
      `}</style>
    </div>
  );
};

export default AnalyticsModule;
