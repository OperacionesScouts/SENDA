import { CertificateTemplateConfig } from '../types';

export const defaultCertificateTemplate: CertificateTemplateConfig = {
  backgroundImageUrl: '',
  fields: {
    groupName: {
      x: 50,
      y: 42,
      fontSize: 32,
      color: '#4B2E83',
      fontWeight: 'extrabold',
      textAlign: 'center',
      visible: true
    },
    score: {
      x: 50,
      y: 58,
      fontSize: 16,
      color: '#1E1B4B',
      fontWeight: 'bold',
      textAlign: 'center',
      visible: true,
      prefix: ''
    },
    date: {
      x: 50,
      y: 84,
      fontSize: 13,
      color: '#475569',
      fontWeight: 'bold',
      textAlign: 'center',
      visible: true,
      prefix: 'Fecha: '
    }
  }
};
