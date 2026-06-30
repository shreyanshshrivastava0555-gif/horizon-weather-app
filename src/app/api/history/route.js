import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

// Read all weather queries
export async function GET() {
  try {
    const db = await getDb();
    const rows = await db.all('SELECT * FROM weather_queries ORDER BY created_at DESC');
    
    // Parse the stringified JSON temperature data back into objects
    const formattedRows = rows.map(row => ({
      ...row,
      temperature_data: row.temperature_data ? JSON.parse(row.temperature_data) : null
    }));

    return NextResponse.json(formattedRows);
  } catch (error) {
    console.error('Database GET Error:', error);
    return NextResponse.json({ error: 'Failed to retrieve weather query logs.' }, { status: 500 });
  }
}

// Create a new weather query log
export async function POST(request) {
  try {
    const body = await request.json();
    const { location_name, latitude, longitude, start_date, end_date, temperature_data, user_notes } = body;

    // Validations
    if (!location_name || typeof location_name !== 'string' || !location_name.trim()) {
      return NextResponse.json({ error: 'Location name is required.' }, { status: 400 });
    }

    const latVal = parseFloat(latitude);
    const lonVal = parseFloat(longitude);
    if (isNaN(latVal) || latVal < -90 || latVal > 90 || isNaN(lonVal) || lonVal < -180 || lonVal > 180) {
      return NextResponse.json({ error: 'Invalid latitude or longitude coordinates.' }, { status: 400 });
    }

    if (start_date || end_date) {
      if (!start_date || !end_date) {
        return NextResponse.json({ error: 'Both start and end dates are required for date ranges.' }, { status: 400 });
      }
      const start = new Date(start_date);
      const end = new Date(end_date);
      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return NextResponse.json({ error: 'Invalid start or end dates.' }, { status: 400 });
      }
      if (start > end) {
        return NextResponse.json({ error: 'Start date cannot be after end date.' }, { status: 400 });
      }
    }

    const tempJsonString = temperature_data ? JSON.stringify(temperature_data) : null;

    const db = await getDb();
    const result = await db.run(
      `INSERT INTO weather_queries (location_name, latitude, longitude, start_date, end_date, temperature_data, user_notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [location_name.trim(), latVal, lonVal, start_date || null, end_date || null, tempJsonString, user_notes || '']
    );

    return NextResponse.json({
      success: true,
      message: 'Weather query successfully logged to database.',
      id: result.lastID
    }, { status: 201 });
  } catch (error) {
    console.error('Database POST Error:', error);
    return NextResponse.json({ error: 'Failed to create weather log.' }, { status: 500 });
  }
}

// Update a weather query log
export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, user_notes, temperature_data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Log entry ID is required for updates.' }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM weather_queries WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ error: 'Weather log entry not found.' }, { status: 404 });
    }

    // Prepare fields to update
    let updatedNotes = existing.user_notes;
    if (user_notes !== undefined) {
      updatedNotes = user_notes;
    }

    let updatedTempData = existing.temperature_data;
    if (temperature_data !== undefined) {
      // Validate that temperature data structure is sane
      if (typeof temperature_data !== 'object') {
        return NextResponse.json({ error: 'Temperature data must be an object or array.' }, { status: 400 });
      }
      updatedTempData = JSON.stringify(temperature_data);
    }

    await db.run(
      `UPDATE weather_queries
       SET user_notes = ?, temperature_data = ?
       WHERE id = ?`,
      [updatedNotes, updatedTempData, id]
    );

    return NextResponse.json({
      success: true,
      message: 'Weather log entry successfully updated.'
    });
  } catch (error) {
    console.error('Database PUT Error:', error);
    return NextResponse.json({ error: 'Failed to update weather log.' }, { status: 500 });
  }
}

// Delete a weather query log
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Log entry ID is required for deletion.' }, { status: 400 });
    }

    const db = await getDb();
    const existing = await db.get('SELECT * FROM weather_queries WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ error: 'Weather log entry not found.' }, { status: 404 });
    }

    await db.run('DELETE FROM weather_queries WHERE id = ?', [id]);

    return NextResponse.json({
      success: true,
      message: 'Weather log entry successfully deleted.'
    });
  } catch (error) {
    console.error('Database DELETE Error:', error);
    return NextResponse.json({ error: 'Failed to delete weather log.' }, { status: 500 });
  }
}
