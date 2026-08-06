import React, { useState } from 'react';
import { Lock, Key, X, ShieldCheck, AlertCircle } from 'lucide-react';

interface SuperadminLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: () => void;
}

export const SuperadminLoginModal: React.FC<SuperadminLoginModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'operaciones321') {
      setError('');
      setPassword('');
      onLoginSuccess();
    } else {
      setError('Clave de superadmin incorrecta. Verifique e intente nuevamente.');
    }
  };

  const handleClose = () => {
    setPassword('');
    setError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl shadow-2xl border border-purple-100 max-w-md w-full overflow-hidden transition-all transform scale-100">
        
        {/* Header */}
        <div className="bg-[#4B2E83] text-white p-6 relative">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 text-purple-200 hover:text-white p-1 rounded-lg hover:bg-purple-800/60 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-amber-400 text-purple-950 rounded-xl font-bold shadow-md">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                Perfil Restringido
              </span>
              <h3 className="text-xl font-extrabold text-white">
                Acceso Superadmin
              </h3>
            </div>
          </div>
        </div>

        {/* Content & Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-slate-600 text-sm">
            Las funciones de <strong className="text-purple-900">Crear formularios</strong> e <strong className="text-purple-900">Historial de reportes</strong> están reservadas únicamente para la Dirección de Desarrollo Institucional.
          </p>

          <div>
            <label htmlFor="superadmin-password" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Clave de Acceso
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <Key className="w-5 h-5" />
              </div>
              <input
                id="superadmin-password"
                type="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Ingrese la clave de superadmin"
                autoFocus
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent font-mono text-base"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-start space-x-2 bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-xs">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-sm transition-colors"
            >
              Cancelar
            </button>
            <button
              id="btn-login-superadmin"
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#4B2E83] hover:bg-[#3B0764] text-white font-bold text-sm shadow-md transition-all flex items-center space-x-2"
            >
              <Lock className="w-4 h-4 text-amber-300" />
              <span>Ingresar</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
