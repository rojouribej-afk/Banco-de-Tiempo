const escapeHtml = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const escapeCsv = (value) => {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
};

export const construirHtmlReporte = ({ filtro, resumen, porCategoria, sistema, esWord = false }) => {
  const fecha = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const maxIntercambios = Math.max(1, ...porCategoria.map((c) => Number(c.intercambios) || 0));

  const barrasHtml = porCategoria
    .map((cat) => {
      const pct = Math.round(((Number(cat.intercambios) || 0) / maxIntercambios) * 100);
      return `
        <tr>
          <td style="padding:8px;border:1px solid #CBD5E1;font-weight:bold;">${escapeHtml(cat.categoria)}</td>
          <td style="padding:8px;border:1px solid #CBD5E1;text-align:center;">${cat.intercambios}</td>
          <td style="padding:8px;border:1px solid #CBD5E1;text-align:center;">${cat.horas_intercambiadas} h</td>
          ${
            esWord
              ? ''
              : `<td style="padding:8px;border:1px solid #CBD5E1;width:180px;">
                   <div style="background:#E2E8F0;height:12px;border-radius:6px;overflow:hidden;">
                     <div style="background:#0D253F;height:12px;width:${pct}%;"></div>
                   </div>
                 </td>`
          }
        </tr>
      `;
    })
    .join('');

  const namespace = esWord
    ? 'xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"'
    : '';

  return `<!DOCTYPE html>
  <html ${namespace}>
    <head>
      <meta charset="utf-8" />
      <title>Reporte Banco de Tiempo</title>
    </head>
    <body style="font-family: Arial, sans-serif; color: #0F172A; padding: 28px;">
      <h1 style="color: #A81329; margin-bottom: 4px;">Banco de Tiempo y Talento</h1>
      <p style="color: #475569; margin-top: 0;">
        Reporte de funcionamiento de la aplicación · Filtro: <strong>${escapeHtml(filtro)}</strong> · Generado: ${escapeHtml(fecha)}
      </p>

      <h2 style="color: #0D253F; margin-top: 20px;">Resumen del filtro seleccionado</h2>
      <table style="border-collapse:collapse;width:100%;margin-bottom:16px;">
        <tr>
          <th style="padding:8px;border:1px solid #CBD5E1;background:#F1F5F9;text-align:left;">Intercambios</th>
          <th style="padding:8px;border:1px solid #CBD5E1;background:#F1F5F9;text-align:left;">Créditos / Horas</th>
        </tr>
        <tr>
          <td style="padding:8px;border:1px solid #CBD5E1;font-size:18px;font-weight:bold;">${resumen.total_intercambios}</td>
          <td style="padding:8px;border:1px solid #CBD5E1;font-size:18px;font-weight:bold;">${resumen.creditos_usados}</td>
        </tr>
      </table>

      <h2 style="color: #0D253F;">Estado general del sistema</h2>
      <table style="border-collapse:collapse;width:100%;margin-bottom:16px;">
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Usuarios activos</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.usuarios_activos ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Usuarios suspendidos</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.usuarios_suspendidos ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Servicios activos</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.servicios_activos ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Solicitudes pendientes</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.solicitudes_pendientes ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Intercambios completados</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.intercambios_completados ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Intercambios en revisión</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.intercambios_en_revision ?? 0}</strong></td></tr>
        <tr><td style="padding:7px;border:1px solid #CBD5E1;">Créditos totales en circulación</td><td style="padding:7px;border:1px solid #CBD5E1;"><strong>${sistema?.creditos_circulacion ?? 0}</strong></td></tr>
      </table>

      <h2 style="color: #0D253F;">Actividad por categoría</h2>
      <table style="border-collapse:collapse;width:100%;">
        <tr>
          <th style="padding:8px;border:1px solid #CBD5E1;background:#0D253F;color:#FFFFFF;text-align:left;">Categoría</th>
          <th style="padding:8px;border:1px solid #CBD5E1;background:#0D253F;color:#FFFFFF;">Intercambios</th>
          <th style="padding:8px;border:1px solid #CBD5E1;background:#0D253F;color:#FFFFFF;">Horas</th>
          ${esWord ? '' : '<th style="padding:8px;border:1px solid #CBD5E1;background:#0D253F;color:#FFFFFF;">Gráfica</th>'}
        </tr>
        ${barrasHtml}
      </table>
    </body>
  </html>`;
};

export const construirCsvReporte = ({ filtro, resumen, porCategoria, sistema }) => {
  const fecha = new Date().toISOString().slice(0, 19).replace('T', ' ');
  const lineas = [
    ['Reporte Banco de Tiempo y Talento'],
    ['Filtro', filtro],
    ['Generado', fecha],
    [],
    ['Resumen del filtro', 'Valor'],
    ['Intercambios', resumen.total_intercambios],
    ['Creditos usados', resumen.creditos_usados],
    [],
    ['Estado general del sistema', 'Valor'],
    ['Usuarios activos', sistema?.usuarios_activos ?? 0],
    ['Usuarios suspendidos', sistema?.usuarios_suspendidos ?? 0],
    ['Servicios activos', sistema?.servicios_activos ?? 0],
    ['Solicitudes pendientes', sistema?.solicitudes_pendientes ?? 0],
    ['Intercambios completados', sistema?.intercambios_completados ?? 0],
    ['Intercambios en revision', sistema?.intercambios_en_revision ?? 0],
    ['Creditos en circulacion', sistema?.creditos_circulacion ?? 0],
    [],
    ['Categoria', 'Intercambios', 'Horas intercambiadas'],
    ...porCategoria.map((c) => [c.categoria, c.intercambios, c.horas_intercambiadas]),
  ];

  return '\uFEFF' + lineas.map((cols) => cols.map(escapeCsv).join(',')).join('\r\n');
};