import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const format = (searchParams.get('format') || 'json').toLowerCase();

    const db = await getDb();
    const rows = await db.all('SELECT * FROM weather_queries ORDER BY created_at DESC');

    const formattedRows = rows.map(row => ({
      ...row,
      temperature_data: row.temperature_data ? JSON.parse(row.temperature_data) : null
    }));

    if (format === 'csv') {
      // Build CSV
      const headers = ['ID', 'Location Name', 'Latitude', 'Longitude', 'Start Date', 'End Date', 'User Notes', 'Created At', 'Temperature Details'];
      const csvLines = [headers.join(',')];

      formattedRows.forEach(row => {
        const tempDetails = row.temperature_data
          ? row.temperature_data.isRange
            ? `Range: ${row.temperature_data.rangeHistory?.length || 0} days`
            : `Current: ${row.temperature_data.current?.temp}°C`
          : 'N/A';

        const line = [
          row.id,
          `"${(row.location_name || '').replace(/"/g, '""')}"`,
          row.latitude,
          row.longitude,
          row.start_date || 'N/A',
          row.end_date || 'N/A',
          `"${(row.user_notes || '').replace(/"/g, '""')}"`,
          row.created_at,
          `"${tempDetails}"`
        ];
        csvLines.push(line.join(','));
      });

      const csvContent = csvLines.join('\n');
      return new Response(csvContent, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="weather_history.csv"',
        },
      });
    }

    if (format === 'xml') {
      // Build XML
      let xmlContent = '<?xml version="1.0" encoding="UTF-8"?>\n<weather_history>\n';
      
      formattedRows.forEach(row => {
        xmlContent += '  <record>\n';
        xmlContent += `    <id>${row.id}</id>\n`;
        xmlContent += `    <location_name>${escapeXml(row.location_name)}</location_name>\n`;
        xmlContent += `    <latitude>${row.latitude}</latitude>\n`;
        xmlContent += `    <longitude>${row.longitude}</longitude>\n`;
        xmlContent += `    <start_date>${row.start_date || ''}</start_date>\n`;
        xmlContent += `    <end_date>${row.end_date || ''}</end_date>\n`;
        xmlContent += `    <user_notes>${escapeXml(row.user_notes)}</user_notes>\n`;
        xmlContent += `    <created_at>${row.created_at}</created_at>\n`;
        
        if (row.temperature_data) {
          xmlContent += '    <temperature_details>\n';
          if (row.temperature_data.isRange) {
            xmlContent += `      <type>range</type>\n`;
            xmlContent += `      <start_date>${row.temperature_data.startDate}</start_date>\n`;
            xmlContent += `      <end_date>${row.temperature_data.endDate}</end_date>\n`;
            xmlContent += `      <days_count>${row.temperature_data.rangeHistory?.length || 0}</days_count>\n`;
          } else {
            xmlContent += `      <type>current</type>\n`;
            xmlContent += `      <current_temp>${row.temperature_data.current?.temp}°C</current_temp>\n`;
            xmlContent += `      <feels_like>${row.temperature_data.current?.feels_like}°C</feels_like>\n`;
            xmlContent += `      <humidity>${row.temperature_data.current?.humidity}%</humidity>\n`;
            xmlContent += `      <wind_speed>${row.temperature_data.current?.wind_speed} km/h</wind_speed>\n`;
          }
          xmlContent += '    </temperature_details>\n';
        }
        
        xmlContent += '  </record>\n';
      });

      xmlContent += '</weather_history>';
      return new Response(xmlContent, {
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Content-Disposition': 'attachment; filename="weather_history.xml"',
        },
      });
    }

    if (format === 'markdown') {
      // Build Markdown Table
      let mdContent = '# Weather Queries History Log\n\n';
      mdContent += '| ID | Location | Coordinates | Date Range | User Notes | Logged At | Temp / Summary |\n';
      mdContent += '|---|---|---|---|---|---|---|\n';

      formattedRows.forEach(row => {
        const coords = `${row.latitude.toFixed(4)}, ${row.longitude.toFixed(4)}`;
        const dateRange = row.start_date ? `${row.start_date} to ${row.end_date}` : 'Real-time';
        const tempDetails = row.temperature_data
          ? row.temperature_data.isRange
            ? `Range: ${row.temperature_data.rangeHistory?.length || 0} days`
            : `Current: ${row.temperature_data.current?.temp}°C (Feels: ${row.temperature_data.current?.feels_like}°C)`
          : 'N/A';

        mdContent += `| ${row.id} | ${row.location_name} | ${coords} | ${dateRange} | ${row.user_notes || '*None*'} | ${row.created_at} | ${tempDetails} |\n`;
      });

      return new Response(mdContent, {
        headers: {
          'Content-Type': 'text/markdown; charset=utf-8',
          'Content-Disposition': 'attachment; filename="weather_history.md"',
        },
      });
    }

    // Default: JSON
    return new Response(JSON.stringify(formattedRows, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="weather_history.json"',
      },
    });
  } catch (error) {
    console.error('Export API Error:', error);
    return NextResponse.json({ error: 'Failed to export history data.' }, { status: 500 });
  }
}

function escapeXml(unsafe) {
  if (!unsafe) return '';
  return unsafe.replace(/[<>&'"]/g, (c) => {
    switch (c) {
      case '<': return '&lt;';
      case '>': return '&gt;';
      case '&': return '&amp;';
      case '\'': return '&apos;';
      case '"': return '&quot;';
      default: return c;
    }
  });
}
