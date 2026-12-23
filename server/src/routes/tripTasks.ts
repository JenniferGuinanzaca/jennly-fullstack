import { Router } from 'express';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const tripId = Number(req.query.trip_id);

  if (!Number.isInteger(tripId) || tripId <= 0) {
    res.status(400).json({ error: 'A valid trip ID is required.' });
    return;
  }

  const { data, error } = await supabase
    .from('trip_tasks')
    .select('*')
    .eq('trip_id', tripId)
    .eq('user_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    res.status(500).json({ error: error.message });
    return;
  }

  res.json(data);
});

router.post('/', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const { trip_id, title, due_date } = req.body;

  if (
    !Number.isInteger(trip_id) ||
    trip_id <= 0 ||
    typeof title !== 'string' ||
    !title.trim()
  ) {
    res.status(400).json({
      error: 'A valid trip ID and task title are required.',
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

  if (
    due_date !== undefined &&
    due_date !== null &&
    (typeof due_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(due_date))
  ) {
    res.status(400).json({ error: 'Due date must be a valid YYYY-MM-DD date.' });
    return;
  }

  const { data, error } = await supabase
    .from('trip_tasks')
    .insert({
      trip_id,
      title: title.trim(),
      due_date: due_date ?? null,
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
  const { title, due_date, completed } = req.body;

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid task ID.' });
    return;
  }

  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof completed !== 'boolean'
  ) {
    res.status(400).json({
      error: 'A task title and completed status are required.',
    });
    return;
  }

  if (
    due_date !== undefined &&
    due_date !== null &&
    (typeof due_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(due_date))
  ) {
    res.status(400).json({ error: 'Due date must be a valid YYYY-MM-DD date.' });
    return;
  }

  const { data, error } = await supabase
    .from('trip_tasks')
    .update({
      title: title.trim(),
      due_date: due_date ?? null,
      completed,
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
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  res.json(data);
});

router.delete('/:id', async (req, res) => {
  const supabase = res.locals.supabase;
  const userId = res.locals.user.id;
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid task ID.' });
    return;
  }

  const { data, error } = await supabase
    .from('trip_tasks')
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
    res.status(404).json({ error: 'Task not found.' });
    return;
  }

  res.json({ message: 'Task deleted successfully.' });
});

export default router;