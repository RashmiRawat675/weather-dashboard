import React, { useState, useEffect, useCallback } from 'react';
import toast                                        from 'react-hot-toast';
import { useAuth }                                  from '../Context/AuthContext';
import { cityAPI }                                  from '../Services/api';
import Navbar                                       from '../Component/dashboard/Navbar';
import CityCard                                     from '../Component/dashboard/CityCard';
import AddCityModal                                 from '../Component/dashboard/AddCityModal';

/* ── Empty State ─────────────────────────────────────────── */
const EmptyState = ({ onAdd }) => (
  <div className="flex flex-col items-center justify-center py-24 text-center animate-fade-up">
    <div className="text-6xl mb-4 animate-float">🏙️</div>
    <h3 className="text-xl font-bold text-white mb-2">Koi city nahi</h3>
    <p className="text-slate-500 text-sm mb-6 max-w-xs">
      Apni pehli city add karein aur real-time weather track karna shuru karein!
    </p>
    <button
      onClick={onAdd}
      className="px-6 py-3 rounded-xl bg-sky-glow/15 border border-sky-glow/30 text-sky-glow font-semibold text-sm hover:bg-sky-glow/25 transition-all hover:scale-105 active:scale-95"
    >
      + Pehli City Add Karein
    </button>
  </div>
);

/* ── Skeleton loader ─────────────────────────────────────── */
const CardSkeleton = () => (
  <div className="glass-card p-5 space-y-4">
    <div className="flex justify-between">
      <div className="skeleton h-5 w-28 rounded-lg" />
      <div className="skeleton h-5 w-16 rounded-lg" />
    </div>
    <div className="skeleton h-14 w-1/2 rounded-xl" />
    <div className="flex gap-2">
      <div className="skeleton h-16 flex-1 rounded-xl" />
      <div className="skeleton h-16 flex-1 rounded-xl" />
      <div className="skeleton h-16 flex-1 rounded-xl" />
    </div>
  </div>
);

/* ── Dashboard ───────────────────────────────────────────── */
const Dashboard = () => {
  const { user }                          = useAuth();
  const [cities, setCities]               = useState([]);
  const [loading, setLoading]             = useState(true);
  const [showModal, setShowModal]         = useState(false);

  const fetchCities = useCallback(async () => {
    try {
      const res = await cityAPI.getCities();
      setCities(res.data.cities);
    } catch {
      toast.error('Cities load nahi hui.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchCities(); }, [fetchCities]);

  const handleAddCity = async (cityName) => {
    try {
      const res = await cityAPI.addCity({ cityName });
      setCities(p => [...p, res.data.city]);
      toast.success(res.data.message);
      setShowModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'City add nahi hui.');
    }
  };

  const handleToggleFavorite = async (id) => {
    try {
      const res = await cityAPI.toggleFavorite(id);
      setCities(p =>
        p.map(c => c._id === id ? res.data.city : c)
          .sort((a, b) => b.isFavorite - a.isFavorite)
      );
      toast.success(res.data.message);
    } catch {
      toast.error('Favorite update nahi hua.');
    }
  };

  const handleDeleteCity = async (id, name) => {
    try {
      await cityAPI.deleteCity(id);
      setCities(p => p.filter(c => c._id !== id));
      toast.success(`${name} remove ho gaya.`);
    } catch {
      toast.error('City remove nahi hui.');
    }
  };

  const favCities   = cities.filter(c => c.isFavorite);
  const otherCities = cities.filter(c => !c.isFavorite);

  const SectionTitle = ({ icon, title, count }) => (
    <div className="flex items-center gap-2 mb-4">
      <span>{icon}</span>
      <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest">{title}</h2>
      <span className="badge bg-white/6 text-slate-500 border border-white/8">{count}</span>
    </div>
  );

  return (
    <div className="min-h-screen">
      <Navbar onAddCity={() => setShowModal(true)} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Welcome header */}
        <div className="mb-8 animate-fade-up">
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            Namaste, <span className="text-sky-glow">{user?.name?.split(' ')[0]}</span>! 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {cities.length === 0
              ? 'Aaj kya weather hai? City add karke dekhein.'
              : `${cities.length} ${cities.length === 1 ? 'city' : 'cities'} tracked ho rahi hain`}
          </p>
        </div>

        {/* Loading skeletons */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => <CardSkeleton key={i} />)}
          </div>
        )}

        {/* Empty */}
        {!loading && cities.length === 0 && (
          <EmptyState onAdd={() => setShowModal(true)} />
        )}

        {/* Favorites */}
        {!loading && favCities.length > 0 && (
          <section className="mb-8 animate-fade-up">
            <SectionTitle icon="⭐" title="Favorites" count={favCities.length} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {favCities.map((city, i) => (
                <div key={city._id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <CityCard city={city} onToggleFavorite={handleToggleFavorite} onDelete={handleDeleteCity} />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Other cities */}
        {!loading && otherCities.length > 0 && (
          <section className="animate-fade-up">
            <SectionTitle
              icon="🗺️"
              title={favCities.length > 0 ? 'Baaki Cities' : 'Cities'}
              count={otherCities.length}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {otherCities.map((city, i) => (
                <div key={city._id} className="animate-fade-up" style={{ animationDelay: `${i * 60}ms` }}>
                  <CityCard city={city} onToggleFavorite={handleToggleFavorite} onDelete={handleDeleteCity} />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {showModal && <AddCityModal onAdd={handleAddCity} onClose={() => setShowModal(false)} />}
    </div>
  );
};

export default Dashboard;