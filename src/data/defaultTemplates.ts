import { ScoutForm } from '../types';

export const defaultScoutForm: ScoutForm = {
  id: 'form-inspeccion-scout-2026',
  title: 'Evaluación e Inspección Anual de Grupo Scout',
  description: 'Formulario de evaluación oficial para medir la gestión institucional, programa de jóvenes, mística y equipamiento del Grupo Scout.',
  createdAt: new Date().toISOString(),
  sections: [
    {
      id: 'sec-1',
      title: '1. Planificación y Programa de Jóvenes',
      description: 'Evaluación del plan anual de grupo, actividades al aire libre y progresión personal.'
    },
    {
      id: 'sec-2',
      title: '2. Uniforme, Mística y Estándares Scouts',
      description: 'Verificación del uso correcto del uniforme, insignias y mística institucional.'
    },
    {
      id: 'sec-3',
      title: '3. Seguridad y Registro Administrativo',
      description: 'Verificación de fechas institucionales, fichas médicas y permisos de acampada.'
    },
    {
      id: 'sec-4',
      title: '4. Evidencia e Inventario de Grupo',
      description: 'Inspección del local scout, banderas, inventarios y fotografías de actividades.'
    }
  ],
  questions: [
    // Section 1 - 3 options
    {
      id: 'q1',
      sectionId: 'sec-1',
      text: '¿El Grupo Scout cuenta con un Plan de Ciclo de Programa o Plan Anual actualizado y ejecutado?',
      type: 'choice_3',
      maxPoints: 10,
      options: [
        { id: 'q1-opt1', label: 'Excelente (Plan documentado y ejecutado a más del 85%)', points: 10 },
        { id: 'q1-opt2', label: 'Aceptable (Plan en desarrollo o ejecutado parcialmente)', points: 5 },
        { id: 'q1-opt3', label: 'Requiere Atención (No se dispone de plan escrito)', points: 0 }
      ]
    },
    {
      id: 'q2',
      sectionId: 'sec-1',
      text: '¿Se realizan actividades al aire libre (excursiones, campamentos) al menos una vez al mes?',
      type: 'choice_3',
      maxPoints: 10,
      options: [
        { id: 'q2-opt1', label: 'Excelente (Frecuencia mensual o superior cumplida)', points: 10 },
        { id: 'q2-opt2', label: 'Aceptable (Realizan actividades cada 2 a 3 meses)', points: 5 },
        { id: 'q2-opt3', label: 'Deficiente (Menos de 2 actividades al año)', points: 0 }
      ]
    },
    {
      id: 'q3',
      sectionId: 'sec-1',
      text: '¿Cómo evalúa el sistema de patrullas / seisenas y la participación activa de los jóvenes?',
      type: 'choice_3',
      maxPoints: 10,
      options: [
        { id: 'q3-opt1', label: 'Excelente (Patrullas autónomas con Consejo de Patrulla)', points: 10 },
        { id: 'q3-opt2', label: 'Aceptable (Funciona con apoyo directo del scouter)', points: 5 },
        { id: 'q3-opt3', label: 'Necesita Mejorar (Poca autonomía de liderazgo juvenil)', points: 0 }
      ]
    },

    // Section 2 - 2 options
    {
      id: 'q4',
      sectionId: 'sec-2',
      text: '¿Los dirigentes y jóvenes portan la Pañoleta de Grupo e Insignias de la Asociación correctamente?',
      type: 'choice_2',
      maxPoints: 10,
      options: [
        { id: 'q4-opt1', label: 'Cumple al 100% (Uniformidad e insignias completas)', points: 10 },
        { id: 'q4-opt2', label: 'No Cumple (Inconsistencias en el uniforme o faltan pañoletas)', points: 0 }
      ]
    },
    {
      id: 'q5',
      sectionId: 'sec-2',
      text: '¿El Grupo posee Bandera Nacional y Bandera Scout de Venezuela en las ceremonias?',
      type: 'choice_2',
      maxPoints: 10,
      options: [
        { id: 'q5-opt1', label: 'Cumple (Dispone de ambas banderas y asta reglamentaria)', points: 10 },
        { id: 'q5-opt2', label: 'No Cumple (Falta alguna bandera o está deteriorada)', points: 0 }
      ]
    },

    // Section 3 - Date & Short text
    {
      id: 'q6',
      sectionId: 'sec-3',
      text: 'Fecha de la última Asamblea Ordinaria de Grupo o Reunión de Consejo:',
      type: 'date',
      maxPoints: 5,
      helpText: 'Indique la fecha en que se realizó el último consejo o asamblea'
    },
    {
      id: 'q7',
      sectionId: 'sec-3',
      text: 'Nombre de la Unidad Scout con mayor rendimiento o mención destacada:',
      type: 'short_text',
      maxPoints: 5,
      helpText: 'Ejemplo: Manada de Lobatos "Seeonee" / Tropa de Scouts "Caribes"'
    },

    // Section 4 - Photo
    {
      id: 'q8',
      sectionId: 'sec-4',
      text: 'Adjunte una fotografía representativa de la formación, actividad o local del Grupo Scout:',
      type: 'photo',
      maxPoints: 10,
      helpText: 'Formatos JPG/PNG (Max 5MB)'
    }
  ]
};
