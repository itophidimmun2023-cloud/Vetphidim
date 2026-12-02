import { Activity, CalendarCheck, CalendarClock, CalendarDays, ClipboardList, Phone } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../../components/StatCard.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSocket } from '../../context/SocketContext.jsx';
import DashboardLayout from '../../layouts/DashboardLayout.jsx';
import api from '../../services/api.js';
import { formatDate, STATUS_TEXT_STYLES } from '../../utils/formatters.js';

export default function ProviderDashboard() {
  const { fetchProfile } = useAuth();
  const { lastBookingEvent } = useSocket();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingAvail, setUpdatingAvail] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get('/dashboard/provider');
      setData(res.data);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard, lastBookingEvent]);

  const handleAvailabilityChange = async (availability) => {
    if (!data?.provider?._id) return;
    try {
      setUpdatingAvail(true);
      await api.put(`/providers/${data.provider._id}`, { availability });
      await fetchProfile();
      await loadDashboard();
    } finally {
      setUpdatingAvail(false);
    }
  };

  const summary = data?.summary || {};
  const provider = data?.provider;

  return (
    <DashboardLayout
      title="Technician Dashboard"
      breadcrumb="AI Service Provider / Overview"
      action={
        <Link
          to="/provider/record-service"
          className="px-3.5 py-2 text-xs font-medium text-white bg-green-700 hover:bg-green-800 rounded-md whitespace-nowrap"
        >
          Log AI Service
        </Link>
      }
    >
      {/* Availability Control Bar */}
      {provider && (
        <div className="bg-white border border-slate-200 rounded-lg p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">{provider.fullName}</p>
            <p className="text-xs text-slate-500 mt-0.5">
              Ward {provider.wardNumber} · {provider.serviceAreaName} · Coordinates:{' '}
              <span className="font-mono-tabular">
                {Number(provider.latitude).toFixed(4)}, {Number(provider.longitude).toFixed(4)}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
            {['Available', 'Busy', 'Unavailable'].map((status) => (
              <button
                key={status}
                type="button"
                disabled={updatingAvail}
                onClick={() => handleAvailabilityChange(status)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  provider.availability === status
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Personal Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Today's Services"
          value={loading ? '—' : summary.todayServices}
          subtitle="Completed today"
          icon={Activity}
          tone="green"
        />
        <StatCard
          title="Monthly Services"
          value={loading ? '—' : summary.monthlyServices}
          subtitle="This month"
          icon={CalendarDays}
          tone="sky"
        />
        <StatCard
          title="Annual Services"
          value={loading ? '—' : summary.annualServices}
          subtitle="This year"
          icon={ClipboardList}
        />
        <StatCard
          title="Pending Bookings"
          value={loading ? '—' : summary.pendingBookings}
          subtitle={`${summary.acceptedBookings || 0} accepted / active`}
          icon={CalendarClock}
          tone="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Bookings */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Incoming & Active Bookings</h2>
            <Link to="/provider/bookings" className="text-xs font-medium text-green-700 hover:underline">
              Manage All
            </Link>
          </div>
          <div className="divide-y divide-slate-200">
            {!data?.recentBookings?.length ? (
              <p className="p-6 text-xs text-slate-500 text-center">No active bookings right now.</p>
            ) : (
              data.recentBookings.map((b) => (
                <div key={b._id} className="p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {b.farmerId?.fullName} · Ward {b.wardNumber}
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {b.animalId?.animalType} ({b.animalId?.tagNumber}) · {formatDate(b.preferredDate)} at {b.preferredTime}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{b.serviceLocation}</p>
                  </div>
                  <div className="text-right shrink-0 space-y-1.5">
                    <span className={`block text-xs ${STATUS_TEXT_STYLES[b.status]}`}>{b.status}</span>
                    {b.farmerId?.mobileNumber && (
                      <a
                        href={`tel:${b.farmerId.mobileNumber}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-green-700 hover:underline"
                      >
                        <Phone className="w-3 h-3" />
                        <span>Call</span>
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent Logged Services */}
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Recent AI Services Logged</h2>
            <Link to="/provider/history" className="text-xs font-medium text-green-700 hover:underline">
              View History
            </Link>
          </div>
          <div className="divide-y divide-slate-200">
            {!data?.recentServices?.length ? (
              <p className="p-6 text-xs text-slate-500 text-center">No AI service records logged yet.</p>
            ) : (
              data.recentServices.map((s) => (
                <div key={s._id} className="p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {s.farmerName} — {s.animalType} ({s.animalTagNumber})
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Semen: {s.semenBreed} · Ward {s.farmerWard}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono-tabular text-slate-700">{s.serviceId}</p>
                    <p className="text-[11px] text-slate-500 font-mono-tabular">{formatDate(s.serviceDate)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
