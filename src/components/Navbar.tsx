import React from 'react';
import { AppView } from '../types';
import { ClipboardList, PlusCircle, BarChart3, Award, FileText, Send, Lock, ShieldCheck, LogOut, Palette } from 'lucide-react';

interface NavbarProps {
  currentView: AppView;
  onViewChange: (view: AppView) => void;
  hasActiveReport: boolean;
  groupName?: string;
  isSuperAdmin: boolean;
  onOpenSuperAdminModal: () => void;
  onLogoutSuperAdmin: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onViewChange,
  hasActiveReport,
  isSuperAdmin,
  onOpenSuperAdminModal,
  onLogoutSuperAdmin
}) => {
  return (
    <header className="bg-[#4B2E83] text-white shadow-md border-b border-[#3B0764] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Brand */}
          <div 
            onClick={() => onViewChange('fill')}
            className="flex items-center space-x-3 cursor-pointer group focus:outline-none shrink-0 mr-4 sm:mr-8 lg:mr-12"
            tabIndex={0}
            role="button"
            aria-label="Ir al inicio de evaluación"
          >
            <div>
              <h1 className="group-hover:text-purple-100 transition-colors leading-tight">
                <span className="block text-xl sm:text-2xl font-black tracking-tight text-white whitespace-nowrap">SENDA</span>
                <span className="block text-xs sm:text-sm font-extrabold tracking-wide text-amber-300 whitespace-nowrap">Nivel Grupo</span>
              </h1>
            </div>
          </div>

          {/* Navigation Links Desktop */}
          <nav className="hidden lg:flex items-center space-x-1 sm:space-x-2">
            <button
              id="nav-btn-fill"
              onClick={() => onViewChange('fill')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'fill'
                  ? 'bg-white text-[#4B2E83] shadow-sm font-semibold'
                  : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>Llenar Formulario</span>
            </button>

            {isSuperAdmin && (
              <button
                id="nav-btn-builder"
                onClick={() => onViewChange('builder')}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  currentView === 'builder'
                    ? 'bg-white text-[#4B2E83] shadow-sm font-semibold'
                    : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                }`}
              >
                <PlusCircle className="w-4 h-4" />
                <span>Crear Formulario</span>
              </button>
            )}

            <button
              id="nav-btn-results"
              disabled={!hasActiveReport}
              onClick={() => onViewChange('results')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'results'
                  ? 'bg-white text-[#4B2E83] shadow-sm font-semibold'
                  : hasActiveReport
                  ? 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                  : 'text-purple-300/50 cursor-not-allowed opacity-60'
              }`}
              title={!hasActiveReport ? 'Complete un formulario primero para ver resultados gráficos' : ''}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Resultados & Gráficos</span>
              {hasActiveReport && (
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
              )}
            </button>

            <button
              id="nav-btn-certificate"
              disabled={!hasActiveReport}
              onClick={() => onViewChange('certificate')}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                currentView === 'certificate'
                  ? 'bg-amber-400 text-purple-950 font-bold shadow-sm'
                  : hasActiveReport
                  ? 'text-amber-200 hover:bg-purple-800/60 hover:text-amber-100 border border-amber-400/30'
                  : 'text-purple-300/50 cursor-not-allowed opacity-60'
              }`}
              title={!hasActiveReport ? 'Complete un formulario primero para emitir el Reconocimiento' : ''}
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Reconocimiento PDF</span>
            </button>

            {isSuperAdmin && (
              <>
                <button
                  id="nav-btn-reports"
                  onClick={() => onViewChange('reports')}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    currentView === 'reports'
                      ? 'bg-white text-[#4B2E83] shadow-sm font-semibold'
                      : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                  }`}
                >
                  <FileText className="w-4 h-4" />
                  <span>Historial</span>
                </button>

                <button
                  id="nav-btn-certificate-designer"
                  onClick={() => onViewChange('certificate_designer')}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    currentView === 'certificate_designer'
                      ? 'bg-white text-[#4B2E83] shadow-sm font-semibold'
                      : 'text-purple-100 hover:bg-purple-800/60 hover:text-white'
                  }`}
                  title="Configurar diseño y posición de campos en Reconocimiento"
                >
                  <Palette className="w-4 h-4 text-amber-300" />
                  <span>Diseño Reconocimiento</span>
                </button>
              </>
            )}
          </nav>

          {/* Superadmin Status & Action */}
          <div className="flex items-center space-x-3">
            {isSuperAdmin ? (
              <div className="flex items-center space-x-2 bg-amber-400 text-purple-950 px-3 py-1.5 rounded-full text-xs font-bold shadow">
                <ShieldCheck className="w-4 h-4" />
                <span>Superadmin</span>
                <button
                  onClick={onLogoutSuperAdmin}
                  className="ml-1 text-purple-900 hover:text-purple-950 p-0.5 rounded hover:bg-amber-500/40 transition-colors"
                  title="Cerrar sesión Superadmin"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="btn-[#superadmin-access]"
                onClick={onOpenSuperAdminModal}
                className="flex items-center space-x-1.5 bg-purple-900/80 hover:bg-purple-800 text-amber-300 border border-amber-400/30 px-3 py-1.5 rounded-full text-xs font-semibold transition-all hover:border-amber-400"
                title="Acceso Superadmin (operaciones321)"
              >
                <Lock className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Superadmin</span>
              </button>
            )}

            {/* Operations Email Label */}
            <div className="hidden xl:flex items-center space-x-2 bg-purple-950/40 border border-purple-400/30 px-3 py-1.5 rounded-full text-xs text-purple-200">
              <Send className="w-3.5 h-3.5 text-amber-400" />
              <span>operaciones@scouts.org.ve</span>
            </div>
          </div>

        </div>

        {/* Mobile View Navigation Buttons */}
        <div className="lg:hidden flex items-center justify-around py-2 border-t border-purple-800/50 overflow-x-auto text-xs">
          <button
            onClick={() => onViewChange('fill')}
            className={`flex flex-col items-center px-2 py-1 rounded ${
              currentView === 'fill' ? 'text-amber-300 font-bold' : 'text-purple-100'
            }`}
          >
            <ClipboardList className="w-4 h-4 mb-0.5" />
            <span>Evaluar</span>
          </button>
          {isSuperAdmin && (
            <button
              onClick={() => onViewChange('builder')}
              className={`flex flex-col items-center px-2 py-1 rounded ${
                currentView === 'builder' ? 'text-amber-300 font-bold' : 'text-purple-100'
              }`}
            >
              <PlusCircle className="w-4 h-4 mb-0.5" />
              <span>Crear</span>
            </button>
          )}
          <button
            disabled={!hasActiveReport}
            onClick={() => onViewChange('results')}
            className={`flex flex-col items-center px-2 py-1 rounded ${
              currentView === 'results' ? 'text-amber-300 font-bold' : hasActiveReport ? 'text-purple-100' : 'text-purple-400/40'
            }`}
          >
            <BarChart3 className="w-4 h-4 mb-0.5" />
            <span>Gráficos</span>
          </button>
          <button
            disabled={!hasActiveReport}
            onClick={() => onViewChange('certificate')}
            className={`flex flex-col items-center px-2 py-1 rounded ${
              currentView === 'certificate' ? 'text-amber-300 font-bold' : hasActiveReport ? 'text-amber-200' : 'text-purple-400/40'
            }`}
          >
            <Award className="w-4 h-4 mb-0.5 text-amber-300" />
            <span>Diploma</span>
          </button>
          {isSuperAdmin && (
            <>
              <button
                onClick={() => onViewChange('reports')}
                className={`flex flex-col items-center px-2 py-1 rounded ${
                  currentView === 'reports' ? 'text-amber-300 font-bold' : 'text-purple-100'
                }`}
              >
                <FileText className="w-4 h-4 mb-0.5" />
                <span>Historial</span>
              </button>
              <button
                onClick={() => onViewChange('certificate_designer')}
                className={`flex flex-col items-center px-2 py-1 rounded ${
                  currentView === 'certificate_designer' ? 'text-amber-300 font-bold' : 'text-purple-100'
                }`}
              >
                <Palette className="w-4 h-4 mb-0.5 text-amber-300" />
                <span>Diseño</span>
              </button>
            </>
          )}
        </div>

      </div>
    </header>
  );
};
