import React, { useState, useRef } from 'react';
import { EvaluationReport, ScoutForm, QuestionAnswer } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart, 
  Pie, 
  Legend 
} from 'recharts';
import { 
  Award, 
  FileDown, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  Calendar, 
  Building, 
  MapPin, 
  UserCheck,
  Download,
  Eye,
  X,
  Image as ImageIcon,
  FileCheck
} from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { prepareDocForHtml2Canvas } from '../utils/sanitizeHtml2Canvas';
import { downloadAttachment } from '../utils/downloadHelper';

interface ResultsDashboardProps {
  report: EvaluationReport;
  form: ScoutForm;
  onGoToCertificate: () => void;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({
  report,
  form,
  onGoToCertificate
}) => {
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);
  const dashboardRef = useRef<HTMLDivElement>(null);

  // Score tier calculation
  const getScoreTier = (pct: number) => {
    if (pct >= 90) return { title: 'Mención de Excelencia Scout', color: 'bg-[#4B2E83] text-amber-300 border-amber-400', icon: ShieldCheck };
    if (pct >= 75) return { title: 'Grupo Destacado', color: 'bg-purple-800 text-purple-100 border-purple-500', icon: Award };
    if (pct >= 60) return { title: 'Nivel Aceptable', color: 'bg-slate-800 text-slate-100 border-slate-600', icon: CheckCircle2 };
    return { title: 'Requiere Plan de Mejora', color: 'bg-amber-900 text-amber-200 border-amber-500', icon: AlertTriangle };
  };

  const tier = getScoreTier(report.percentage);
  const TierIcon = tier.icon;

  // Attached evidence photos in this report
  const attachedPhotos = Object.entries(report.answers)
    .filter(([_, ans]) => !!(ans as QuestionAnswer)?.photoUrl)
    .map(([questionId, ans]) => {
      const qa = ans as QuestionAnswer;
      const q = form.questions.find((quest) => quest.id === questionId);
      return {
        questionId,
        questionText: q ? q.text : `Pregunta ID: ${questionId}`,
        photoUrl: qa.photoUrl!,
        pointsEarned: qa.pointsEarned || 0
      };
    });

  // Chart Data Preparation
  // 1. Points by Section Data
  const sectionChartData = form.sections.map((section) => {
    const sectionQuestions = form.questions.filter((q) => q.sectionId === section.id);
    const maxPts = sectionQuestions.reduce((sum, q) => sum + q.maxPoints, 0);
    const earnedPts = sectionQuestions.reduce((sum, q) => {
      const ans = report.answers[q.id];
      return sum + (ans?.pointsEarned || 0);
    }, 0);

    return {
      name: section.title.length > 22 ? section.title.substring(0, 22) + '...' : section.title,
      fullName: section.title,
      Obtenidos: earnedPts,
      Máximo: maxPts,
      porcentaje: maxPts > 0 ? Math.round((earnedPts / maxPts) * 100) : 0
    };
  });

  // 2. Performance Breakdown Data
  let excelenteCount = 0;
  let aceptableCount = 0;
  let requiereMejoraCount = 0;

  form.questions.forEach((q) => {
    const ans = report.answers[q.id];
    if (ans) {
      const pct = (ans.pointsEarned / q.maxPoints) * 100;
      if (pct >= 85) excelenteCount++;
      else if (pct >= 50) aceptableCount++;
      else requiereMejoraCount++;
    } else {
      requiereMejoraCount++;
    }
  });

  const pieChartData = [
    { name: 'Excelente', value: excelenteCount, color: '#4B2E83' },
    { name: 'Aceptable', value: aceptableCount, color: '#9333EA' },
    { name: 'Requiere Atención', value: requiereMejoraCount, color: '#F59E0B' }
  ].filter((d) => d.value > 0);

