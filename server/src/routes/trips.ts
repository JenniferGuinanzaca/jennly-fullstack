import { Router } from 'express';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;

  const { data, error } = await supabase
    .from('trips')
    .select('*')
    .eq('user_id', userId)
    .order('start_date', { ascending: true });

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json(data);
});

router.post('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;

  const { name, start_date, end_date, budget } = req.body;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof start_date !== 'string' ||
    typeof end_date !== 'string'
  ) {
    res.status(400).json({ error: 'Name, start date, and end date are required.' });
    return;
  }

  const tripBudget = budget ?? 0;

  if (
    typeof tripBudget !== 'number' ||
    !Number.isFinite(tripBudget) ||
    tripBudget < 0
  ) {
    res.status(400).json({ error: 'Budget must be a non-negative number.' });
    return;
  }

  if (end_date < start_date) {
    res.status(400).json({ error: 'End date cannot be before start date.' });
    return;
  }

  const { data, error } = await supabase
    .from('trips')
    .insert({
      name: name.trim(),
      start_date,
      end_date,
      budget: tripBudget,
      user_id: userId,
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
    res.status(400).json({ error: 'Invalid trip ID.' });
    return;
  }

  const { name, start_date, end_date, budget } = req.body;

  if (
    typeof name !== 'string' ||
    !name.trim() ||
    typeof start_date !== 'string' ||
    typeof end_date !== 'string'
  ) {
    res.status(400).json({ error: 'Name, start date, and end date are required.' });
    return;
  }

  if (
    typeof budget !== 'number' ||
    !Number.isFinite(budget) ||
    budget < 0
  ) {
    res.status(400).json({ error: 'Budget must be a non-negative number.' });
    return;
  }

  if (end_date < start_date) {
    res.status(400).json({ error: 'End date cannot be before start date.' });
    return;
  }

  const { data, error } = await supabase
    .from('trips')
    .update({
      name: name.trim(),
      start_date,
      end_date,
      budget,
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
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  res.json(data);
});

router.delete('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid trip ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('trips')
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
    res.status(404).json({ error: 'Trip not found.' });
    return;
  }

  res.json({ message: 'Trip deleted successfully.' });
});

export default router;