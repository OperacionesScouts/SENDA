import React, { useState, useRef, useEffect } from 'react';
import { CertificateTemplateConfig, CertificateFieldPosition } from '../types';
import { defaultCertificateTemplate } from '../data/defaultCertificateTemplate';
import { ScoutLogo } from './ScoutLogo';
import { 
  Upload, 
  Trash2, 
  Save, 
  RotateCcw, 
  Move, 
  Type, 
  Palette, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Eye, 
  EyeOff, 
  ArrowLeft,
  CheckCircle2,
  Sliders,
  Sparkles,
  FileImage
} from 'lucide-react';

interface CertificateDesignerProps {
  initialConfig: CertificateTemplateConfig;
  onSaveConfig: (config: CertificateTemplateConfig) => void;
  onCancel: () => void;
}

type ActiveFieldKey = 'groupName' | 'score' | 'date';

export const CertificateDesigner: React.FC<CertificateDesignerProps> = ({
  initialConfig,
  onSaveConfig,
  onCancel
}) => {
  const [config, setConfig] = useState<CertificateTemplateConfig>(initialConfig);
  const [activeField, setActiveField] = useState<ActiveFieldKey>('groupName');
  const [isDragging, setIsDragging] = useState(false);
  const [dragField, setDragField] = useState<ActiveFieldKey | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const canvasRef = useRef<HTMLDivElement>(null);

  // File upload handler for custom certificate background image
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen no debe superar los 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setConfig((prev) => ({
          ...prev,
          backgroundImageUrl: result
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setConfig((prev) => ({
      ...prev,
      backgroundImageUrl: ''
    }));
  };

  const handleFieldChange = <K extends keyof CertificateFieldPosition>(
    fieldKey: ActiveFieldKey,
    property: K,
    value: CertificateFieldPosition[K]
  ) => {
    setConfig((prev) => ({
      ...prev,
      fields: {
        ...prev.fields,
        [fieldKey]: {
          ...prev.fields[fieldKey],
          [property]: value
        }
      }
    }));
  };

  // Drag and drop logic inside canvas
  const handleMouseDown = (fieldKey: ActiveFieldKey, e: React.MouseEvent) => {
    e.preventDefault();
    setActiveField(fieldKey);
    setIsDragging(true);
    setDragField(fieldKey);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !dragField || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;

    const xPercent = Math.max(0, Math.min(100, (xPx / rect.width) * 100));
    const yPercent = Math.max(0, Math.min(100, (yPx / rect.height) * 100));

    handleFieldChange(dragField, 'x', Math.round(xPercent));
    handleFieldChange(dragField, 'y', Math.round(yPercent));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setDragField(null);
  };

  const handleSave = () => {
    onSaveConfig(config);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    if (confirm('¿Está seguro de que desea restablecer la plantilla de reconocimiento a los valores predeterminados?')) {
      setConfig(defaultCertificateTemplate);
    }
  };

  const sampleValues = {
    groupName: 'Grupo Scout San Jorge #12',
    score: 'Puntaje: 95 de 100 puntos (95.0%)',
    date: 'Fecha: 06 de Agosto de 2026'
  };

  const fieldLabels: Record<ActiveFieldKey, string> = {
    groupName: 'Nombre de Grupo',
    score: 'Puntaje',
    date: 'Fecha'
  };

  const colorPresets = [
    '#4B2E83', // Scout Purple
    '#3B0764', // Dark Purple
    '#D97706', // Amber Gold
    '#1E1B4B', // Indigo Navy
    '#0F172A', // Slate Dark
    '#15803D', // Forest Green
    '#B91C1C', // Deep Red
    '#FFFFFF'  // Pure White
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      
      {/* Header Bar */}
      <div className="bg-[#4B2E83] text-white p-6 rounded-2xl shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            onClick={onCancel}
            className="p-2 bg-purple-900/80 hover:bg-purple-900 text-purple-200 rounded-xl transition-colors"
            title="Volver"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <div className="flex items-center space-x-2">
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Panel Superadmin • Dirección de Desarrollo Institucional
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white">
              Diseñador del Formato de Reconocimiento
            </h1>
          </div>
        </div>

        <div className="flex items-center space-x-3 self-end sm:self-auto">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 bg-purple-900/60 hover:bg-purple-900 text-purple-200 text-xs font-semibold rounded-xl border border-purple-400/30 flex items-center space-x-1.5 transition-all"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restablecer</span>
          </button>

          <button
            id="btn-save-certificate-template"
            type="button"
            onClick={handleSave}
            className="px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-purple-950 font-extrabold text-sm rounded-xl shadow-lg transition-all flex items-center space-x-2"
          >
            {savedSuccess ? (
              <>
                <CheckCircle2 className="w-5 h-5 text-emerald-800" />
                <span>¡Guardado!</span>
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                <span>Guardar Plantilla</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls, Right Interactive Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Controls & Config Tabs (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Section 1: Custom Image Upload */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <FileImage className="w-5 h-5 text-[#4B2E83]" />
                <h2 className="font-bold text-slate-900 text-sm">
                  1. Diseño de Fondo (Plantilla de Imagen)
                </h2>
              </div>
              {config.backgroundImageUrl && (
                <button
                  onClick={handleRemoveImage}
                  className="text-xs text-red-600 hover:text-red-800 font-semibold flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Quitar Imagen</span>
                </button>
              )}
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Suba una imagen de fondo o diseño oficial (JPG/PNG). Si no se sube ninguna imagen, se utilizará el diseño de diploma prediseñado con marco institucional.
            </p>

            <div className="relative">
              <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-purple-200 hover:border-[#4B2E83] rounded-xl cursor-pointer bg-purple-50/50 hover:bg-purple-50 transition-colors text-center group">
                <Upload className="w-6 h-6 text-[#4B2E83] mb-1 group-hover:scale-110 transition-transform" />
                <span className="text-xs font-bold text-purple-900">
                  {config.backgroundImageUrl ? 'Cambiar imagen de fondo' : 'Subir imagen de diploma / marco'}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5">
                  Recomendado: Formato Horizontal A4 (ej. 1200 x 840 px)
                </span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Section 2: Position & Styling for Text Fields */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200 space-y-5">
            <div className="flex items-center space-x-2">
              <Sliders className="w-5 h-5 text-[#4B2E83]" />
              <h2 className="font-bold text-slate-900 text-sm">
                2. Ubicación y Estilos de Campos
              </h2>
            </div>

            {/* Field Selection Tabs */}
            <div className="flex rounded-xl bg-slate-100 p-1 space-x-1">
              {(['groupName', 'score', 'date'] as ActiveFieldKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setActiveField(key)}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                    activeField === key
                      ? 'bg-[#4B2E83] text-amber-300 shadow'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
                  }`}
                >
                  {fieldLabels[key]}
                </button>
              ))}
            </div>

            {/* Current Active Field Controls */}
            {(() => {
              const field = config.fields[activeField];
              return (
                <div className="space-y-4 pt-2">
                  
                  {/* Visibility & Label */}
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-purple-900 uppercase tracking-wider">
                      Campo Seleccionado: {fieldLabels[activeField]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleFieldChange(activeField, 'visible', !field.visible)}
                      className={`px-3 py-1 rounded-full text-xs font-bold flex items-center space-x-1.5 transition-colors ${
                        field.visible
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {field.visible ? (
                        <>
                          <Eye className="w-3.5 h-3.5" />
                          <span>Visible</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>Oculto</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Prefix Text */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Texto Prefijo (Opcional):
                    </label>
                    <input
                      type="text"
                      value={field.prefix || ''}
                      onChange={(e) => handleFieldChange(activeField, 'prefix', e.target.value)}
                      placeholder="Ej. Fecha de emisión: "
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#4B2E83]"
                    />
                  </div>

                  {/* Coordinates X & Y Sliders */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-700">Posición X (%)</label>
                        <span className="text-xs font-mono font-bold text-[#4B2E83]">{field.x}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={field.x}
                        onChange={(e) => handleFieldChange(activeField, 'x', Number(e.target.value))}
                        className="w-full accent-[#4B2E83] cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-700">Posición Y (%)</label>
                        <span className="text-xs font-mono font-bold text-[#4B2E83]">{field.y}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={field.y}
                        onChange={(e) => handleFieldChange(activeField, 'y', Number(e.target.value))}
                        className="w-full accent-[#4B2E83] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Font Size & Weight */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-slate-700">Tamaño Fuente</label>
                        <span className="text-xs font-mono font-bold text-[#4B2E83]">{field.fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="60"
                        value={field.fontSize}
                        onChange={(e) => handleFieldChange(activeField, 'fontSize', Number(e.target.value))}
                        className="w-full accent-[#4B2E83] cursor-pointer"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Grosor de Letra</label>
                      <select
                        value={field.fontWeight}
                        onChange={(e) => handleFieldChange(activeField, 'fontWeight', e.target.value as any)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4B2E83]"
                      >
                        <option value="normal">Normal</option>
                        <option value="bold">Negrita (Bold)</option>
                        <option value="extrabold">Extra Negrita</option>
                      </select>
                    </div>
                  </div>

                  {/* Text Alignment */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Alineación del Texto</label>
                    <div className="flex rounded-xl bg-slate-100 p-1 space-x-1">
                      <button
                        type="button"
                        onClick={() => handleFieldChange(activeField, 'textAlign', 'left')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1 ${
                          field.textAlign === 'left' ? 'bg-white text-[#4B2E83] shadow' : 'text-slate-600'
                        }`}
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                        <span>Izq</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFieldChange(activeField, 'textAlign', 'center')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1 ${
                          field.textAlign === 'center' ? 'bg-white text-[#4B2E83] shadow' : 'text-slate-600'
                        }`}
                      >
                        <AlignCenter className="w-3.5 h-3.5" />
                        <span>Centro</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleFieldChange(activeField, 'textAlign', 'right')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-lg flex items-center justify-center space-x-1 ${
                          field.textAlign === 'right' ? 'bg-white text-[#4B2E83] shadow' : 'text-slate-600'
                        }`}
                      >
                        <AlignRight className="w-3.5 h-3.5" />
                        <span>Der</span>
                      </button>
                    </div>
                  </div>

                  {/* Color Selection */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Color del Texto</label>
                    <div className="flex items-center space-x-2">
                      <input
                        type="color"
                        value={field.color}
                        onChange={(e) => handleFieldChange(activeField, 'color', e.target.value)}
                        className="w-9 h-9 rounded-xl border border-slate-300 cursor-pointer p-0.5 bg-white"
                      />
                      <div className="flex flex-wrap gap-1.5 flex-1">
                        {colorPresets.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => handleFieldChange(activeField, 'color', hex)}
                            style={{ backgroundColor: hex }}
                            className={`w-6 h-6 rounded-full border border-slate-300 transition-transform ${
                              field.color.toLowerCase() === hex.toLowerCase() ? 'scale-125 ring-2 ring-[#4B2E83]' : 'hover:scale-110'
                            }`}
                            title={hex}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                </div>
              );
            })()}

          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 flex items-start space-x-2">
            <Move className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Tip Interactivo:</strong> Puede arrastrar directamente las etiquetas con el mouse sobre el lienzo de previsualización para ubicar los campos donde desee.
            </p>
          </div>

        </div>

        {/* Right Side: Interactive Live Canvas (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Vista Previa Interactiva del Lienzo
            </h3>
            <span className="text-xs text-purple-900 font-semibold bg-purple-100 px-3 py-1 rounded-full">
              Arrastre los campos para ajustar su ubicación
            </span>
          </div>

          {/* Interactive Canvas */}
          <div className="overflow-x-auto pb-4">
            <div
              ref={canvasRef}
              onMouseMove={handleMouseMove}
              onMouseUp={handleMouseUp}
              onMouseLeave={handleMouseUp}
              className="w-[750px] h-[525px] sm:w-[800px] sm:h-[560px] mx-auto relative rounded-xl shadow-2xl overflow-hidden border-4 border-[#4B2E83] bg-white select-none cursor-crosshair"
              style={
                config.backgroundImageUrl
                  ? {
                      backgroundImage: `url(${config.backgroundImageUrl})`,
                      backgroundSize: '100% 100%',
                      backgroundPosition: 'center',
                      backgroundRepeat: 'no-repeat'
                    }
                  : {
                      backgroundImage: 'radial-gradient(circle at center, #FAF5FF 0%, #FFFFFF 100%)'
                    }
              }
            >
              {/* Default Diploma Elements (only shown if NO custom image background is set) */}
              {!config.backgroundImageUrl && (
                <>
                  {/* Decorative Frame */}
                  <div className="absolute top-2 left-2 w-12 h-12 border-t-4 border-l-4 border-amber-500 pointer-events-none" />
                  <div className="absolute top-2 right-2 w-12 h-12 border-t-4 border-r-4 border-amber-500 pointer-events-none" />
                  <div className="absolute bottom-2 left-2 w-12 h-12 border-b-4 border-l-4 border-amber-500 pointer-events-none" />
                  <div className="absolute bottom-2 right-2 w-12 h-12 border-b-4 border-r-4 border-amber-500 pointer-events-none" />

                  {/* Watermark Logo */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                    <ScoutLogo size={280} />
                  </div>

                  {/* Diploma Header */}
                  <div className="relative z-0 pt-4 text-center pointer-events-none">
                    <div className="flex justify-center mb-1">
                      <ScoutLogo size={48} />
                    </div>
                    <h4 className="text-[10px] font-black tracking-widest text-purple-900 uppercase">
                      Asociación de Scouts de Venezuela
                    </h4>
                    <p className="text-[9px] font-semibold text-amber-600 uppercase tracking-widest">
                      Dirección de Desarrollo Institucional
                    </p>
                    <h2 className="text-xl font-serif font-extrabold text-[#4B2E83] uppercase tracking-wider mt-2">
                      RECONOCIMIENTO INSTITUCIONAL
                    </h2>
                  </div>
                </>
              )}

              {/* Dynamic Positioned Fields */}
              {(['groupName', 'score', 'date'] as ActiveFieldKey[]).map((key) => {
                const field = config.fields[key];
                if (!field.visible) return null;

                const isSelected = activeField === key;
                const displayText = (field.prefix || '') + sampleValues[key];

                let transformX = '-50%';
                if (field.textAlign === 'left') transformX = '0%';
                if (field.textAlign === 'right') transformX = '-100%';

                return (
                  <div
                    key={key}
                    onMouseDown={(e) => handleMouseDown(key, e)}
                    style={{
                      left: `${field.x}%`,
                      top: `${field.y}%`,
                      transform: `translate(${transformX}, -50%)`,
                      fontSize: `${field.fontSize}px`,
                      color: field.color,
                      fontWeight: field.fontWeight === 'extrabold' ? 800 : field.fontWeight === 'bold' ? 700 : 400,
                      textAlign: field.textAlign
                    }}
                    className={`absolute cursor-move z-20 px-2 py-1 rounded transition-shadow hover:ring-2 hover:ring-amber-400 ${
                      isSelected ? 'ring-2 ring-[#4B2E83] bg-amber-200/40 shadow-lg' : ''
                    }`}
                  >
                    <span className="whitespace-nowrap font-serif">{displayText}</span>
                    
                    {/* Drag indicator tag when selected */}
                    {isSelected && (
                      <span className="absolute -top-5 left-1/2 -translate-x-1/2 bg-[#4B2E83] text-amber-300 text-[9px] font-bold px-1.5 py-0.5 rounded shadow pointer-events-none flex items-center space-x-1 whitespace-nowrap">
                        <Move className="w-2.5 h-2.5" />
                        <span>{fieldLabels[key]}</span>
                      </span>
                    )}
                  </div>
                );
              })}

            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
