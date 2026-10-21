'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type Language = 'id' | 'en';

const STORAGE_KEY = 'app-language';

const translations = {
  id: {
    // Header / footer
    appTitle: 'Visualisasi Anatomi Payudara',
    appSubtitle: 'Sistem Visualisasi Medis untuk Prediksi & Analisis Tumor',
    appFullName: 'Sistem Visualisasi Medis Anatomi Payudara',
    loadingSystem: 'Memuat sistem visualisasi...',
    resetView: 'Reset Tampilan',
    version: 'Versi 1.0.0',
    researchPurpose: 'Untuk Tujuan Penelitian & Pendidikan',
    error: 'Error',
    failedLoadScenarios: 'Gagal memuat skenario',
    failedConnect: 'Gagal terhubung ke server',

    // 3D view
    modelTitle: 'Model 3D Anatomi Payudara',
    modelDescription: 'Visualisasi interaktif dengan deteksi tumor',
    zoomIn: 'Perbesar',
    zoomOut: 'Perkecil',
    pan: 'Geser',
    loading3d: 'Memuat Visualisasi 3D...',

    // Control panel
    controlPanel: 'Panel Kontrol',
    controlPanelDesc: 'Pilih skenario atau upload data CSV untuk visualisasi',
    tabScenarios: 'Skenario',
    tabUpload: 'Upload CSV',
    tabManual: 'Manual',
    withTumor: 'Dengan Tumor',
    withoutTumor: 'Tanpa Tumor',
    position: 'Posisi',
    processing: 'Memproses...',
    clickToUpload: 'Klik untuk upload CSV',
    matchFound: 'Kecocokan Ditemukan!',
    noMatch: 'Tidak Cocok',
    predictedScenario: 'Skenario Terprediksi',
    modelConfidence: 'Akurasi Model',
    cannotClassify: 'Model tidak dapat mengklasifikasikan skenario data ini',
    err_upload_failed: 'Gagal mengupload file',
    manualPosition: 'Posisi manual',
    displayMode: 'Mode Tampilan',
    left: 'Kiri',
    right: 'Kanan',
    both: 'Keduanya',
    showTumor: 'Tampilkan Tumor',
    visible: 'Terlihat',
    hidden: 'Tersembunyi',

    // Info panel
    medicalInfo: 'Informasi Medis',
    medicalInfoDesc: 'Detail visualisasi dan status tumor',
    activeScenario: 'Skenario Aktif',
    none: 'Tidak Ada',
    tumorStatus: 'Status Tumor',
    leftBreast: 'Payudara Kiri',
    rightBreast: 'Payudara Kanan',
    bothBreasts: 'Kedua Payudara',
    notVisible: 'Tidak Terlihat',
    manualMode: 'Posisi Manual',
    detected: 'Terdeteksi',
    noTumor: 'Tidak Ada Tumor',
    tumorPosition: 'Posisi Tumor',
    anatomicalLocation: 'Lokasi Anatomi',
    quadrantReference: 'Referensi Kuadran',
    quadrantRight: 'Kanan',
    quadrantUpper: 'Atas',
    quadrantLeft: 'Kiri',
    quadrantLower: 'Bawah',
    quadrantIName: 'Kuadran I (Kanan)',
    quadrantIDesc: 'Area kanan payudara',
    quadrantIIName: 'Kuadran II (Atas)',
    quadrantIIDesc: 'Area atas payudara',
    quadrantIIIName: 'Kuadran III (Kiri)',
    quadrantIIIDesc: 'Area kiri payudara',
    quadrantIVName: 'Kuadran IV (Bawah)',
    quadrantIVDesc: 'Area bawah payudara',
    centerName: 'Posisi Tengah',
    centerDesc: 'Tumor di posisi tengah payudara',

    // Chart
    signalAnalysis: 'Analisis Sinyal',
    noData: 'Tidak ada data untuk ditampilkan',
    uploadToSeeChart: 'Upload CSV untuk melihat visualisasi data',
    dataPoints: 'titik data',
    range: 'Rentang',
    to: 'sampai',
    avg: 'Rata-rata',
    line: 'Garis',
    bar: 'Batang',
    frequencyAxis: 'Frekuensi (GHz)',
    antenna: 'Antena',
    signalDb: 'Sinyal (dB)',

    // API error codes
    err_file_not_found: 'File tidak ditemukan',
    err_unsupported_format: 'Format file tidak didukung. Gunakan .csv, .xlsx, atau .xls',
    err_processing_failed: 'Gagal memproses file',
    err_no_frequency: 'Data Frequency tidak ditemukan',
    err_no_db: 'Data dB tidak ditemukan',
    err_no_rows: 'File CSV tidak memiliki baris data',
  },
  en: {
    appTitle: 'Breast Anatomy Visualization',
    appSubtitle: 'Medical Visualization System for Tumor Prediction & Analysis',
    appFullName: 'Breast Anatomy Medical Visualization System',
    loadingSystem: 'Loading visualization system...',
    resetView: 'Reset View',
    version: 'Version 1.0.0',
    researchPurpose: 'For Research & Educational Purposes',
    error: 'Error',
    failedLoadScenarios: 'Failed to load scenarios',
    failedConnect: 'Failed to connect to server',

    modelTitle: '3D Breast Anatomy Model',
    modelDescription: 'Interactive visualization with tumor detection',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    pan: 'Pan',
    loading3d: 'Loading 3D Visualization...',

    controlPanel: 'Control Panel',
    controlPanelDesc: 'Select a scenario or upload CSV data to visualize',
    tabScenarios: 'Scenarios',
    tabUpload: 'Upload CSV',
    tabManual: 'Manual',
    withTumor: 'With Tumor',
    withoutTumor: 'Without Tumor',
    position: 'Position',
    processing: 'Processing...',
    clickToUpload: 'Click to upload CSV',
    matchFound: 'Match Found!',
    noMatch: 'No Match',
    predictedScenario: 'Predicted Scenario',
    modelConfidence: 'Model Confidence',
    cannotClassify: 'The model could not classify the scenario for this data',
    err_upload_failed: 'Failed to upload file',
    manualPosition: 'Manual position',
    displayMode: 'Display Mode',
    left: 'Left',
    right: 'Right',
    both: 'Both',
    showTumor: 'Show Tumor',
    visible: 'Visible',
    hidden: 'Hidden',

    medicalInfo: 'Medical Information',
    medicalInfoDesc: 'Visualization details and tumor status',
    activeScenario: 'Active Scenario',
    none: 'None',
    tumorStatus: 'Tumor Status',
    leftBreast: 'Left Breast',
    rightBreast: 'Right Breast',
    bothBreasts: 'Both Breasts',
    notVisible: 'Not Visible',
    manualMode: 'Manual Position',
    detected: 'Detected',
    noTumor: 'No Tumor',
    tumorPosition: 'Tumor Position',
    anatomicalLocation: 'Anatomical Location',
    quadrantReference: 'Quadrant Reference',
    quadrantRight: 'Right',
    quadrantUpper: 'Upper',
    quadrantLeft: 'Left',
    quadrantLower: 'Lower',
    quadrantIName: 'Quadrant I (Right)',
    quadrantIDesc: 'Right area of the breast',
    quadrantIIName: 'Quadrant II (Upper)',
    quadrantIIDesc: 'Upper area of the breast',
    quadrantIIIName: 'Quadrant III (Left)',
    quadrantIIIDesc: 'Left area of the breast',
    quadrantIVName: 'Quadrant IV (Lower)',
    quadrantIVDesc: 'Lower area of the breast',
    centerName: 'Center Position',
    centerDesc: 'Tumor at the center of the breast',

    signalAnalysis: 'Signal Analysis',
    noData: 'No data to display',
    uploadToSeeChart: 'Upload a CSV to see the data visualization',
    dataPoints: 'data points',
    range: 'Range',
    to: 'to',
    avg: 'Avg',
    line: 'Line',
    bar: 'Bar',
    frequencyAxis: 'Frequency (GHz)',
    antenna: 'Antenna',
    signalDb: 'Signal (dB)',

    err_file_not_found: 'File not found',
    err_unsupported_format: 'Unsupported file format. Use .csv, .xlsx, or .xls',
    err_processing_failed: 'Failed to process file',
    err_no_frequency: 'Frequency data not found',
    err_no_db: 'dB data not found',
    err_no_rows: 'CSV file has no data rows',
  },
} as const;

