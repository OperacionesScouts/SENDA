import React from 'react';
import { GroupMetadata } from '../types';
import { Shield, Building, MapPin, UserCheck, Calendar, ArrowRight } from 'lucide-react';

interface GroupMetadataFormProps {
  metadata: GroupMetadata;
  onChange: (metadata: GroupMetadata) => void;
  onNext: () => void;
}

export const GroupMetadataForm: React.FC<GroupMetadataFormProps> = ({
  metadata,
  onChange,
  onNext
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({
      ...metadata,
      [name]: value
    });
  };

  const isFormValid = 
    metadata.groupName.trim() !== '' &&
    metadata.district.trim() !== '' &&
    metadata.region.trim() !== '' &&
    metadata.groupChief.trim() !== '' &&
    metadata.date.trim() !== '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isFormValid) {
      onNext();
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-purple-100 overflow-hidden max-w-3xl mx-auto my-6">
      {/* Header Banner */}
      <div className="bg-[#4B2E83] text-white p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <svg width="240" height="240" viewBox="0 0 100 100" fill="currentColor">
            <circle cx="50" cy="50" r="45" />
          </svg>
        </div>
        <div className="relative z-10">
          <div className="inline-flex items-center space-x-2 bg-purple-900/60 text-amber-300 text-xs font-semibold px-3 py-1 rounded-full mb-3 border border-purple-400/30">
            <Shield className="w-3.5 h-3.5" />
            <span>Paso 1 de 2: Datos Institucionales</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Registro de Datos de Grupo Scout
          </h2>
          <p className="mt-2 text-purple-100 text-sm sm:text-base max-w-xl">
            Ingrese los datos de identificación del Grupo Scout para Llenar Formulario.
          </p>
        </div>
      </div>

      {/* Form Fields */}
      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Nombre de Grupo */}
          <div className="md:col-span-2">
            <label htmlFor="groupName" className="block text-sm font-semibold text-slate-800 mb-2">
              Nombre de Grupo Scout <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <Shield className="w-5 h-5" />
              </div>
              <input
                type="text"
                id="groupName"
                name="groupName"
                value={metadata.groupName}
                onChange={handleChange}
                placeholder="Ej. Grupo Scout San Jorge"
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent transition-all font-medium text-base"
              />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              Nombre oficial registrado en la Asociación de Scouts de Venezuela.
            </p>
          </div>

          {/* Distrito */}
          <div>
            <label htmlFor="district" className="block text-sm font-semibold text-slate-800 mb-2">
              Distrito Scout <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <Building className="w-5 h-5" />
              </div>
              <input
                type="text"
                id="district"
                name="district"
                value={metadata.district}
                onChange={handleChange}
                placeholder="Ej. Henri Pittier"
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent transition-all font-medium text-base"
              />
            </div>
          </div>

          {/* Región */}
          <div>
            <label htmlFor="region" className="block text-sm font-semibold text-slate-800 mb-2">
              Región Scout <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <MapPin className="w-5 h-5" />
              </div>
              <input
                type="text"
                id="region"
                name="region"
                value={metadata.region}
                onChange={handleChange}
                placeholder="Ej. Metropolitana"
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent transition-all font-medium text-base"
              />
            </div>
          </div>

          {/* Jefe de Grupo */}
          <div>
            <label htmlFor="groupChief" className="block text-sm font-semibold text-slate-800 mb-2">
              Jefe de Grupo <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <UserCheck className="w-5 h-5" />
              </div>
              <input
                type="text"
                id="groupChief"
                name="groupChief"
                value={metadata.groupChief}
                onChange={handleChange}
                placeholder="Ej. Carlos Mendoza"
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent transition-all font-medium text-base"
              />
            </div>
          </div>

          {/* Fecha */}
          <div>
            <label htmlFor="date" className="block text-sm font-semibold text-slate-800 mb-2">
              Fecha de Evaluación <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-purple-600">
                <Calendar className="w-5 h-5" />
              </div>
              <input
                type="date"
                id="date"
                name="date"
                value={metadata.date}
                onChange={handleChange}
                required
                className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4B2E83] focus:border-transparent transition-all font-medium text-base"
              />
            </div>
          </div>

        </div>

        {/* Action button */}
        <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-500">
            * Campos requeridos para generar el reporte y reconocimiento oficial.
          </p>
          <button
            id="btn-start-evaluation"
            type="submit"
            disabled={!isFormValid}
            className={`flex items-center space-x-2 px-6 py-3.5 rounded-xl font-bold text-base transition-all shadow-md ${
              isFormValid
                ? 'bg-[#4B2E83] hover:bg-[#3B0764] text-white hover:shadow-lg transform active:scale-[0.99]'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            <span>Comenzar Formulario</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>

      </form>
    </div>
  );
};
