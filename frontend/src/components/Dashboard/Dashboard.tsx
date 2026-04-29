import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { oceanographicAPI, fisheriesAPI } from '../../services/api';
import { Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend
);

// Chart Global Defaults for Dark Theme
ChartJS.defaults.color = '#94a3b8';
ChartJS.defaults.borderColor = 'rgba(148, 163, 184, 0.1)';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    oceanographicRecords: 0,
    fisheriesRecords: 0,
    speciesCount: 0,
  });
  const [temperatureData, setTemperatureData] = useState<any>(null);
  const [speciesData, setSpeciesData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch statistics
        const [oceanRes, fishRes, speciesRes] = await Promise.all([
          oceanographicAPI.getAll({ limit: 1 }),
          fisheriesAPI.getAll({ limit: 1 }),
          fisheriesAPI.getSpecies(),
        ]);

        setStats({
          oceanographicRecords: oceanRes.data.length, // Ideally this should come from a count endpoint
          fisheriesRecords: fishRes.data.length,
          speciesCount: speciesRes.data.length,
        });

        // Fetch recent oceanographic data for chart
        const recentOcean = await oceanographicAPI.getAll({ limit: 20 });
        const temps = recentOcean.data
          .filter((d: any) => d.temperature_c)
          .slice(0, 10)
          .reverse();

        setTemperatureData({
          labels: temps.map((d: any) => new Date(d.sample_date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })),
          datasets: [
            {
              label: 'Surface Temp (°C)',
              data: temps.map((d: any) => parseFloat(d.temperature_c)),
              borderColor: '#22d3ee', // Cyan-400
              backgroundColor: 'rgba(34, 211, 238, 0.1)',
              borderWidth: 3,
              tension: 0.4,
              pointBackgroundColor: '#0ea5e9',
              pointBorderColor: '#fff',
              pointHoverBackgroundColor: '#fff',
              pointHoverBorderColor: '#0ea5e9',
              fill: true,
            },
          ],
        });

        // Fetch species distribution
        const allFish = await fisheriesAPI.getAll({ limit: 100 });
        const speciesCount: { [key: string]: number } = {};
        allFish.data.forEach((f: any) => {
          speciesCount[f.species_name] = (speciesCount[f.species_name] || 0) + 1;
        });

        const topSpecies = Object.entries(speciesCount)
          .sort(([, a], [, b]) => (b as number) - (a as number))
          .slice(0, 5);

        setSpeciesData({
          labels: topSpecies.map(([name]) => name),
          datasets: [
            {
              label: 'Observations',
              data: topSpecies.map(([, count]) => count),
              backgroundColor: [
                'rgba(34, 211, 238, 0.8)',
                'rgba(14, 165, 233, 0.8)',
                'rgba(56, 189, 248, 0.8)',
                'rgba(125, 211, 252, 0.8)',
                'rgba(186, 230, 253, 0.8)',
              ],
              borderRadius: 8,
              borderWidth: 0,
            },
          ],
        });
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const chartOptions: ChartOptions<any> = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: '#e0f2fe', // ocean-100
          font: { family: "'Inter', sans-serif" }
        }
      },
      title: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#7dd3fc' } // ocean-300
      },
      y: {
        border: { display: false },
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#7dd3fc' }
      }
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4 animate-pulse">
        <div className="w-16 h-16 border-4 border-cyan-500/30 border-t-cyan-400 rounded-full animate-spin"></div>
        <p className="text-ocean-300 text-lg">Loading insights...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Intro Section */}
      <div className="relative overflow-hidden rounded-3xl p-8 glass-panel bg-gradient-to-r from-ocean-600/20 to-cyan-600/10">
        <div className="relative z-10">
          <h2 className="text-3xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-white to-ocean-200">
            Welcome back, Researcher
          </h2>
          <p className="mt-2 text-ocean-200 text-lg max-w-2xl">
            Here's your daily overview of the marine ecosystem data. The platform is currently tracking specific indicators across multiple zones.
          </p>
        </div>
        <div className="absolute right-0 top-0 w-64 h-64 bg-cyan-400/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatsCard
          title="Oceanographic Data"
          count={stats.oceanographicRecords}
          icon="🌊"
          link="/oceanographic"
          color="from-blue-500 to-cyan-400"
        />
        <StatsCard
          title="Fisheries Records"
          count={stats.fisheriesRecords}
          icon="🐟"
          link="/fisheries"
          color="from-teal-400 to-emerald-400"
        />
        <StatsCard
          title="Species Identified"
          count={stats.speciesCount}
          icon="🔬"
          link="/taxonomy"
          color="from-purple-500 to-pink-400"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-ocean-100 flex items-center gap-2">
              <span className="w-2 h-6 bg-cyan-400 rounded-full"></span>
              Temperature Trends
            </h3>
            <span className="text-xs text-ocean-400 bg-white/5 px-2 py-1 rounded">Last 10 Days</span>
          </div>
          <div className="h-[300px] w-full relative z-10">
            {temperatureData ? (
              <Line data={temperatureData} options={{ ...chartOptions, maintainAspectRatio: false }} />
            ) : (
              <NoData />
            )}
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl relative overflow-hidden group">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-ocean-100 flex items-center gap-2">
              <span className="w-2 h-6 bg-teal-400 rounded-full"></span>
              Top Species Distribution
            </h3>
            <span className="text-xs text-ocean-400 bg-white/5 px-2 py-1 rounded">Overall</span>
          </div>
          <div className="h-[300px] w-full relative z-10">
            {speciesData ? (
              <Bar data={speciesData} options={{ ...chartOptions, maintainAspectRatio: false }} />
            ) : (
              <NoData />
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-panel p-8 rounded-2xl">
        <h2 className="text-xl font-semibold text-ocean-100 mb-6 flex items-center gap-2">
          <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <QuickActionLink to="/analytics" icon="📈" label="View Analytics" />
          <QuickActionLink to="/oceanographic" icon="📤" label="Upload Data" />
          <QuickActionLink to="/fisheries" icon="🔍" label="Search Records" />
          <QuickActionLink to="/taxonomy" icon="📚" label="Browse Taxonomy" />
        </div>
      </div>
    </div>
  );
};

