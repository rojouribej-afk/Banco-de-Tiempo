import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Platform,
} from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { COLORS } from './theme';

const INITIAL_REPORTS = [
  {
    id: 'exchanges',
    title: 'Intercambios del mes',
    category: 'Intercambios',
    period: 'Septiembre',
    summary: '126 intercambios completados durante el periodo.',
  },
  {
    id: 'credits',
    title: 'Uso de créditos',
    category: 'Créditos',
    period: 'Septiembre',
    summary: 'Se utilizaron 210 créditos en servicios e intercambios.',
  },
  {
    id: 'users',
    title: 'Actividad de usuarios',
    category: 'Usuarios',
    period: 'Últimos 30 días',
    summary: '48 usuarios participaron en la plataforma.',
  },
];

const SYSTEM_STATS = [
  { value: '48', label: 'Usuarios registrados' },
  { value: '126', label: 'Intercambios realizados' },
  { value: '210', label: 'Créditos utilizados' },
  { value: '3', label: 'Reportes del sistema' },
];

export const AdminReportsScreen = () => {
  const [reports, setReports] = useState(INITIAL_REPORTS);
  const report = reports[0];
  const [saveMessage, setSaveMessage] = useState('');
  const [pdfMessage, setPdfMessage] = useState('');

  const updateReport = (field, value) => {
    setReports((currentReports) => currentReports.map((item, index) => (
      index === 0 ? { ...item, [field]: value } : item
    )));
    setSaveMessage('');
  };

  const saveReport = () => {
    if (!report.title.trim() || !report.summary.trim()) {
      setSaveMessage('El título y el resumen son obligatorios.');
      return;
    }

    setReports((currentReports) => currentReports.map((item, index) => (
      index === 0
        ? {
          ...item,
          title: item.title.trim(),
          category: item.category.trim(),
          period: item.period.trim(),
          summary: item.summary.trim(),
        }
        : item
    )));
    setSaveMessage('Los cambios del reporte se guardaron.');
  };

  const downloadReport = async () => {
    setPdfMessage('');
    const escapeHtml = (value) => value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
    const html = `
      <html>
        <head><meta name="viewport" content="width=device-width, initial-scale=1" /></head>
        <body style="font-family: Arial, sans-serif; color: #0F172A; padding: 32px;">
          <h1 style="color: #A81329;">Reporte del sistema</h1>
          ${reports.map((item) => `
            <section style="margin-bottom: 24px;">
              <h2>${escapeHtml(item.title)}</h2>
              <p><strong>Categoría:</strong> ${escapeHtml(item.category)}</p>
              <p><strong>Periodo:</strong> ${escapeHtml(item.period)}</p>
              <p>${escapeHtml(item.summary)}</p>
            </section>
          `).join('')}
          <hr />
          <h2>Estadísticas del sistema</h2>
          <ul>${SYSTEM_STATS.map(({ value, label }) => `<li><strong>${value}</strong> — ${label}</li>`).join('')}</ul>
        </body>
      </html>
    `;

    try {
      const { uri } = await Print.printToFileAsync({ html });
      if (Platform.OS !== 'web') {
        const sharingAvailable = await Sharing.isAvailableAsync();
        if (!sharingAvailable) {
          setPdfMessage(`El PDF se generó, pero no está disponible compartirlo desde este dispositivo: ${uri}`);
          return;
        }
        await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: '.pdf' });
      }
      setPdfMessage('Se generó el PDF. En el diálogo de impresión puedes guardarlo o descargarlo.');
    } catch (error) {
      setPdfMessage(`No se pudo generar el PDF: ${error.message}`);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.headerAdmin}>
        <Text style={styles.headerTitle}>Datos y reportes</Text>
      </View>

      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Editar reporte</Text>
        <Text style={styles.helperText}>El formulario permanece visible; no necesitas seleccionar un reporte.</Text>

        <View style={styles.editor}>
          <Text style={styles.label}>Título</Text>
          <TextInput
            style={styles.input}
            value={report.title}
            onChangeText={(value) => updateReport('title', value)}
            accessibilityLabel="Título del reporte"
          />

          <Text style={styles.label}>Categoría</Text>
          <TextInput
            style={styles.input}
            value={report.category}
            onChangeText={(value) => updateReport('category', value)}
            accessibilityLabel="Categoría del reporte"
          />

          <Text style={styles.label}>Periodo</Text>
          <TextInput
            style={styles.input}
            value={report.period}
            onChangeText={(value) => updateReport('period', value)}
            accessibilityLabel="Periodo del reporte"
          />

          <Text style={styles.label}>Resumen</Text>
          <TextInput
            style={[styles.input, styles.summaryInput]}
            value={report.summary}
            onChangeText={(value) => updateReport('summary', value)}
            multiline
            textAlignVertical="top"
            accessibilityLabel="Resumen del reporte"
          />

          <TouchableOpacity style={styles.btnPrimaryAdmin} onPress={saveReport}>
            <Text style={styles.btnPrimaryText}>Guardar cambios</Text>
          </TouchableOpacity>
          {!!saveMessage && (
            <Text style={saveMessage.startsWith('Los cambios') ? styles.successMessage : styles.validationMessage}>
              {saveMessage}
            </Text>
          )}
        </View>

        <Text style={styles.reportsTitle}>Reportes del sistema</Text>
        {reports.map((item) => (
          <View key={item.id} style={styles.reportPreview}>
            <Text style={styles.previewTitle}>{item.title}</Text>
            <Text style={styles.reportMetadata}>{item.category} · {item.period}</Text>
            <Text style={styles.reportSummary}>{item.summary}</Text>
          </View>
        ))}

        <TouchableOpacity style={styles.btnDownload} onPress={downloadReport}>
          <Text style={styles.btnDownloadText}>Descargar reporte en PDF</Text>
        </TouchableOpacity>
        {!!pdfMessage && <Text style={styles.pdfMessage}>{pdfMessage}</Text>}

        <TouchableOpacity style={styles.btnOutlineAdmin}>
          <Text style={styles.btnOutlineAdminText}>Panel de administración</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.btnOutlineAdmin}>
          <Text style={styles.btnOutlineAdminText}>Gestión de categorías</Text>
        </TouchableOpacity>

        <Text style={styles.statsTitle}>Estadísticas del sistema</Text>
        <View style={styles.statsGrid}>
          {SYSTEM_STATS.map((stat) => (
            <View key={stat.label} style={styles.statCard}>
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.white },
  headerAdmin: { backgroundColor: COLORS.wine, paddingVertical: 18, alignItems: 'center' },
  headerTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  container: { padding: 20 },
  sectionTitle: { color: COLORS.navy, fontSize: 18, fontWeight: '800', marginBottom: 4 },
  helperText: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, marginBottom: 14 },
  editor: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 14 },
  label: { color: COLORS.textMuted, fontSize: 12, fontWeight: '600', marginTop: 10, marginBottom: 5 },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 8, paddingHorizontal: 11, paddingVertical: 9, color: COLORS.textDark, fontSize: 13 },
  summaryInput: { minHeight: 80 },
  btnPrimaryAdmin: { backgroundColor: COLORS.wine, paddingVertical: 12, paddingHorizontal: 10, borderRadius: 8, alignItems: 'center', marginTop: 14 },
  btnPrimaryText: { color: COLORS.white, fontSize: 13, fontWeight: '700', textAlign: 'center' },
  reportsTitle: { color: COLORS.navy, fontSize: 16, fontWeight: '800', marginTop: 20, marginBottom: 8 },
  reportPreview: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 9, padding: 14, marginTop: 14 },
  previewTitle: { color: COLORS.textDark, fontSize: 14, fontWeight: '700' },
  reportMetadata: { color: COLORS.textMuted, fontSize: 11, marginTop: 4 },
  reportSummary: { color: COLORS.textMuted, fontSize: 12, lineHeight: 18, marginTop: 8 },
  btnDownload: { backgroundColor: COLORS.navy, paddingVertical: 12, borderRadius: 8, alignItems: 'center', marginTop: 12 },
  btnDownloadText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  pdfMessage: { color: COLORS.textMuted, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 8 },
  btnOutlineAdmin: { borderWidth: 1.5, borderColor: COLORS.navy, paddingVertical: 11, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnOutlineAdminText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  statsTitle: { color: COLORS.navy, fontSize: 18, fontWeight: '800', marginTop: 24, marginBottom: 12 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  statCard: { width: '48%', flexGrow: 1, minHeight: 86, backgroundColor: COLORS.cardBg, borderRadius: 9, padding: 13, justifyContent: 'center' },
  statValue: { color: COLORS.wine, fontSize: 22, fontWeight: '800' },
  statLabel: { color: COLORS.textMuted, fontSize: 11, fontWeight: '600', marginTop: 4 },
  successMessage: { color: '#166534', fontSize: 12, textAlign: 'center', marginTop: 10 },
  validationMessage: { color: COLORS.wine, fontSize: 12, textAlign: 'center', marginTop: 10 },
});