export type TranslationKey = keyof typeof translations.id;

// Scenario names/descriptions are stored in Indonesian in the database;
// translate them on the client by scenario.name.
const scenarioText: Record<string, Record<Language, { name: string; description: string }>> = {
  tanpa_tumor: {
    id: { name: 'Tanpa Tumor', description: 'Baseline - model payudara tanpa tumor' },
    en: { name: 'Without Tumor', description: 'Baseline - breast model without tumor' },
  },
  dengan_tumor: {
    id: { name: 'Dengan Tumor', description: 'Tumor di posisi tengah payudara' },
    en: { name: 'With Tumor', description: 'Tumor at the center of the breast' },
  },
  kuadran_I: {
    id: { name: 'Kuadran I', description: 'Tumor di Kuadran I - Area kanan' },
    en: { name: 'Quadrant I', description: 'Tumor in Quadrant I - Right area' },
  },
  kuadran_II: {
    id: { name: 'Kuadran II', description: 'Tumor di Kuadran II - Area atas' },
    en: { name: 'Quadrant II', description: 'Tumor in Quadrant II - Upper area' },
  },
  kuadran_III: {
    id: { name: 'Kuadran III', description: 'Tumor di Kuadran III - Area kiri' },
    en: { name: 'Quadrant III', description: 'Tumor in Quadrant III - Left area' },
  },
  kuadran_IV: {
    id: { name: 'Kuadran IV', description: 'Tumor di Kuadran IV - Area bawah' },
    en: { name: 'Quadrant IV', description: 'Tumor in Quadrant IV - Lower area' },
  },
  kuadran_I_II: {
    id: { name: 'Kuadran I & II', description: 'Tumor di Kuadran I dan II - Area kanan atas (2 tumor)' },
    en: { name: 'Quadrant I & II', description: 'Tumors in Quadrants I and II - Upper right area (2 tumors)' },
  },
  kuadran_I_III: {
    id: { name: 'Kuadran I & III', description: 'Tumor di Kuadran I dan III - Area kanan dan kiri (2 tumor)' },
    en: { name: 'Quadrant I & III', description: 'Tumors in Quadrants I and III - Right and left areas (2 tumors)' },
  },
  kuadran_I_IV: {
    id: { name: 'Kuadran I & IV', description: 'Tumor di Kuadran I dan IV - Area kanan bawah (2 tumor)' },
    en: { name: 'Quadrant I & IV', description: 'Tumors in Quadrants I and IV - Lower right area (2 tumors)' },
  },
  kuadran_II_III: {
    id: { name: 'Kuadran II & III', description: 'Tumor di Kuadran II dan III - Area kiri atas (2 tumor)' },
    en: { name: 'Quadrant II & III', description: 'Tumors in Quadrants II and III - Upper left area (2 tumors)' },
  },
  kuadran_II_IV: {
    id: { name: 'Kuadran II & IV', description: 'Tumor di Kuadran II dan IV - Area atas dan bawah (2 tumor)' },
    en: { name: 'Quadrant II & IV', description: 'Tumors in Quadrants II and IV - Upper and lower areas (2 tumors)' },
  },
  kuadran_III_IV: {
    id: { name: 'Kuadran III & IV', description: 'Tumor di Kuadran III dan IV - Area kiri bawah (2 tumor)' },
    en: { name: 'Quadrant III & IV', description: 'Tumors in Quadrants III and IV - Lower left area (2 tumors)' },
  },
};

interface ScenarioLike {
  name: string;
  displayName: string;
  description: string;
}

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
  scenarioName: (scenario: ScenarioLike) => string;
  scenarioDescription: (scenario: ScenarioLike) => string;
  // Translate an API error code, falling back to the raw message
  apiError: (code?: string, fallback?: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>('id');

  // Restore saved language
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'id' || saved === 'en') setLanguageState(saved);
    } catch {
      // localStorage unavailable
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // localStorage unavailable
    }
  }, []);

  const t = useCallback((key: TranslationKey) => translations[language][key], [language]);

  const scenarioName = useCallback(
    (scenario: ScenarioLike) => scenarioText[scenario.name]?.[language].name ?? scenario.displayName,
    [language]
  );

  const scenarioDescription = useCallback(
    (scenario: ScenarioLike) => scenarioText[scenario.name]?.[language].description ?? scenario.description,
    [language]
  );

  const apiError = useCallback(
    (code?: string, fallback?: string) => {
      const key = `err_${code}` as TranslationKey;
      if (code && key in translations[language]) return translations[language][key];
      return fallback ?? translations[language].err_processing_failed;
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, scenarioName, scenarioDescription, apiError }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
