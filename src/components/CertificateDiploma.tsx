import React, { useRef, useState } from 'react';
import { EvaluationReport, CertificateTemplateConfig } from '../types';
import { ScoutLogo } from './ScoutLogo';
import { Award, Download, ArrowLeft } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { prepareDocForHtml2Canvas } from '../utils/sanitizeHtml2Canvas';

interface CertificateDiplomaProps {
  report: EvaluationReport;
  onBack: () => void;
  certificateTemplate?: CertificateTemplateConfig;
}

export const CertificateDiploma: React.FC<CertificateDiplomaProps> = ({
  report,
  onBack,
  certificateTemplate
}) => {
  const certificateRef = useRef<HTMLDivElement>(null);
  const [downloading, setDownloading] = useState(false);

  const handleDownloadPDF = async () => {
    if (!certificateRef.current) return;
    setDownloading(true);

    try {
      window.scrollTo(0, 0);
      const element = certificateRef.current;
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
      const pdf = new jsPDF('l', 'mm', 'a4'); // Landscape orientation
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      const pageHeight = pdf.internal.pageSize.getHeight();

      const yPos = Math.max(0, (pageHeight - pdfHeight) / 2);

      pdf.addImage(imgData, 'PNG', 0, yPos, pdfWidth, Math.min(pdfHeight, pageHeight));
      const safeName = (report.groupData?.groupName || 'Grupo_Scout').replace(/[^a-zA-Z0-9]/g, '_');
      pdf.save(`Reconocimiento_Scout_${safeName}.pdf`);
    } catch (err: any) {
      console.error('Error exporting certificate PDF:', err);
      alert('Error al descargar el PDF: ' + (err?.message || 'Por favor intente nuevamente.'));
    } finally {
      setDownloading(false);
    }
  };

  const hasCustomBackground = !!certificateTemplate?.backgroundImageUrl;
  const fields = certificateTemplate?.fields;

  return (
    <div className="max-w-5xl mx-auto my-6 px-4 space-y-6">
      
      {/* Top Action Bar */}
      <div className="bg-[#4B2E83] text-white p-5 rounded-2xl shadow-lg flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="px-4 py-2 bg-purple-900/70 hover:bg-purple-900 text-purple-200 text-sm font-semibold rounded-xl border border-purple-400/30 flex items-center space-x-2"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Resultados</span>
        </button>

        <h2 className="text-lg font-bold text-amber-300 hidden sm:block">
          Diploma de Reconocimiento Institucional
        </h2>

        <button
          id="btn-download-certificate-pdf"
          onClick={handleDownloadPDF}
          disabled={downloading}
          className="px-6 py-2.5 bg-amber-400 text-purple-950 hover:bg-amber-300 font-extrabold text-sm rounded-xl shadow-md transition-all flex items-center space-x-2"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? 'Generando PDF...' : 'Descargar Reconocimiento PDF'}</span>
        </button>
      </div>

      {/* PRINTABLE DIPLOMA / CERTIFICATE CANVAS */}
      <div className="overflow-x-auto pb-4">
        <div
          ref={certificateRef}
          className="w-[900px] h-[630px] mx-auto bg-white p-8 relative rounded-xl shadow-2xl border-[12px] border-[#4B2E83] flex flex-col justify-between text-center selection:bg-none overflow-hidden"
          style={
            hasCustomBackground
              ? {
                  backgroundImage: `url(${certificateTemplate.backgroundImageUrl})`,
                  backgroundSize: '100% 100%',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat'
                }
              : {
                  backgroundImage: 'radial-gradient(circle at center, #FAF5FF 0%, #FFFFFF 100%)'
                }
          }
        >
          {/* Default Decorative Gold & Purple Frame Corners (Only if no custom background) */}
          {!hasCustomBackground && (
            <>
              <div className="absolute top-3 left-3 w-16 h-16 border-t-4 border-l-4 border-amber-500 pointer-events-none" />
              <div className="absolute top-3 right-3 w-16 h-16 border-t-4 border-r-4 border-amber-500 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-16 h-16 border-b-4 border-l-4 border-amber-500 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-16 h-16 border-b-4 border-r-4 border-amber-500 pointer-events-none" />

              <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
                <ScoutLogo size={340} />
              </div>
            </>
          )}

          {/* If custom positions exist, render fields at specific X, Y percentages */}
          {fields ? (
            <>
              {!hasCustomBackground && (
                /* Header default branding if no custom background */
                <div className="relative z-10 pt-2">
                  <div className="flex justify-center mb-2">
                    <ScoutLogo size={56} />
                  </div>
                  <h3 className="text-xs font-black tracking-[0.25em] text-purple-900 uppercase">
                    Asociación de Scouts de Venezuela
                  </h3>
                  <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-widest mt-0.5">
                    Dirección de Desarrollo Institucional
                  </p>
                  <h1 className="text-2xl font-serif font-extrabold text-[#4B2E83] uppercase tracking-wider mt-2">
                    RECONOCIMIENTO DE PARTICIPACIÓN
                  </h1>
                  <div className="w-32 h-1 bg-gradient-to-r from-amber-400 via-[#4B2E83] to-amber-400 mx-auto mt-1 rounded-full" />
                </div>
              )}

              {/* Group Name Field */}
              {fields.groupName.visible && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${fields.groupName.x}%`,
                    top: `${fields.groupName.y}%`,
                    transform: `translate(${fields.groupName.textAlign === 'left' ? '0%' : fields.groupName.textAlign === 'right' ? '-100%' : '-50%'}, -50%)`,
                    fontSize: `${fields.groupName.fontSize}px`,
                    color: fields.groupName.color,
                    fontWeight: fields.groupName.fontWeight === 'extrabold' ? 800 : fields.groupName.fontWeight === 'bold' ? 700 : 400,
                    textAlign: fields.groupName.textAlign,
                    zIndex: 20
                  }}
                  className="whitespace-nowrap font-serif"
                >
                  {(fields.groupName.prefix || '') + report.groupData.groupName}
                </div>
              )}

              {/* Score Field */}
              {fields.score.visible && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${fields.score.x}%`,
                    top: `${fields.score.y}%`,
                    transform: `translate(${fields.score.textAlign === 'left' ? '0%' : fields.score.textAlign === 'right' ? '-100%' : '-50%'}, -50%)`,
                    fontSize: `${fields.score.fontSize}px`,
                    color: fields.score.color,
                    fontWeight: fields.score.fontWeight === 'extrabold' ? 800 : fields.score.fontWeight === 'bold' ? 700 : 400,
                    textAlign: fields.score.textAlign,
                    zIndex: 20
                  }}
                  className="whitespace-nowrap font-serif"
                >
                  {(fields.score.prefix || '') + `${report.totalPoints} de ${report.maxPoints} puntos (${report.percentage.toFixed(1)}%)`}
                </div>
              )}

              {/* Date Field */}
              {fields.date.visible && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${fields.date.x}%`,
                    top: `${fields.date.y}%`,
                    transform: `translate(${fields.date.textAlign === 'left' ? '0%' : fields.date.textAlign === 'right' ? '-100%' : '-50%'}, -50%)`,
                    fontSize: `${fields.date.fontSize}px`,
                    color: fields.date.color,
                    fontWeight: fields.date.fontWeight === 'extrabold' ? 800 : fields.date.fontWeight === 'bold' ? 700 : 400,
                    textAlign: fields.date.textAlign,
                    zIndex: 20
                  }}
                  className="whitespace-nowrap font-serif"
                >
                  {(fields.date.prefix || '') + report.groupData.date}
                </div>
              )}

              {!hasCustomBackground && (
                /* Default Footer Seal when no custom background image */
                <div className="relative z-10 pt-4 pb-1 flex justify-center text-xs">
                  <div className="flex flex-col items-center">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border-2 border-amber-600 shadow-md flex items-center justify-center p-1 text-purple-950 font-bold text-[8px] uppercase tracking-tighter text-center">
                      <span>Sello Oficial<br />ASV</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            /* Fallback layout if no fields config provided */
            <>
              {/* DIPLOMA HEADER */}
              <div className="relative z-10 pt-4">
                <div className="flex justify-center mb-3">
                  <ScoutLogo size={64} />
                </div>
                <h3 className="text-xs font-black tracking-[0.25em] text-purple-900 uppercase">
                  Asociación de Scouts de Venezuela
                </h3>
                <p className="text-[11px] font-semibold text-amber-600 uppercase tracking-widest mt-0.5">
                  Dirección de Desarrollo Institucional
                </p>

                <h1 className="text-3xl font-serif font-extrabold text-[#4B2E83] uppercase tracking-wider mt-4">
                  RECONOCIMIENTO DE PARTICIPACIÓN
                </h1>
                <div className="w-40 h-1 bg-gradient-to-r from-amber-400 via-[#4B2E83] to-amber-400 mx-auto mt-2 rounded-full" />
              </div>

              {/* DIPLOMA BODY */}
              <div className="relative z-10 space-y-4 px-10">
                <p className="text-sm text-slate-600 font-serif italic">
                  Se otorga con orgullo el presente reconocimiento institucional al:
                </p>

                <div className="py-2">
                  <h2 className="text-4xl font-extrabold text-[#4B2E83] tracking-tight border-b-2 border-dashed border-amber-400 inline-block px-6 py-1">
                    {report.groupData.groupName}
                  </h2>
                </div>

                <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
                  Distrito Scout: <strong className="text-purple-900">{report.groupData.district}</strong> • Región: <strong className="text-purple-900">{report.groupData.region}</strong>
                </p>

                <p className="text-xs text-slate-700 max-w-2xl mx-auto leading-relaxed font-serif">
                  Por su activa participación y satisfactorio desempeño en la evaluación de Grupo Scout, habiendo alcanzado una puntuación global de{' '}
                  <strong className="text-[#4B2E83] font-sans font-bold">{report.totalPoints} de {report.maxPoints} puntos ({report.percentage.toFixed(1)}%)</strong>.
                </p>
              </div>

              {/* DIPLOMA FOOTER SEAL */}
              <div className="relative z-10 pt-6 pb-2 flex justify-center text-xs">
                <div className="flex flex-col items-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-300 via-amber-400 to-amber-500 border-2 border-amber-600 shadow-md flex items-center justify-center p-1 text-purple-950 font-bold text-[9px] uppercase tracking-tighter text-center">
                    <span>Sello Oficial<br />ASV</span>
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1">Fecha: {report.groupData.date}</span>
                </div>
              </div>
            </>
          )}

        </div>
      </div>

    </div>
  );
};

