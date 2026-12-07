import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system/legacy';
import { construirCsvReporte, construirHtmlReporte } from './reportBuilder';

export const exportarReporte = async ({ formato, filtro, resumen, porCategoria, sistema }) => {
  if (formato === 'PDF') {
    const html = construirHtmlReporte({ filtro, resumen, porCategoria, sistema, esWord: false });
    const { uri } = await Print.printToFileAsync({ html });
    const disponible = await Sharing.isAvailableAsync();
    if (!disponible) {
      return `PDF generado en: ${uri}`;
    }
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: '.pdf' });
    return 'Reporte PDF generado correctamente.';
  }

  const esExcel = formato === 'Excel';
  const extension = esExcel ? 'csv' : 'doc';
  const mimeType = esExcel ? 'text/csv' : 'application/msword';
  const contenido = esExcel
    ? construirCsvReporte({ filtro, resumen, porCategoria, sistema })
    : construirHtmlReporte({ filtro, resumen, porCategoria, sistema, esWord: true });

  const ruta = `${FileSystem.cacheDirectory}reporte_banco_tiempo_${Date.now()}.${extension}`;
  await FileSystem.writeAsStringAsync(ruta, contenido, {
    encoding: FileSystem.EncodingType.UTF8,
  });

  const disponible = await Sharing.isAvailableAsync();
  if (!disponible) {
    return `Archivo ${formato} guardado en: ${ruta}`;
  }
  await Sharing.shareAsync(ruta, { mimeType });
  return `Reporte en ${formato} generado correctamente.`;
};