import React, { useState } from 'react';
import { ScoutForm, GroupMetadata, QuestionAnswer, EvaluationReport } from '../types';
import { 
  CheckCircle2, 
  HelpCircle, 
  Upload, 
  Image as ImageIcon, 
  X, 
  MessageSquare, 
  Award, 
  Send,
  Calendar,
  FileText,
  AlertCircle
} from 'lucide-react';

interface FormFillerProps {
  form: ScoutForm;
  metadata: GroupMetadata;
  onEditMetadata: () => void;
  onComplete: (report: EvaluationReport) => void;
}

export const FormFiller: React.FC<FormFillerProps> = ({
  form,
  metadata,
  onEditMetadata,
  onComplete
}) => {
  const [answers, setAnswers] = useState<Record<string, QuestionAnswer>>({});
  const [comments, setComments] = useState<string>('');
  const [photoPreviews, setPhotoPreviews] = useState<Record<string, string>>({});

  // Handle choice answers
  const handleSelectOption = (questionId: string, optionId: string, points: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedOptionId: optionId,
        pointsEarned: points
      }
    }));
  };

  // Handle text input answer
  const handleTextChange = (questionId: string, text: string, maxPoints: number) => {
    // Award max points if non-empty text
    const points = text.trim().length > 0 ? maxPoints : 0;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        textValue: text,
        pointsEarned: points
      }
    }));
  };

  // Handle date input answer
  const handleDateChange = (questionId: string, date: string, maxPoints: number) => {
    const points = date.trim() !== '' ? maxPoints : 0;
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        questionId,
        dateValue: date,
        pointsEarned: points
      }
    }));
  };

  // Handle photo upload answer
  const handlePhotoUpload = (questionId: string, e: React.ChangeEvent<HTMLInputElement>, maxPoints: number) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Url = reader.result as string;
        setPhotoPreviews((prev) => ({ ...prev, [questionId]: base64Url }));
        setAnswers((prev) => ({
          ...prev,
          [questionId]: {
            ...prev[questionId],
            questionId,
            photoUrl: base64Url,
            pointsEarned: maxPoints
          }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const removePhoto = (questionId: string) => {
    setPhotoPreviews((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
    setAnswers((prev) => {
      const copy = { ...prev };
      delete copy[questionId];
      return copy;
    });
  };

  // Calculate scores
  const totalMaxPoints = form.questions.reduce((sum, q) => sum + q.maxPoints, 0);
  const totalEarnedPoints = (Object.values(answers) as QuestionAnswer[]).reduce((sum, a) => sum + (a.pointsEarned || 0), 0);
  const percentage = totalMaxPoints > 0 ? (totalEarnedPoints / totalMaxPoints) * 100 : 0;

  const answeredCount = Object.keys(answers).length;
  const totalQuestions = form.questions.length;

  const handleFinish = () => {
    const report: EvaluationReport = {
      id: `REP-${Date.now()}`,
      formId: form.id,
      formTitle: form.title,
      groupData: metadata,
      answers,
      comments,
      totalPoints: totalEarnedPoints,
      maxPoints: totalMaxPoints,
      percentage,
      completedAt: new Date().toISOString()
    };
    onComplete(report);
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-4 space-y-6">
      
      {/* Sticky Top Status Card */}
      <div className="bg-white rounded-2xl p-5 shadow-lg border border-purple-100 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-20 z-30">
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="w-12 h-12 rounded-xl bg-[#4B2E83] text-amber-300 flex items-center justify-center font-bold text-lg shadow">
            {Math.round(percentage)}%
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold uppercase text-purple-700">Progreso del Formulario</span>
              <span className="text-xs bg-purple-100 text-purple-900 font-bold px-2 py-0.5 rounded-full">
                {answeredCount} / {totalQuestions} respondidas
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">
              {metadata.groupName}
            </h3>
          </div>
        </div>

        <div className="flex items-center space-x-4 w-full sm:w-auto justify-between sm:justify-end">
          <div className="text-right">
            <span className="text-xs text-slate-500 block">Puntuación Actual</span>
            <span className="text-lg font-extrabold text-[#4B2E83]">
              {totalEarnedPoints} <span className="text-xs text-slate-500 font-normal">/ {totalMaxPoints} pts</span>
            </span>
          </div>
          <button
            onClick={onEditMetadata}
            className="text-xs font-medium text-purple-700 hover:text-purple-900 underline px-2 py-1"
          >
            Editar Datos
          </button>
        </div>
      </div>

      {/* Group Header Info Badge */}
      <div className="bg-purple-900 text-purple-50 p-4 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs border border-purple-700">
        <div>
          <span className="text-purple-300">Distrito:</span> <strong>{metadata.district}</strong>
          <span className="mx-2">|</span>
          <span className="text-purple-300">Región:</span> <strong>{metadata.region}</strong>
        </div>
        <div>
          <span className="text-purple-300">Jefe de Grupo:</span> <strong>{metadata.groupChief}</strong>
          <span className="mx-2">|</span>
          <span className="text-purple-300">Fecha:</span> <strong>{metadata.date}</strong>
        </div>
      </div>

      {/* Form Questions by Section */}
      {form.sections.map((section, sIndex) => {
        const sectionQuestions = form.questions.filter((q) => q.sectionId === section.id);
        if (sectionQuestions.length === 0) return null;

        return (
          <div key={section.id} className="bg-white rounded-2xl shadow-md border border-slate-200 overflow-hidden">
            {/* Section Header */}
            <div className="bg-slate-50 border-b border-slate-200 p-5 sm:p-6">
              <div className="flex items-center space-x-3">
                <span className="w-8 h-8 rounded-lg bg-[#4B2E83] text-white flex items-center justify-center font-bold text-sm">
                  {sIndex + 1}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{section.title}</h3>
                  {section.description && (
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{section.description}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Questions List */}
            <div className="divide-y divide-slate-100 p-5 sm:p-6 space-y-6 divide-y-0">
              {sectionQuestions.map((q, qIndex) => {
                const currentAns = answers[q.id];

                return (
                  <div key={q.id} className="p-4 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-colors border border-slate-100">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span className="text-xs font-semibold text-purple-800 uppercase tracking-wide">
                          Pregunta {qIndex + 1} ({q.maxPoints} Puntos Máx.)
                        </span>
                        <h4 className="text-base font-semibold text-slate-900 leading-snug">
                          {q.text}
                        </h4>
                        {q.helpText && (
                          <p className="text-xs text-slate-500 flex items-center space-x-1">
                            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
                            <span>{q.helpText}</span>
                          </p>
                        )}
                      </div>

                      {/* Score badge for answered */}
                      {currentAns && currentAns.pointsEarned !== undefined && (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                          <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
                          <span>+{currentAns.pointsEarned} pts</span>
                        </span>
                      )}
                    </div>

                    {/* QUESTION CONTROLS BY TYPE */}

                    {/* 1. Choice 3 Options */}
                    {q.type === 'choice_3' && q.options && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {q.options.map((opt) => {
                          const isSelected = currentAns?.selectedOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectOption(q.id, opt.id, opt.points)}
                              className={`p-3.5 rounded-xl text-left border text-xs sm:text-sm font-medium transition-all flex flex-col justify-between ${
                                isSelected
                                  ? 'bg-[#4B2E83] text-white border-[#4B2E83] shadow-md ring-2 ring-purple-300'
                                  : 'bg-white text-slate-700 border-slate-300 hover:border-purple-400 hover:bg-purple-50/40'
                              }`}
                            >
                              <span className="line-clamp-3">{opt.label}</span>
                              <span
                                className={`mt-2 inline-block font-bold text-[11px] ${
                                  isSelected ? 'text-amber-300' : 'text-purple-700'
                                }`}
                              >
                                Valor: {opt.points} Pts
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 2. Choice 2 Options */}
                    {q.type === 'choice_2' && q.options && (
                      <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {q.options.map((opt) => {
                          const isSelected = currentAns?.selectedOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectOption(q.id, opt.id, opt.points)}
                              className={`p-4 rounded-xl text-left border text-sm font-semibold transition-all flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#4B2E83] text-white border-[#4B2E83] shadow-md ring-2 ring-purple-300'
                                  : 'bg-white text-slate-700 border-slate-300 hover:border-purple-400 hover:bg-purple-50/40'
                              }`}
                            >
                              <span>{opt.label}</span>
                              <span
                                className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                                  isSelected ? 'bg-amber-400 text-purple-950' : 'bg-purple-100 text-purple-900'
                                }`}
                              >
                                {opt.points} Pts
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* 3. Short Text */}
                    {q.type === 'short_text' && (
                      <div className="mt-3">
                        <div className="relative">
                          <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                          <input
                            type="text"
                            value={currentAns?.textValue || ''}
                            onChange={(e) => handleTextChange(q.id, e.target.value, q.maxPoints)}
                            placeholder="Escriba su respuesta aquí..."
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* 4. Date */}
                    {q.type === 'date' && (
                      <div className="mt-3">
                        <div className="relative max-w-xs">
                          <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                          <input
                            type="date"
                            value={currentAns?.dateValue || ''}
                            onChange={(e) => handleDateChange(q.id, e.target.value, q.maxPoints)}
                            className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
                          />
                        </div>
                      </div>
                    )}

                    {/* 5. Photo Upload */}
                    {q.type === 'photo' && (
                      <div className="mt-3">
                        {photoPreviews[q.id] ? (
                          <div className="relative inline-block border-2 border-purple-200 rounded-xl overflow-hidden shadow-sm">
                            <img
                              src={photoPreviews[q.id]}
                              alt="Evidencia adjunta"
                              className="h-40 w-auto object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => removePhoto(q.id)}
                              className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700 shadow"
                              title="Eliminar foto"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-purple-300 hover:border-purple-600 rounded-xl cursor-pointer bg-white hover:bg-purple-50/50 transition-all">
                            <Upload className="w-8 h-8 text-purple-600 mb-2" />
                            <span className="text-xs font-semibold text-purple-900">Haz clic para adjuntar imagen o foto</span>
                            <span className="text-[11px] text-slate-400 mt-1">Soporta PNG, JPG o WEBP (+{q.maxPoints} pts)</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handlePhotoUpload(q.id, e, q.maxPoints)}
                            />
                          </label>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {/* ADDITIONAL COMMENTS SECTION */}
      <div className="bg-white rounded-2xl shadow-md border border-purple-200 p-6 space-y-3">
        <div className="flex items-center space-x-2 text-[#4B2E83]">
          <MessageSquare className="w-5 h-5" />
          <h3 className="text-lg font-bold">Comentarios Adicionales del Evaluador</h3>
        </div>
        <p className="text-xs text-slate-500">
          Agregue observaciones finales o detalles importantes observados durante la visita de inspección.
        </p>
        <textarea
          id="evaluator-comments"
          rows={4}
          value={comments}
          onChange={(e) => setComments(e.target.value)}
          placeholder="Escriba aquí sus observaciones finales..."
          className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-[#4B2E83] focus:outline-none"
        />
      </div>

      {/* SUBMISSION FOOTER ACTION BAR */}
      <div className="bg-[#4B2E83] text-white rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="text-lg font-bold flex items-center space-x-2">
            <Award className="w-5 h-5 text-amber-300" />
            <span>Finalizar Evaluación Scout</span>
          </h4>
          <p className="text-xs text-purple-200 mt-1">
            Se generarán las gráficas de resultados, el reporte PDF descargable y la opción de envío directo a <strong>operaciones@scouts.org.ve</strong>.
          </p>
        </div>

        <button
          id="btn-finish-report"
          onClick={handleFinish}
          className="w-full sm:w-auto px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-purple-950 font-extrabold text-base rounded-xl shadow-lg transition-all transform active:scale-95 flex items-center justify-center space-x-2"
        >
          <Send className="w-5 h-5" />
          <span>Generar Reporte & Gráficos</span>
        </button>
      </div>

    </div>
  );
};
