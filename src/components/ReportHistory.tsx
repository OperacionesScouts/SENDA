import React, { useState } from 'react';
import { EvaluationReport, ScoutForm } from '../types';
import { 
  FileText, 
  Calendar, 
  Building, 
  BarChart3, 
  ChevronRight, 
  Trash2, 
  Image as ImageIcon, 
  Download, 
  Eye, 
  X,
  FileCheck
} from 'lucide-react';
import { downloadAttachment } from '../utils/downloadHelper';

interface ReportHistoryProps {
  reports: EvaluationReport[];
  onSelectReport: (report: EvaluationReport) => void;
  onNewEvaluation: () => void;
  onDeleteReport?: (reportId: string) => void;
  form?: ScoutForm;
}

interface AttachmentItem {
  questionId: string;
  questionText: string;
  photoUrl: string;
  pointsEarned: number;
}

export const ReportHistory: React.FC<ReportHistoryProps> = ({
  reports,
  onSelectReport,
  onNewEvaluation,
  onDeleteReport,
  form
}) => {
  const [activeReportForAttachments, setActiveReportForAttachments] = useState<{
    report: EvaluationReport;
    attachments: AttachmentItem[];
  } | null>(null);

  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

  // Helper to extract attachments from a report
  const getReportAttachments = (rep: EvaluationReport): AttachmentItem[] => {
    if (!rep.answers) return [];
    return Object.entries(rep.answers)
      .filter(([_, ans]) => !!ans?.photoUrl)
      .map(([questionId, ans]) => {
        const q = form?.questions.find((quest) => quest.id === questionId);
        return {
          questionId,
          questionText: q ? q.text : `Pregunta ID: ${questionId}`,
          photoUrl: ans.photoUrl!,
          pointsEarned: ans.pointsEarned || 0
        };
      });
  };

  const handleOpenAttachments = (e: React.MouseEvent, rep: EvaluationReport, atts: AttachmentItem[]) => {
    e.stopPropagation();
    setActiveReportForAttachments({ report: rep, attachments: atts });
  };

  const handleDownloadAll = (rep: EvaluationReport, atts: AttachmentItem[]) => {
    const safeGroupName = (rep.groupData?.groupName || 'Grupo_Scout').replace(/[^a-zA-Z0-9]/g, '_');
    atts.forEach((att, idx) => {
      setTimeout(() => {
        downloadAttachment(att.photoUrl, `Evidencia_${safeGroupName}_Q${idx + 1}.png`);
      }, idx * 300);
    });
  };

  return (
    <div className="max-w-4xl mx-auto my-6 px-4 space-y-6">
      <div className="bg-[#4B2E83] text-white p-6 rounded-2xl shadow-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold">Historial de Reportes Scouts</h2>
          <p className="text-xs text-purple-200 mt-1">
            Gestión e historial de evaluaciones completadas para inspección nacional.
          </p>
        </div>

        <button
          onClick={onNewEvaluation}
          className="px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-purple-950 text-sm font-extrabold rounded-xl shadow transition-all"
        >
          + Nueva Evaluación
        </button>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 shadow-sm space-y-4">
          <div className="w-16 h-16 rounded-full bg-purple-50 text-purple-700 flex items-center justify-center mx-auto">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-slate-800">No hay reportes completados aún</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Complete el primer formulario de evaluación e inspección de grupo para generar el reporte con gráficas y el reconocimiento PDF.
          </p>
          <button
            onClick={onNewEvaluation}
            className="px-6 py-3 bg-[#4B2E83] text-white font-bold text-sm rounded-xl shadow hover:bg-[#3B0764]"
          >
            Comenzar Formulario Scout
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const attachments = getReportAttachments(rep);

            return (
              <div
                key={rep.id}
                onClick={() => onSelectReport(rep)}
                className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-purple-400 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
              >
                <div className="flex items-start sm:items-center space-x-4">
                  <div className="w-12 h-12 shrink-0 rounded-xl bg-purple-100 text-[#4B2E83] flex items-center justify-center font-bold text-base group-hover:bg-[#4B2E83] group-hover:text-amber-300 transition-colors">
                    {Math.round(rep.percentage)}%
                  </div>

                  <div>
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-purple-900">
                      {rep.groupData.groupName}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                      <span className="flex items-center space-x-1">
                        <Building className="w-3.5 h-3.5 text-purple-600" />
                        <span>{rep.groupData.district}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-purple-600" />
                        <span>{rep.groupData.date}</span>
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-purple-900">
                        {rep.totalPoints} / {rep.maxPoints} pts
                      </span>
                    </div>

                    {attachments.length > 0 && (
                      <div className="mt-2 flex items-center space-x-2">
                        <span className="inline-flex items-center space-x-1 text-[11px] font-medium text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <ImageIcon className="w-3 h-3 text-amber-600" />
                          <span>{attachments.length} {attachments.length === 1 ? 'adjunto' : 'adjuntos'}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-2 sm:space-x-3 w-full sm:w-auto justify-end pt-2 sm:pt-0 border-t sm:border-0 border-slate-100">
                  {attachments.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => handleOpenAttachments(e, rep, attachments)}
                      className="inline-flex items-center space-x-1 text-xs font-bold text-purple-900 bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg border border-purple-200 transition-colors"
                      title="Ver y descargar evidencias adjuntas"
                    >
                      <Download className="w-3.5 h-3.5 text-purple-700" />
                      <span>Fotos ({attachments.length})</span>
                    </button>
                  )}

                  <span className="hidden sm:inline-flex items-center space-x-1 text-xs font-semibold text-purple-700 bg-purple-50 px-3 py-1.5 rounded-lg border border-purple-200">
                    <BarChart3 className="w-3.5 h-3.5" />
                    <span>Ver Gráficos</span>
                  </span>

                  {onDeleteReport && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteReport(rep.id);
                      }}
                      className="p-2 text-slate-400 hover:text-red-600 rounded-xl hover:bg-red-50 transition-colors"
                      title="Borrar reporte del historial"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}

                  <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-purple-700 transition-colors" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FOR ATTACHMENT VIEWING AND DOWNLOADING */}
      {activeReportForAttachments && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-purple-100 max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-fadeIn">
            {/* Modal Header */}
            <div className="bg-[#4B2E83] text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-amber-300 font-bold uppercase tracking-wider block">
                  Evidencias de Evaluación Scout
                </span>
                <h3 className="text-lg font-bold">
                  Adjuntos de {activeReportForAttachments.report.groupData.groupName}
                </h3>
              </div>
              <button
                onClick={() => setActiveReportForAttachments(null)}
                className="p-2 text-purple-200 hover:text-white hover:bg-purple-800 rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Sub-header actions */}
            <div className="bg-purple-50 px-5 py-3 border-b border-purple-100 flex items-center justify-between">
              <span className="text-xs text-purple-900 font-semibold flex items-center space-x-1.5">
                <FileCheck className="w-4 h-4 text-purple-700" />
                <span>Total de archivos: {activeReportForAttachments.attachments.length}</span>
              </span>

              <button
                onClick={() => handleDownloadAll(activeReportForAttachments.report, activeReportForAttachments.attachments)}
                className="px-3.5 py-1.5 bg-amber-400 hover:bg-amber-300 text-purple-950 text-xs font-extrabold rounded-lg shadow-sm transition-all flex items-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Descargar Todas</span>
              </button>
            </div>

            {/* Attachments List */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {activeReportForAttachments.attachments.map((att, idx) => (
                <div
                  key={att.questionId + idx}
                  className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <div className="flex items-center space-x-4 w-full sm:w-auto">
                    <img
                      src={att.photoUrl}
                      alt={`Evidencia ${idx + 1}`}
                      className="w-16 h-16 object-cover rounded-lg border border-purple-200 shadow-sm shrink-0 cursor-pointer"
                      onClick={() => setPreviewImage({ url: att.photoUrl, title: att.questionText })}
                    />
                    <div>
                      <span className="text-[11px] font-bold text-purple-900 uppercase block">
                        Pregunta #{idx + 1}
                      </span>
                      <p className="text-xs font-semibold text-slate-800 leading-snug">
                        {att.questionText}
                      </p>
                      <span className="text-[10px] text-slate-500 block mt-1">
                        Puntuación: {att.pointsEarned} pts
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2 shrink-0 w-full sm:w-auto justify-end">
                    <button
                      onClick={() => setPreviewImage({ url: att.photoUrl, title: att.questionText })}
                      className="px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-900 text-xs font-bold rounded-lg transition-colors flex items-center space-x-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Ver</span>
                    </button>

                    <button
                      onClick={() => {
                        const safeGroup = (activeReportForAttachments.report.groupData?.groupName || 'Grupo').replace(/[^a-zA-Z0-9]/g, '_');
                        downloadAttachment(att.photoUrl, `Evidencia_${safeGroup}_Q${idx + 1}.png`);
                      }}
                      className="px-3.5 py-1.5 bg-[#4B2E83] hover:bg-[#3B0764] text-white text-xs font-extrabold rounded-lg shadow-sm transition-all flex items-center space-x-1"
                    >
                      <Download className="w-3.5 h-3.5 text-amber-300" />
                      <span>Descargar</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-slate-100 bg-slate-50 text-right">
              <button
                onClick={() => setActiveReportForAttachments(null)}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold rounded-xl transition-colors"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FULL-SCREEN IMAGE PREVIEW LIGHTBOX */}
      {previewImage && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-4">
          <div className="max-w-4xl w-full flex flex-col items-center space-y-4">
            <div className="w-full flex items-center justify-between text-white">
              <h4 className="text-sm font-bold truncate pr-4">{previewImage.title}</h4>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => downloadAttachment(previewImage.url, 'Evidencia_Scout.png')}
                  className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-purple-950 font-extrabold text-xs rounded-xl shadow transition-all flex items-center space-x-1.5"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Foto</span>
                </button>
                <button
                  onClick={() => setPreviewImage(null)}
                  className="p-2 text-white hover:bg-white/20 rounded-xl transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="max-h-[75vh] max-w-full overflow-hidden rounded-2xl border-2 border-purple-400/30 shadow-2xl">
              <img
                src={previewImage.url}
                alt="Evidencia Ampliada"
                className="max-h-[75vh] max-w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
