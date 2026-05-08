import React, { useState, useRef, useEffect } from 'react';
import { Spinner }                              from '../ui';

const POPULAR = ['Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Pune', 'Chennai', 'Kolkata', 'Jaipur', 'Ahmedabad', 'Surat'];

const AddCityModal = ({ onAdd, onClose }) => {
  const [cityName, setCityName] = useState('');
  const [loading, setLoading]   = useState(false);
  const inputRef                = useRef();

  useEffect(() => { inputRef.current?.focus(); }, []);

  const handleAdd = async () => {
    if (!cityName.trim() || loading) return;
    setLoading(true);
    await onAdd(cityName.trim());
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md glass-card rounded-b-none sm:rounded-2xl p-6 animate-slide-down"
        onClick={e => e.stopPropagation()}
      >
        {/* Handle bar (mobile) */}
        <div className="w-10 h-1 bg-white/20 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="font-bold text-white">City Add Karein</h3>
            <p className="text-xs text-slate-500 mt-0.5">Weather track karne ke liye</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-500 hover:text-white hover:bg-white/8 transition-all"
          >
            ✕
          </button>
        </div>

        {/* Search input */}
        <div className="relative mb-4">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">🔍</span>
          <input
            ref={inputRef}
            type="text"
            placeholder="City naam search karein..."
            value={cityName}
            onChange={e => setCityName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="input-base pl-10"
          />
        </div>

        {/* Popular cities */}
        <div className="mb-5">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-2.5">
            Popular cities
          </p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map(city => (
              <button
                key={city}
                onClick={() => setCityName(city)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all duration-150 font-medium
                  ${cityName === city
                    ? 'bg-sky-glow/20 border-sky-glow/50 text-sky-glow'
                    : 'bg-white/4 border-white/8 text-slate-400 hover:bg-white/8 hover:text-slate-200 hover:border-white/15'}`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button onClick={onClose} className="btn-ghost flex-1 mt-0">
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={!cityName.trim() || loading}
            className="btn-primary flex-1 mt-0 flex items-center justify-center gap-2"
          >
            {loading ? <><Spinner /> Adding...</> : 'Add Karein →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddCityModal;