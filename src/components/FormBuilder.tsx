import React, { useState } from 'react';
import { ScoutForm, Question, QuestionType, FormSection, ScoreOption } from '../types';
import { defaultScoutForm } from '../data/defaultTemplates';
import { 
  PlusCircle, 
  Trash2, 
  Save, 
  Layers, 
  CheckSquare, 
  Type, 
  ArrowLeft,
  Sparkles,
  Pencil,
  X,
  Check,
  RotateCcw
} from 'lucide-react';

interface FormBuilderProps {
  initialForm: ScoutForm;
  onSaveForm: (form: ScoutForm) => void;
  onCancel: () => void;
}

export const FormBuilder: React.FC<FormBuilderProps> = ({
  initialForm,
  onSaveForm,
  onCancel
}) => {
  const [form, setForm] = useState<ScoutForm>(initialForm);

  // Modal or Form state to add new question
  const [newQuestionText, setNewQuestionText] = useState('');
  const [newQuestionType, setNewQuestionType] = useState<QuestionType>('choice_3');
  const [selectedSectionId, setSelectedSectionId] = useState<string>(
    initialForm.sections[0]?.id || 'sec-1'
  );

  // Custom option state for choice_3
  const [opt3_1_label, setOpt3_1_label] = useState('Excelente');
  const [opt3_1_pts, setOpt3_1_pts] = useState(10);
  const [opt3_2_label, setOpt3_2_label] = useState('Aceptable');
  const [opt3_2_pts, setOpt3_2_pts] = useState(5);
  const [opt3_3_label, setOpt3_3_label] = useState('Deficiente');
  const [opt3_3_pts, setOpt3_3_pts] = useState(0);

  // Custom option state for choice_2
  const [opt2_1_label, setOpt2_1_label] = useState('Cumple al 100%');
  const [opt2_1_pts, setOpt2_1_pts] = useState(10);
  const [opt2_2_label, setOpt2_2_label] = useState('No Cumple');
  const [opt2_2_pts, setOpt2_2_pts] = useState(0);

  // Single question points max
  const [textOrDatePoints, setTextOrDatePoints] = useState(5);

  // New Section State
  const [newSectionTitle, setNewSectionTitle] = useState('');

  // Editing Question State
  const [editingQuestion, setEditingQuestion] = useState<Question | null>(null);

  const handleAddSection = () => {
    if (!newSectionTitle.trim()) return;
    const newSec: FormSection = {
      id: `sec-${Date.now()}`,
      title: `${form.sections.length + 1}. ${newSectionTitle.trim()}`
    };
    setForm((prev) => ({
      ...prev,
      sections: [...prev.sections, newSec]
    }));
    setNewSectionTitle('');
    setSelectedSectionId(newSec.id);
  };

  const handleDeleteSection = (sectionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    const updatedSections = form.sections.filter((s) => s.id !== sectionId);
    const updatedQuestions = form.questions.filter((q) => q.sectionId !== sectionId);

    if (updatedSections.length === 0) {
      const defaultSec = {
        id: `sec-${Date.now()}`,
        title: 'Sección Principal'
      };
      setForm((prev) => ({
        ...prev,
        sections: [defaultSec],
        questions: updatedQuestions
      }));
      setSelectedSectionId(defaultSec.id);
      return;
    }

    setForm((prev) => ({
      ...prev,
      sections: updatedSections,
      questions: updatedQuestions
    }));

    if (selectedSectionId === sectionId) {
      setSelectedSectionId(updatedSections[0].id);
    }
  };

  const handleAddQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuestionText.trim()) return;

    let options: ScoreOption[] | undefined;
    let maxPoints = 10;

    if (newQuestionType === 'choice_3') {
      options = [
        { id: `opt-${Date.now()}-1`, label: opt3_1_label, points: Number(opt3_1_pts) },
        { id: `opt-${Date.now()}-2`, label: opt3_2_label, points: Number(opt3_2_pts) },
        { id: `opt-${Date.now()}-3`, label: opt3_3_label, points: Number(opt3_3_pts) }
      ];
      maxPoints = Math.max(opt3_1_pts, opt3_2_pts, opt3_3_pts);
    } else if (newQuestionType === 'choice_2') {
      options = [
        { id: `opt-${Date.now()}-1`, label: opt2_1_label, points: Number(opt2_1_pts) },
        { id: `opt-${Date.now()}-2`, label: opt2_2_label, points: Number(opt2_2_pts) }
      ];
      maxPoints = Math.max(opt2_1_pts, opt2_2_pts);
    } else {
      maxPoints = Number(textOrDatePoints);
    }

    const newQuestion: Question = {
      id: `q-${Date.now()}`,
      sectionId: selectedSectionId,
      text: newQuestionText.trim(),
      type: newQuestionType,
      options,
      maxPoints
    };

    setForm((prev) => ({
      ...prev,
      questions: [...prev.questions, newQuestion]
    }));

    // Reset input
    setNewQuestionText('');
  };

  const handleDeleteQuestion = (id: string) => {
    setForm((prev) => ({
      ...prev,
      questions: prev.questions.filter((q) => q.id !== id)
    }));
  };

  // Start Editing Question
  const handleStartEdit = (q: Question) => {
    setEditingQuestion(JSON.parse(JSON.stringify(q)));
  };

  // Save Edit Question
  const handleSaveEdit = () => {
    if (!editingQuestion || !editingQuestion.text.trim()) return;

    let updatedMaxPoints = editingQuestion.maxPoints;
    if (editingQuestion.type === 'choice_3' && editingQuestion.options) {
      updatedMaxPoints = Math.max(...editingQuestion.options.map((o) => Number(o.points) || 0));
    } else if (editingQuestion.type === 'choice_2' && editingQuestion.options) {
      updatedMaxPoints = Math.max(...editingQuestion.options.map((o) => Number(o.points) || 0));
    }

    const updated = {
      ...editingQuestion,
      maxPoints: updatedMaxPoints
    };

    setForm((prev) => ({
      ...prev,
      questions: prev.questions.map((q) => (q.id === updated.id ? updated : q))
    }));

    setEditingQuestion(null);
  };

  const handleSave = () => {
    onSaveForm(form);
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-4 space-y-6">
      
      {/* Header Bar */}
      <div className="bg-[#4B2E83] text-white p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-amber-300 text-xs font-semibold mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Creador & Editor de Formularios Scouts</span>
          </div>
          <h2 className="text-2xl font-bold">Configurar Formulario de Evaluación</h2>
          <p className="text-xs text-purple-200 mt-1">
            Cree preguntas personalizadas con 3 opciones, 2 opciones, respuestas cortas, fechas y adjuntos de foto.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => {
              setForm(JSON.parse(JSON.stringify(defaultScoutForm)));
              if (defaultScoutForm.sections.length > 0) {
                setSelectedSectionId(defaultScoutForm.sections[0].id);
              }
            }}
            className="px-3 py-2 bg-purple-900/60 hover:bg-purple-900 text-purple-200 text-xs font-semibold rounded-xl border border-purple-400/30 flex items-center space-x-1.5"
            title="Restablecer el formulario a la plantilla original de la ASV"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Restablecer Original</span>
          </button>
          <button
            onClick={onCancel}
            className="px-3 py-2 bg-purple-900/60 hover:bg-purple-900 text-purple-200 text-xs font-semibold rounded-xl border border-purple-400/30"
          >
            Cancelar
          </button>
          <button
            id="btn-save-custom-form"
            onClick={handleSave}
            className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-purple-950 text-sm font-extrabold rounded-xl shadow-md flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Formulario</span>
          </button>
        </div>
      </div>

      {/* Basic Info Editor */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 space-y-4">
        <h3 className="text-base font-bold text-slate-900">Datos Principales del Formulario</h3>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Título del Formulario</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Descripción</label>
          <input
            type="text"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
          />
        </div>
      </div>

      {/* Sections Manager */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 space-y-4">
        <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
          <Layers className="w-4 h-4 text-purple-700" />
          <span>Secciones del Formulario</span>
        </h3>
        
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={newSectionTitle}
            onChange={(e) => setNewSectionTitle(e.target.value)}
            placeholder="Nombre de la nueva sección (Ej: Equipamiento e Inventario)"
            className="flex-1 p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddSection}
            className="px-4 py-2.5 bg-[#4B2E83] hover:bg-[#3B0764] text-white text-sm font-bold rounded-xl shadow flex items-center space-x-1"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Agregar</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2 pt-2">
          {form.sections.map((sec) => (
            <div
              key={sec.id}
              onClick={() => setSelectedSectionId(sec.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border flex items-center space-x-2 cursor-pointer transition-all ${
                selectedSectionId === sec.id
                  ? 'bg-purple-100 text-purple-900 border-purple-400 shadow-sm'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200/60'
              }`}
            >
              <span>{sec.title}</span>
              <button
                type="button"
                onClick={(e) => handleDeleteSection(sec.id, e)}
                className="p-1 hover:bg-purple-200/80 hover:text-red-700 rounded-full transition-colors"
                title={`Borrar sección ${sec.title}`}
              >
                <Trash2 className="w-3 h-3 text-red-600" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ADD NEW QUESTION FORM */}
      <div className="bg-white rounded-2xl p-6 shadow-md border-2 border-purple-200 space-y-5">
        <h3 className="text-base font-extrabold text-[#4B2E83] flex items-center space-x-2">
          <PlusCircle className="w-5 h-5 text-purple-700" />
          <span>Agregar Nueva Pregunta al Formulario</span>
        </h3>

        <form onSubmit={handleAddQuestion} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Seleccionar Sección</label>
              <select
                value={selectedSectionId}
                onChange={(e) => setSelectedSectionId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none font-medium text-slate-800"
              >
                {form.sections.map((sec) => (
                  <option key={sec.id} value={sec.id}>
                    {sec.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo de Pregunta</label>
              <select
                value={newQuestionType}
                onChange={(e) => setNewQuestionType(e.target.value as QuestionType)}
                className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none font-semibold text-purple-900"
              >
                <option value="choice_3">3 Opciones (Puntuaciones personalizadas)</option>
                <option value="choice_2">2 Opciones (Cumple / No Cumple)</option>
                <option value="short_text">Respuesta Corta (Texto)</option>
                <option value="date">Fecha</option>
                <option value="photo">Adjuntar Fotografía</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Enunciado / Pregunta</label>
            <input
              type="text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="Escriba la pregunta de evaluación aquí..."
              required
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none font-medium"
            />
          </div>

          {/* DYNAMIC OPTIONS EDITOR */}

          {/* Option details for 3 choices */}
          {newQuestionType === 'choice_3' && (
            <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200 space-y-3">
              <span className="text-xs font-bold text-purple-900 block">Configurar las 3 Opciones y sus Puntuaciones</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 block">Opción 1 (Alta)</label>
                  <input
                    type="text"
                    value={opt3_1_label}
                    onChange={(e) => setOpt3_1_label(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-[11px] text-slate-500">Pts:</span>
                    <input
                      type="number"
                      value={opt3_1_pts}
                      onChange={(e) => setOpt3_1_pts(Number(e.target.value))}
                      className="w-20 p-1 bg-white border rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 block">Opción 2 (Media)</label>
                  <input
                    type="text"
                    value={opt3_2_label}
                    onChange={(e) => setOpt3_2_label(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-[11px] text-slate-500">Pts:</span>
                    <input
                      type="number"
                      value={opt3_2_pts}
                      onChange={(e) => setOpt3_2_pts(Number(e.target.value))}
                      className="w-20 p-1 bg-white border rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 block">Opción 3 (Baja)</label>
                  <input
                    type="text"
                    value={opt3_3_label}
                    onChange={(e) => setOpt3_3_label(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-[11px] text-slate-500">Pts:</span>
                    <input
                      type="number"
                      value={opt3_3_pts}
                      onChange={(e) => setOpt3_3_pts(Number(e.target.value))}
                      className="w-20 p-1 bg-white border rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Option details for 2 choices */}
          {newQuestionType === 'choice_2' && (
            <div className="bg-purple-50/60 p-4 rounded-xl border border-purple-200 space-y-3">
              <span className="text-xs font-bold text-purple-900 block">Configurar las 2 Opciones</span>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 block">Opción Positiva</label>
                  <input
                    type="text"
                    value={opt2_1_label}
                    onChange={(e) => setOpt2_1_label(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-[11px] text-slate-500">Pts:</span>
                    <input
                      type="number"
                      value={opt2_1_pts}
                      onChange={(e) => setOpt2_1_pts(Number(e.target.value))}
                      className="w-20 p-1 bg-white border rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-600 block">Opción Negativa</label>
                  <input
                    type="text"
                    value={opt2_2_label}
                    onChange={(e) => setOpt2_2_label(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-300 rounded-lg text-xs"
                  />
                  <div className="flex items-center space-x-1 mt-1">
                    <span className="text-[11px] text-slate-500">Pts:</span>
                    <input
                      type="number"
                      value={opt2_2_pts}
                      onChange={(e) => setOpt2_2_pts(Number(e.target.value))}
                      className="w-20 p-1 bg-white border rounded text-xs text-center font-bold"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Points for Text, Date, Photo */}
          {(newQuestionType === 'short_text' || newQuestionType === 'date' || newQuestionType === 'photo') && (
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex items-center space-x-4">
              <label className="text-xs font-semibold text-slate-700">Puntuación otorgada al completar este campo:</label>
              <input
                type="number"
                value={textOrDatePoints}
                onChange={(e) => setTextOrDatePoints(Number(e.target.value))}
                className="w-24 p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-center"
              />
            </div>
          )}

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#4B2E83] hover:bg-[#3B0764] text-white font-bold text-sm rounded-xl shadow transition-all flex items-center space-x-2"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Añadir Pregunta</span>
            </button>
          </div>

        </form>
      </div>

      {/* EXISTING QUESTIONS PREVIEW LIST */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200 space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          Preguntas en el Formulario ({form.questions.length})
        </h3>

        <div className="space-y-3">
          {form.questions.map((q, idx) => {
            const sec = form.sections.find((s) => s.id === q.sectionId);
            return (
              <div
                key={q.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-start justify-between gap-4"
              >
                <div>
                  <div className="flex items-center space-x-2 text-xs text-purple-700 font-semibold mb-1">
                    <span>{sec?.title || 'General'}</span>
                    <span>•</span>
                    <span className="uppercase bg-purple-100 text-purple-900 px-2 py-0.5 rounded">
                      {q.type === 'choice_3' && '3 Opciones'}
                      {q.type === 'choice_2' && '2 Opciones'}
                      {q.type === 'short_text' && 'Texto'}
                      {q.type === 'date' && 'Fecha'}
                      {q.type === 'photo' && 'Foto'}
                    </span>
                    <span>•</span>
                    <span>Max {q.maxPoints} pts</span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{idx + 1}. {q.text}</h4>
                  
                  {q.options && (
                    <div className="mt-2 flex flex-wrap gap-2 text-xs text-slate-600">
                      {q.options.map((opt) => (
                        <span key={opt.id} className="bg-white border px-2 py-0.5 rounded">
                          {opt.label} ({opt.points} pts)
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleStartEdit(q)}
                    className="p-2 text-slate-500 hover:text-purple-700 rounded-lg hover:bg-purple-50 transition-colors"
                    title="Editar pregunta"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                    title="Eliminar pregunta"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* EDIT QUESTION MODAL */}
      {editingQuestion && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-purple-100 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <Pencil className="w-5 h-5 text-[#4B2E83]" />
                <h3 className="text-lg font-bold text-slate-900">
                  Editar Pregunta
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Enunciado de la Pregunta
                </label>
                <input
                  type="text"
                  value={editingQuestion.text}
                  onChange={(e) =>
                    setEditingQuestion({ ...editingQuestion, text: e.target.value })
                  }
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Sección Asociada
                  </label>
                  <select
                    value={editingQuestion.sectionId}
                    onChange={(e) =>
                      setEditingQuestion({ ...editingQuestion, sectionId: e.target.value })
                    }
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-[#4B2E83]"
                  >
                    {form.sections.map((sec) => (
                      <option key={sec.id} value={sec.id}>
                        {sec.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Tipo de Respuesta
                  </label>
                  <select
                    value={editingQuestion.type}
                    onChange={(e) => {
                      const newType = e.target.value as QuestionType;
                      let newOpts = editingQuestion.options;
                      if (newType === 'choice_3' && (!newOpts || newOpts.length !== 3)) {
                        newOpts = [
                          { id: `opt-1`, label: 'Excelente', points: 10 },
                          { id: `opt-2`, label: 'Aceptable', points: 5 },
                          { id: `opt-3`, label: 'Deficiente', points: 0 }
                        ];
                      } else if (newType === 'choice_2' && (!newOpts || newOpts.length !== 2)) {
                        newOpts = [
                          { id: `opt-1`, label: 'Cumple al 100%', points: 10 },
                          { id: `opt-2`, label: 'No Cumple', points: 0 }
                        ];
                      }
                      setEditingQuestion({
                        ...editingQuestion,
                        type: newType,
                        options: newOpts
                      });
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-xs font-semibold text-purple-900 focus:ring-2 focus:ring-[#4B2E83]"
                  >
                    <option value="choice_3">3 Opciones</option>
                    <option value="choice_2">2 Opciones</option>
                    <option value="short_text">Respuesta Corta</option>
                    <option value="date">Fecha</option>
                    <option value="photo">Fotografía</option>
                  </select>
                </div>
              </div>

              {/* Editing Options if choice_3 or choice_2 */}
              {(editingQuestion.type === 'choice_3' || editingQuestion.type === 'choice_2') && editingQuestion.options && (
                <div className="bg-purple-50 p-3 rounded-xl border border-purple-200 space-y-2">
                  <span className="font-bold text-purple-900 block">
                    Editar Opciones y Puntuaciones
                  </span>
                  <div className="space-y-2">
                    {editingQuestion.options.map((opt, idx) => (
                      <div key={opt.id || idx} className="flex items-center space-x-2">
                        <span className="font-bold text-slate-500 w-12">Opción {idx + 1}:</span>
                        <input
                          type="text"
                          value={opt.label}
                          onChange={(e) => {
                            const newOptions = [...(editingQuestion.options || [])];
                            newOptions[idx] = { ...newOptions[idx], label: e.target.value };
                            setEditingQuestion({ ...editingQuestion, options: newOptions });
                          }}
                          className="flex-1 p-2 bg-white border border-slate-300 rounded-lg text-xs font-medium"
                        />
                        <span className="text-slate-500 font-semibold">Pts:</span>
                        <input
                          type="number"
                          value={opt.points}
                          onChange={(e) => {
                            const newOptions = [...(editingQuestion.options || [])];
                            newOptions[idx] = { ...newOptions[idx], points: Number(e.target.value) };
                            setEditingQuestion({ ...editingQuestion, options: newOptions });
                          }}
                          className="w-16 p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-center"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Editing maxPoints for short_text, date, photo */}
              {(editingQuestion.type === 'short_text' || editingQuestion.type === 'date' || editingQuestion.type === 'photo') && (
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between">
                  <label className="font-bold text-slate-700">Puntuación Máxima al responder:</label>
                  <input
                    type="number"
                    value={editingQuestion.maxPoints}
                    onChange={(e) =>
                      setEditingQuestion({
                        ...editingQuestion,
                        maxPoints: Number(e.target.value)
                      })
                    }
                    className="w-20 p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-center"
                  />
                </div>
              )}

            </div>

            <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingQuestion(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-5 py-2 bg-[#4B2E83] hover:bg-[#3B0764] text-white text-xs font-extrabold rounded-xl shadow flex items-center space-x-1.5"
              >
                <Check className="w-4 h-4" />
                <span>Guardar Cambios</span>
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