  // PDF Export Function
  const handleExportPDF = async () => {
    if (!dashboardRef.current) return;
    setDownloadingPdf(true);

    try {
      window.scrollTo(0, 0);
      const element = dashboardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        logging: false,
        backgroundColor: '#FFFFFF',
        scrollX: 0,
        scrollY: 0,
        onclone: (clonedDoc) => {
          prepareDocForHtml2Canvas(clonedDoc);
        }
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth(); // 210mm
      const pageHeight = pdf.internal.pageSize.getHeight(); // 297mm
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * pdfWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeName = (report.groupData?.groupName || 'Grupo_Scout').replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`Reporte_Evaluacion_${safeName}.pdf`);
    } catch (err: any) {
      console.error('Error generating PDF:', err);
      alert('Error al generar el PDF del reporte: ' + (err?.message || 'Por favor intente nuevamente.'));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleDownloadAllPhotos = () => {
    const safeGroupName = (report.groupData?.groupName || 'Grupo_Scout').replace(/[^a-zA-Z0-9]/g, '_');
    attachedPhotos.forEach((att, idx) => {
      setTimeout(() => {
        downloadAttachment(att.photoUrl, `Evidencia_${safeGroupName}_Q${idx + 1}.png`);
      }, idx * 300);
    });
  };

  return (
    <div className="max-w-5xl mx-auto my-6 px-4 space-y-6">
      
      {/* Top Action Bar */}
      <div className="bg-[#4B2E83] text-white p-5 rounded-2xl shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs text-amber-300 font-bold uppercase tracking-wider block">
            Reporte Generado Satisfactoriamente
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">
            Resultados de {report.groupData.groupName}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            id="btn-export-pdf"
            onClick={handleExportPDF}
            disabled={downloadingPdf}
            className="px-4 py-2.5 bg-amber-400 text-purple-950 hover:bg-amber-300 text-xs sm:text-sm font-extrabold rounded-xl shadow-md transition-all flex items-center space-x-2"
          >
            <FileDown className="w-4 h-4" />
            <span>{downloadingPdf ? 'Generando PDF...' : 'Descargar PDF del Reporte'}</span>
          </button>

          <button
            id="btn-view-certificate"
            onClick={onGoToCertificate}
            className="px-4 py-2.5 bg-purple-700 hover:bg-purple-600 text-white text-xs sm:text-sm font-bold rounded-xl shadow transition-all flex items-center space-x-2 border border-purple-500"
          >
            <Award className="w-4 h-4 text-amber-300" />
            <span>Ver Reconocimiento Scout</span>
          </button>
        </div>
      </div>

      {/* DASHBOARD EXPORTABLE CONTAINER */}
      <div
        ref={dashboardRef}
        id="pdf-report-content"
        className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-purple-100 space-y-8"
      >
        {/* REPORT HEADER */}
        <div className="border-b border-slate-200 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 bg-purple-100 text-purple-900 px-3 py-1 rounded-full text-xs font-bold mb-2">
              <FileCheck className="w-3.5 h-3.5 text-purple-700" />
              <span>{form.title || 'Formulario de Diagnóstico de Funcionamiento de Grupo Scout'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#4B2E83]">
              {report.groupData.groupName}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Asociación de Scouts de Venezuela
            </p>
          </div>

          <div className="bg-purple-50 p-4 rounded-2xl border border-purple-200 text-right min-w-[200px]">
            <span className="text-xs font-bold text-slate-500 uppercase block">Calificación Global</span>
            <span className="text-3xl font-black text-[#4B2E83]">
              {Math.round(report.percentage)}%
            </span>
            <span className="text-xs font-semibold text-purple-700 block mt-0.5">
              {report.totalPoints} de {report.maxPoints} puntos
            </span>
          </div>
        </div>

        {/* METADATA SUMMARY BAR */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 font-bold uppercase block text-[10px]">Distrito</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1 mt-0.5">
              <Building className="w-3.5 h-3.5 text-purple-700" />
              <span>{report.groupData.district}</span>
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-bold uppercase block text-[10px]">Región</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1 mt-0.5">
              <MapPin className="w-3.5 h-3.5 text-purple-700" />
              <span>{report.groupData.region}</span>
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-bold uppercase block text-[10px]">Jefe de Grupo</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1 mt-0.5">
              <UserCheck className="w-3.5 h-3.5 text-purple-700" />
              <span>{report.groupData.groupChief}</span>
            </span>
          </div>

          <div>
            <span className="text-slate-400 font-bold uppercase block text-[10px]">Fecha Evaluación</span>
            <span className="font-bold text-slate-800 flex items-center space-x-1 mt-0.5">
              <Calendar className="w-3.5 h-3.5 text-purple-700" />
              <span>{report.groupData.date}</span>
            </span>
          </div>
        </div>

        {/* TOP STATUS CARDS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* TIER RECOGNITION BADGE CARD */}
          <div className={`p-6 rounded-2xl border-2 shadow-sm ${tier.color} flex flex-col justify-between space-y-4`}>
            <div className="flex items-center space-x-3">
              <div className="p-3 bg-white/20 rounded-xl">
                <TierIcon className="w-8 h-8" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 block">
                  Nivel Cualitativo de Diagnóstico
                </span>
                <h3 className="text-lg font-extrabold">{tier.title}</h3>
              </div>
            </div>

            <p className="text-xs leading-relaxed opacity-90">
              {report.percentage >= 90
                ? 'El Grupo Scout demuestra una excelencia institucional sobresaliente en programa, mística y organización.'
                : report.percentage >= 75
                ? 'El Grupo Scout mantiene un estándar de operación destacado cumpliendo los requerimientos principales.'
                : 'El Grupo Scout cumple satisfactoriamente con las áreas operativas básicas.'}
            </p>
          </div>

          {/* ATTACHED EVIDENCES CARD */}
          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-900 uppercase tracking-wide flex items-center space-x-1.5">
                  <ImageIcon className="w-4 h-4 text-purple-700" />
                  <span>Evidencias y Archivos Adjuntos</span>
                </span>
                {attachedPhotos.length > 0 && (
                  <span className="text-xs font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                    {attachedPhotos.length} {attachedPhotos.length === 1 ? 'Foto' : 'Fotos'}
                  </span>
                )}
              </div>

              {attachedPhotos.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600">
                    Se registraron <strong>{attachedPhotos.length}</strong> fotografías de evidencia durante la inspección.
                  </p>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1">
                    {attachedPhotos.map((att, idx) => (
                      <img
                        key={att.questionId + idx}
                        src={att.photoUrl}
                        alt={`Evidencia ${idx + 1}`}
                        className="w-14 h-14 object-cover rounded-xl border border-purple-200 cursor-pointer hover:opacity-90 transition-opacity shrink-0"
                        onClick={() => setPreviewImage({ url: att.photoUrl, title: att.questionText })}
                        title={`Click para ampliar: ${att.questionText}`}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic py-2">
                  No se adjuntaron fotografías adicionales en las preguntas de este reporte.
                </p>
              )}
            </div>

            {attachedPhotos.length > 0 && (
              <button
                onClick={handleDownloadAllPhotos}
                className="w-full py-2 bg-[#4B2E83] hover:bg-[#3B0764] text-white font-bold text-xs rounded-xl shadow transition-all flex items-center justify-center space-x-1.5"
              >
                <Download className="w-3.5 h-3.5 text-amber-300" />
                <span>Descargar Todas las Fotos Adjuntas</span>
              </button>
            )}
          </div>

        </div>

        {/* GRAPHICAL RESULTS CHARTS SECTION */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          
          {/* BAR CHART: POINTS BY SECTION */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b pb-2">
              Desempeño por Secciones y Áreas
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sectionChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                  <XAxis 
                    dataKey="name" 
                    tick={{ fontSize: 10, fill: '#475569' }} 
                    interval={0} 
                    angle={-15} 
                    textAnchor="end" 
                  />
                  <YAxis tick={{ fontSize: 10, fill: '#475569' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E1B4B', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any, name: any, props: any) => [`${value} pts`, name === 'Obtenidos' ? 'Puntos Obtenidos' : 'Máximo']}
                  />
                  <Bar dataKey="Obtenidos" fill="#4B2E83" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Máximo" fill="#CBD5E1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* PIE CHART: PERFORMANCE DISTRIBUTION */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b pb-2">
              Distribución de Cumplimiento de Indicadores
            </h4>
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1E1B4B', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* RESPONSES TABLE & EVIDENCE */}
        <div className="space-y-4 pt-4">
          <h4 className="text-base font-bold text-slate-900 border-b pb-2">
            Detalle de Respuestas y Evidencias Registradas
          </h4>

          <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-purple-900 text-purple-100 font-bold">
                  <th className="p-3">#</th>
                  <th className="p-3">Pregunta de Evaluación</th>
                  <th className="p-3">Respuesta Registrada</th>
                  <th className="p-3 text-right">Puntos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {form.questions.map((q, idx) => {
                  const ans = report.answers[q.id];
                  let displayAnswer = 'Sin responder';

                  if (q.type === 'choice_3' || q.type === 'choice_2') {
                    const opt = q.options?.find((o) => o.id === ans?.selectedOptionId);
                    displayAnswer = opt ? opt.label : 'No seleccionado';
                  } else if (q.type === 'short_text') {
                    displayAnswer = ans?.textValue || 'Sin texto';
                  } else if (q.type === 'date') {
                    displayAnswer = ans?.dateValue || 'Sin fecha';
                  } else if (q.type === 'photo') {
                    displayAnswer = ans?.photoUrl ? 'Fotografía Adjunta' : 'Sin fotografía';
                  }

                  return (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="p-3 font-bold text-purple-900">{idx + 1}</td>
                      <td className="p-3 font-semibold text-slate-900">{q.text}</td>
                      <td className="p-3">
                        {ans?.photoUrl ? (
                          <div className="flex flex-wrap items-center gap-3">
                            <img
                              src={ans.photoUrl}
                              alt="Evidencia"
                              className="w-12 h-12 object-cover rounded-lg border border-purple-200 shadow-sm cursor-pointer hover:opacity-90"
                              onClick={() => setPreviewImage({ url: ans.photoUrl!, title: q.text })}
                            />
                            <div className="flex items-center space-x-1.5">
                              <button
                                type="button"
                                onClick={() => setPreviewImage({ url: ans.photoUrl!, title: q.text })}
                                className="px-2.5 py-1 bg-purple-100 hover:bg-purple-200 text-purple-900 font-bold text-[11px] rounded-md transition-colors flex items-center space-x-1"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Ver</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  const safeGroup = (report.groupData?.groupName || 'Grupo').replace(/[^a-zA-Z0-9]/g, '_');
                                  downloadAttachment(ans.photoUrl!, `Evidencia_${safeGroup}_Q${idx + 1}.png`);
                                }}
                                className="px-2.5 py-1 bg-[#4B2E83] hover:bg-[#3B0764] text-white font-bold text-[11px] rounded-md transition-all flex items-center space-x-1 shadow-xs"
                              >
                                <Download className="w-3 h-3 text-amber-300" />
                                <span>Descargar</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <span>{displayAnswer}</span>
                        )}
                      </td>
                      <td className="p-3 text-right font-extrabold text-[#4B2E83]">
                        {ans?.pointsEarned || 0} / {q.maxPoints} pts
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* ADDITIONAL COMMENTS IN PDF REPORT */}
        {report.comments && (
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-1">
            <h5 className="text-xs font-bold text-slate-900 uppercase">Comentarios Adicionales del Evaluador:</h5>
            <p className="text-xs text-slate-700 italic">{report.comments}</p>
          </div>
        )}

      </div>

      {/* LIGHTBOX MODAL FOR PHOTO PREVIEW */}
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
