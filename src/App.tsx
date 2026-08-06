import React, { useState, useEffect } from 'react';
import { AppView, ScoutForm, GroupMetadata, EvaluationReport, CertificateTemplateConfig } from './types';
import { defaultScoutForm } from './data/defaultTemplates';
import { defaultCertificateTemplate } from './data/defaultCertificateTemplate';
import { Navbar } from './components/Navbar';
import { GroupMetadataForm } from './components/GroupMetadataForm';
import { FormFiller } from './components/FormFiller';
import { FormBuilder } from './components/FormBuilder';
import { ResultsDashboard } from './components/ResultsDashboard';
import { CertificateDiploma } from './components/CertificateDiploma';
import { CertificateDesigner } from './components/CertificateDesigner';
import { ReportHistory } from './components/ReportHistory';
import { SuperadminLoginModal } from './components/SuperadminLoginModal';
import { ShieldAlert, Lock } from 'lucide-react';
import { 
  subscribeToReports, 
  saveReportToFirestore, 
  deleteReportFromFirestore,
  subscribeToActiveForm,
  saveFormToFirestore,
  subscribeToCertificateTemplate,
  saveCertificateTemplateToFirestore
} from './lib/firebase';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('fill');
  const [fillStep, setFillStep] = useState<1 | 2>(1);

  // Superadmin auth state
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);
  const [isSuperAdminModalOpen, setIsSuperAdminModalOpen] = useState<boolean>(false);
  const [pendingView, setPendingView] = useState<AppView | null>(null);

  // Active form state loaded from localStorage & synced with Firestore
  const [form, setForm] = useState<ScoutForm>(() => {
    try {
      const saved = localStorage.getItem('senda_scout_form');
      return saved ? JSON.parse(saved) : defaultScoutForm;
    } catch (e) {
      return defaultScoutForm;
    }
  });

  // Certificate template config state loaded from localStorage & synced with Firestore
  const [certificateTemplate, setCertificateTemplate] = useState<CertificateTemplateConfig>(() => {
    try {
      const saved = localStorage.getItem('senda_certificate_template');
      return saved ? JSON.parse(saved) : defaultCertificateTemplate;
    } catch (e) {
      return defaultCertificateTemplate;
    }
  });

  // Reports state loaded from localStorage & synced with Firestore
  const [activeReport, setActiveReport] = useState<EvaluationReport | null>(null);
  const [reportHistory, setReportHistory] = useState<EvaluationReport[]>(() => {
    try {
      const saved = localStorage.getItem('senda_report_history');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });

  // -------------------------------------------------------------
  // Real-time Firebase Firestore Sync for Multidevice usage
  // -------------------------------------------------------------
  useEffect(() => {
    // 1. Subscribe to reports from Firestore
    const unsubReports = subscribeToReports((cloudReports) => {
      if (cloudReports && cloudReports.length > 0) {
        setReportHistory(cloudReports);
        try {
          localStorage.setItem('senda_report_history', JSON.stringify(cloudReports));
        } catch (e) {
          console.error('Error caching cloud reports:', e);
        }
      }
    });

    // 2. Subscribe to active form from Firestore
    const unsubForm = subscribeToActiveForm((cloudForm) => {
      if (cloudForm && cloudForm.id) {
        setForm(cloudForm);
        try {
          localStorage.setItem('senda_scout_form', JSON.stringify(cloudForm));
        } catch (e) {
          console.error('Error caching cloud form:', e);
        }
      }
    });

    // 3. Subscribe to certificate template from Firestore
    const unsubCert = subscribeToCertificateTemplate((cloudCert) => {
      if (cloudCert && cloudCert.fields) {
        setCertificateTemplate(cloudCert);
        try {
          localStorage.setItem('senda_certificate_template', JSON.stringify(cloudCert));
        } catch (e) {
          console.error('Error caching cloud certificate config:', e);
        }
      }
    });

    return () => {
      unsubReports();
      unsubForm();
      unsubCert();
    };
  }, []);

  const handleSaveCertificateTemplate = (newConfig: CertificateTemplateConfig) => {
    setCertificateTemplate(newConfig);
    try {
      localStorage.setItem('senda_certificate_template', JSON.stringify(newConfig));
    } catch (e) {
      console.error('Error saving certificate template to localStorage:', e);
    }
    // Save to Firestore for multidevice access
    saveCertificateTemplateToFirestore(newConfig);
  };

  // Group metadata state
  const [metadata, setMetadata] = useState<GroupMetadata>({
    groupName: '',
    district: '',
    region: '',
    groupChief: '',
    date: new Date().toISOString().split('T')[0]
  });

  // Navigation Guard for Superadmin Views
  const handleViewChange = (view: AppView) => {
    if ((view === 'builder' || view === 'reports' || view === 'certificate_designer') && !isSuperAdmin) {
      setPendingView(view);
      setIsSuperAdminModalOpen(true);
      return;
    }

    if (view === 'fill' && !activeReport) {
      setFillStep(1);
    }
    setCurrentView(view);
  };

  const handleSuperadminLoginSuccess = () => {
    setIsSuperAdmin(true);
    setIsSuperAdminModalOpen(false);
    if (pendingView) {
      setCurrentView(pendingView);
      setPendingView(null);
    }
  };

  const handleLogoutSuperadmin = () => {
    setIsSuperAdmin(false);
    if (currentView === 'builder' || currentView === 'reports' || currentView === 'certificate_designer') {
      setCurrentView('fill');
    }
  };

  // Handlers with Firestore integration
  const handleCompleteEvaluation = (report: EvaluationReport) => {
    setActiveReport(report);
    setReportHistory((prev) => {
      const updated = [report, ...prev.filter((r) => r.id !== report.id)];
      try {
        localStorage.setItem('senda_report_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Error saving report history to localStorage:', e);
      }
      return updated;
    });

    // Save report to Firestore for real-time multidevice sync
    saveReportToFirestore(report);

    setCurrentView('results');
  };

  const handleSaveCustomForm = (newForm: ScoutForm) => {
    setForm(newForm);
    try {
      localStorage.setItem('senda_scout_form', JSON.stringify(newForm));
    } catch (e) {
      console.error('Error saving custom form to localStorage:', e);
    }

    // Save form to Firestore for real-time multidevice sync
    saveFormToFirestore(newForm);

    setCurrentView('fill');
    setFillStep(1);
  };

  const handleSelectHistoricalReport = (report: EvaluationReport) => {
    setActiveReport(report);
    setCurrentView('results');
  };

  const handleDeleteReport = (reportId: string) => {
    setReportHistory((prev) => {
      const updated = prev.filter((r) => r.id !== reportId);
      try {
        localStorage.setItem('senda_report_history', JSON.stringify(updated));
      } catch (e) {
        console.error('Error updating report history in localStorage:', e);
      }
      return updated;
    });

    // Delete from Firestore
    deleteReportFromFirestore(reportId);

    if (activeReport?.id === reportId) {
      setActiveReport(null);
    }
  };

  const handleStartNewEvaluation = () => {
    setActiveReport(null);
    setFillStep(1);
    setCurrentView('fill');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 selection:bg-purple-200">
      
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onViewChange={handleViewChange}
        hasActiveReport={!!activeReport}
        groupName={metadata.groupName}
        isSuperAdmin={isSuperAdmin}
        onOpenSuperAdminModal={() => {
          setPendingView(null);
          setIsSuperAdminModalOpen(true);
        }}
        onLogoutSuperAdmin={handleLogoutSuperadmin}
      />

      {/* Main View Container */}
      <main className="flex-1 pb-16">
        {currentView === 'fill' && (
          <>
            {fillStep === 1 ? (
              <GroupMetadataForm
                metadata={metadata}
                onChange={setMetadata}
                onNext={() => setFillStep(2)}
              />
            ) : (
              <FormFiller
                form={form}
                metadata={metadata}
                onEditMetadata={() => setFillStep(1)}
                onComplete={handleCompleteEvaluation}
              />
            )}
          </>
        )}

        {currentView === 'builder' && (
          isSuperAdmin ? (
            <FormBuilder
              initialForm={form}
              onSaveForm={handleSaveCustomForm}
              onCancel={() => setCurrentView('fill')}
            />
          ) : (
            <RestrictedAccessCard onOpenLogin={() => setIsSuperAdminModalOpen(true)} viewName="Crear Formulario" />
          )
        )}

        {currentView === 'results' && activeReport && (
          <ResultsDashboard
            report={activeReport}
            form={form}
            onGoToCertificate={() => setCurrentView('certificate')}
          />
        )}

        {currentView === 'certificate' && activeReport && (
          <CertificateDiploma
            report={activeReport}
            onBack={() => setCurrentView('results')}
            certificateTemplate={certificateTemplate}
          />
        )}

        {currentView === 'certificate_designer' && (
          isSuperAdmin ? (
            <CertificateDesigner
              initialConfig={certificateTemplate}
              onSaveConfig={handleSaveCertificateTemplate}
              onCancel={() => setCurrentView('fill')}
            />
          ) : (
            <RestrictedAccessCard onOpenLogin={() => setIsSuperAdminModalOpen(true)} viewName="Diseño de Reconocimiento" />
          )
        )}

        {currentView === 'reports' && (
          isSuperAdmin ? (
            <ReportHistory
              reports={reportHistory}
              onSelectReport={handleSelectHistoricalReport}
              onNewEvaluation={handleStartNewEvaluation}
              onDeleteReport={handleDeleteReport}
              form={form}
            />
          ) : (
            <RestrictedAccessCard onOpenLogin={() => setIsSuperAdminModalOpen(true)} viewName="Historial de Reportes" />
          )
        )}
      </main>

      {/* Superadmin Login Modal */}
      <SuperadminLoginModal
        isOpen={isSuperAdminModalOpen}
        onClose={() => {
          setIsSuperAdminModalOpen(false);
          setPendingView(null);
        }}
        onLoginSuccess={handleSuperadminLoginSuccess}
      />

      {/* Footer */}
      <footer className="bg-[#3B0764] text-purple-200 py-6 border-t border-purple-900 text-xs">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <p>© 2026 SENDA - Nivel Grupo • Asociación de Scouts de Venezuela</p>
          <p className="text-amber-300 font-semibold">
            Destino Oficial: operaciones@scouts.org.ve
          </p>
        </div>
      </footer>

    </div>
  );
}

// Fallback card when restricted route is accessed directly without auth
function RestrictedAccessCard({ onOpenLogin, viewName }: { onOpenLogin: () => void; viewName: string }) {
  return (
    <div className="max-w-md mx-auto my-12 p-8 bg-white rounded-2xl shadow-xl border border-purple-100 text-center space-y-4">
      <div className="w-16 h-16 bg-purple-100 text-[#4B2E83] rounded-2xl flex items-center justify-center mx-auto shadow-sm">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h3 className="text-xl font-bold text-slate-900">Acceso Restringido</h3>
      <p className="text-sm text-slate-600">
        La sección <strong className="text-purple-900">{viewName}</strong> requiere permisos de Superadmin (Dirección de Desarrollo Institucional).
      </p>
      <button
        onClick={onOpenLogin}
        className="w-full py-3 px-4 bg-[#4B2E83] hover:bg-[#3B0764] text-white font-bold rounded-xl shadow transition-all flex items-center justify-center space-x-2"
      >
        <Lock className="w-4 h-4 text-amber-300" />
        <span>Ingresar Clave Superadmin</span>
      </button>
    </div>
  );
}
