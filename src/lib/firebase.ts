import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  query 
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { EvaluationReport, ScoutForm, CertificateTemplateConfig } from '../types';

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize Firestore database with databaseId if provided
export const db = firebaseConfig.firestoreDatabaseId 
  ? getFirestore(app, firebaseConfig.firestoreDatabaseId)
  : getFirestore(app);

// Firestore Collection Names
const REPORTS_COLLECTION = 'reports';
const FORMS_COLLECTION = 'forms';
const CERTIFICATES_COLLECTION = 'certificate_configs';

// Helper to sanitize data for Firestore (remove undefined values)
function sanitizeForFirestore(obj: any): any {
  return JSON.parse(JSON.stringify(obj));
}

// -------------------------------------------------------------
// 1. REPORTS SYNC (Multidevice history)
// -------------------------------------------------------------
export function subscribeToReports(
  onUpdate: (reports: EvaluationReport[]) => void
): () => void {
  try {
    const q = query(collection(db, REPORTS_COLLECTION));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const reports: EvaluationReport[] = [];
        snapshot.forEach((docSnap) => {
          if (docSnap.exists()) {
            reports.push(docSnap.data() as EvaluationReport);
          }
        });
        // Sort newest first based on date or completedAt
        reports.sort((a, b) => {
          const timeA = new Date(a.completedAt || a.groupData?.date || 0).getTime();
          const timeB = new Date(b.completedAt || b.groupData?.date || 0).getTime();
          return timeB - timeA;
        });
        onUpdate(reports);
      },
      (error) => {
        console.warn('Firestore reports subscription notice:', error?.message || error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Could not set up Firestore reports listener:', err);
    return () => {};
  }
}

export async function saveReportToFirestore(report: EvaluationReport): Promise<void> {
  try {
    const docRef = doc(db, REPORTS_COLLECTION, report.id);
    const sanitized = sanitizeForFirestore({
      ...report,
      submittedAt: new Date().toISOString()
    });
    await setDoc(docRef, sanitized);
  } catch (err) {
    console.error('Error saving report to Firestore:', err);
  }
}

export async function deleteReportFromFirestore(reportId: string): Promise<void> {
  try {
    const docRef = doc(db, REPORTS_COLLECTION, reportId);
    await deleteDoc(docRef);
  } catch (err) {
    console.error('Error deleting report from Firestore:', err);
  }
}

// -------------------------------------------------------------
// 2. ACTIVE FORM SYNC (Multidevice custom form builder)
// -------------------------------------------------------------
export function subscribeToActiveForm(
  onUpdate: (form: ScoutForm) => void
): () => void {
  try {
    const docRef = doc(db, FORMS_COLLECTION, 'active_form');
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as ScoutForm);
        }
      },
      (error) => {
        console.warn('Firestore form subscription notice:', error?.message || error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Could not set up Firestore form listener:', err);
    return () => {};
  }
}

export async function saveFormToFirestore(form: ScoutForm): Promise<void> {
  try {
    const docRef = doc(db, FORMS_COLLECTION, 'active_form');
    const sanitized = sanitizeForFirestore({
      ...form,
      updatedAt: new Date().toISOString()
    });
    await setDoc(docRef, sanitized);
  } catch (err) {
    console.error('Error saving form to Firestore:', err);
  }
}

// -------------------------------------------------------------
// 3. CERTIFICATE TEMPLATE SYNC (Multidevice diploma config)
// -------------------------------------------------------------
export function subscribeToCertificateTemplate(
  onUpdate: (config: CertificateTemplateConfig) => void
): () => void {
  try {
    const docRef = doc(db, CERTIFICATES_COLLECTION, 'active_config');
    const unsubscribe = onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          onUpdate(docSnap.data() as CertificateTemplateConfig);
        }
      },
      (error) => {
        console.warn('Firestore certificate subscription notice:', error?.message || error);
      }
    );
    return unsubscribe;
  } catch (err) {
    console.warn('Could not set up Firestore certificate listener:', err);
    return () => {};
  }
}

export async function saveCertificateTemplateToFirestore(
  config: CertificateTemplateConfig
): Promise<void> {
  try {
    const docRef = doc(db, CERTIFICATES_COLLECTION, 'active_config');
    const sanitized = sanitizeForFirestore({
      ...config,
      updatedAt: new Date().toISOString()
    });
    await setDoc(docRef, sanitized);
  } catch (err) {
    console.error('Error saving certificate template to Firestore:', err);
  }
}