// Sub-components for cleaner code
const StatsCard: React.FC<{ title: string, count: number, icon: string, link: string, color: string }> = ({ title, count, icon, link, color }) => (
  <div className="glass-card p-6 rounded-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
    <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />

    <div className="relative z-10">
      <div className="flex items-start justify-between">
        <div className="p-3 bg-white/5 rounded-xl backdrop-blur-md border border-white/10 group-hover:border-cyan-400/30 transition-colors">
          <span className="text-2xl filter drop-shadow-lg">{icon}</span>
        </div>
        <Link to={link} className="text-ocean-400 hover:text-cyan-400 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </Link>
      </div>

      <div className="mt-5">
        <p className="text-ocean-300 text-sm font-medium tracking-wide uppercase">{title}</p>
        <p className="text-3xl font-display font-bold text-white mt-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-ocean-200 transition-all">
          {count}+
        </p>
      </div>
    </div>
  </div>
);

const QuickActionLink: React.FC<{ to: string, icon: string, label: string }> = ({ to, icon, label }) => (
  <Link
    to={to}
    className="p-4 rounded-xl bg-deep-800/40 border border-white/5 hover:bg-white/10 hover:border-cyan-500/30 transition-all duration-300 group text-center flex flex-col items-center justify-center gap-3"
  >
    <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
      {icon}
    </div>
    <span className="text-ocean-200 font-medium group-hover:text-white transition-colors">
      {label}
    </span>
  </Link>
);

const NoData = () => (
  <div className="h-full flex items-center justify-center flex-col text-ocean-500/50">
    <svg className="w-12 h-12 mb-2 opacity-50" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
    <p>No data available</p>
  </div>
);

export default Dashboard;

