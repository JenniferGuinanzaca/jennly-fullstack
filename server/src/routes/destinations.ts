import { Router } from 'express';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const country = req.query.country;
  const tripId = req.query.trip_id;

  let query = supabase
    .from('destinations')
    .select('*')
    .eq('user_id', userId);

  if (typeof country === 'string' && country.trim()) {
    query = query.eq('country', country.trim());
  }

  if (typeof tripId === 'string' && tripId.trim()) {
    const id = Number(tripId);

    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: 'Invalid trip ID.' });
      return;
    }

    query = query.eq('trip_id', id);
  }

  const { data, error } = await query;

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json(data);
});

router.get('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('id', id)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Destination not found.' });
    return;
  }

  res.json(data);
});

router.post('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({ error: 'Request body must be a JSON object.' });
    return;
  }

  const {
    destination,
    country,
    category,
    trip_id,
    visit_date,
    visited,
    notes
  } = req.body;

  if (
    typeof destination !== 'string' || !destination.trim() ||
    typeof country !== 'string' || !country.trim() ||
    typeof category !== 'string' || !category.trim()
  ) {
    res.status(400).json({
      error: 'Destination, country, and category are required.'
    });
    return;
  }

  if (!Number.isInteger(trip_id) || trip_id <= 0) {
    res.status(400).json({ error: 'A valid trip ID is required.' });
    return;
  }

  if (
    (visit_date !== undefined && visit_date !== null && typeof visit_date !== 'string') ||
    (visited !== undefined && typeof visited !== 'boolean') ||
    (notes !== undefined && notes !== null && typeof notes !== 'string')
  ) {
    res.status(400).json({
      error: 'Invalid fields. Check visit_date, visited, and notes.'
    });
    return;
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('id')
    .eq('id', trip_id)
    .eq('user_id', userId)
    .maybeSingle();

  if (tripError) {
    res.status(500).json({ error: tripError.message });
    return;
  }

  if (!trip) {
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .insert({
      destination: destination.trim(),
      country: country.trim(),
      category: category.trim(),
      trip_id,
      visit_date: visit_date ?? null,
      visited: visited ?? false,
      notes: notes ?? null,
      user_id: userId
    })
    .select()
    .single();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.status(201).json(data);
});

router.put('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({ error: 'Request body must be a JSON object.' });
    return;
  }

  const {
    destination,
    country,
    category,
    trip_id,
    visit_date,
    visited,
    notes
  } = req.body;

  if (
    typeof destination !== 'string' || !destination.trim() ||
    typeof country !== 'string' || !country.trim() ||
    typeof category !== 'string' || !category.trim()
  ) {
    res.status(400).json({
      error: 'Destination, country, and category are required.'
    });
    return;
  }

  if (!Number.isInteger(trip_id) || trip_id <= 0) {
    res.status(400).json({ error: 'A valid trip ID is required.' });
    return;
  }

  if (
    (visit_date !== undefined && visit_date !== null && typeof visit_date !== 'string') ||
    (visited !== undefined && typeof visited !== 'boolean') ||
    (notes !== undefined && notes !== null && typeof notes !== 'string')
  ) {
    res.status(400).json({
      error: 'Invalid fields. Check visit_date, visited, and notes.'
    });
    return;
  }

  const { data: trip, error: tripError } = await supabase
    .from('trips')
    .select('id')
    .eq('id', trip_id)
    .eq('user_id', userId)
    .maybeSingle();

  if (tripError) {
    res.status(500).json({ error: tripError.message });
    return;
  }

  if (!trip) {
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .update({
      destination: destination.trim(),
      country: country.trim(),
      category: category.trim(),
      trip_id,
      visit_date: visit_date ?? null,
      visited: visited ?? false,
      notes: notes ?? null
    })
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Destination not found.' });
    return;
  }

  res.json(data);
});

router.delete('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  if (!data) {
    res.status(404).json({ error: 'Destination not found.' });
    return;
  }

  res.json({
    message: 'Destination deleted successfully.',
    data
  });
});

export default router;