import { Router } from 'express';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const country = req.query.country;

  let query = supabase
    .from('destinations')
    .select('*');

   if (typeof country === 'string' && country.trim()) {
    query = query.eq('country', country.trim());
  }

  const { data, error } = await query;

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json(data);
});

router.get('/:id', async (req, res) => {
  //console.log('GET ONE DESTINATION ROUTE HIT!');
  const supabase = res.locals.supabase;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .select('*')
    .eq('id', id)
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
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({
      error: 'Request body must be a JSON object.'
    });
    return;
  }
  //console.log('POST DESTINATION ROUTE HIT!'); bruh this is so annoying
  const {
    destination,
    country,
    category,
    visit_date,
    visited,
    notes
  } = req.body;

  if (
      (visit_date !== undefined && visit_date !== null && typeof visit_date !== 'string') ||
      (visited !== undefined && typeof visited !== 'boolean') ||
      (notes !== undefined && notes !== null && typeof notes !== 'string')
    ){
      res.status(400).json({
        error: 'Invalid fields. Check visit_date, visited, and notes.'
      });
      return;
    }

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

  const { data, error } = await supabase
    .from('destinations')
    .insert({
      destination: destination.trim(),
      country: country.trim(),
      category: category.trim(),
      visit_date,
      visited,
      notes,
      user_id: res.locals.user.id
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
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    res.status(400).json({
      error: 'Request body must be a JSON object.'
    });
    return;
  }
 //console.log('PUT destination ID:', id);
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  const {
    destination,
    country,
    category,
    visit_date,
    visited,
    notes
  } = req.body;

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

  const { data, error } = await supabase
    .from('destinations')
    .update({
      destination: destination.trim(),
      country: country.trim(),
      category: category.trim(),
      visit_date,
      visited,
      notes
    })
    .eq('id', id)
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
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid destination ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('destinations')
    .delete()
    .eq('id', id)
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
