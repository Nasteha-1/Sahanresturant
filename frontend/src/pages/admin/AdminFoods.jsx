import { useEffect, useMemo, useState } from 'react';
import {
  FiPlus,
  FiSearch,
  FiEdit2,
  FiTrash2,
  FiUploadCloud,
  FiStar,
  FiAlertCircle,
} from 'react-icons/fi';
import Modal from '../../components/Modal';
import Spinner, { PageLoader } from '../../components/Spinner';
import { foodApi, categoryApi, uploadApi } from '../../services';
import { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { formatCurrency, resolveImageUrl, cn, asArray } from '../../utils/format';

const EMPTY_FORM = {
  name: '',
  categoryId: '',
  price: '',
  availableQuantity: 20,
  description: '',
  imageUrl: '',
  available: true,
  featured: false,
};

const AdminFoods = () => {
  usePageTitle('Food Management');
  const { success, error: toastError } = useToast();
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    try {
      const [foodsRes, categoriesRes] = await Promise.all([
        foodApi.list({ limit: 100 }),
        categoryApi.list(),
      ]);
      setFoods(asArray(foodsRes.data?.data));
      setCategories(asArray(categoriesRes.data?.data));
    } catch {
      toastError('Unable to load food items');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return foods;
    return foods.filter(
      (food) =>
        food.name.toLowerCase().includes(term) ||
        food.category?.name?.toLowerCase().includes(term)
    );
  }, [foods, search]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, categoryId: categories[0]?.id || '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (food) => {
    setEditing(food);
    setForm({
      name: food.name,
      categoryId: food.categoryId,
      price: food.price,
      availableQuantity: food.availableQuantity,
      description: food.description,
      imageUrl: food.imageUrl || '',
      available: food.available,
      featured: food.featured,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { data } = await uploadApi.image(file);
      setForm((current) => ({ ...current, imageUrl: data.data.url }));
      success('Image uploaded');
    } catch (err) {
      toastError(extractError(err));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!form.name.trim() || !form.categoryId || !form.description.trim() || !form.price) {
      setFormError('Name, category, description and price are required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        price: Number(form.price),
        availableQuantity: Number(form.availableQuantity),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        available: Boolean(form.available),
        featured: Boolean(form.featured),
      };
      if (editing) {
        await foodApi.update(editing.id, payload);
        success('Food item updated');
      } else {
        await foodApi.create(payload);
        success('Food item created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailability = async (food) => {
    try {
      await foodApi.setAvailability(food.id, !food.available);
      setFoods((current) =>
        current.map((item) =>
          item.id === food.id ? { ...item, available: !item.available } : item
        )
      );
      success(`"${food.name}" marked ${food.available ? 'unavailable' : 'available'}`);
    } catch (err) {
      toastError(extractError(err));
    }
  };

  const handleDelete = async (food) => {
    if (!window.confirm(`Delete "${food.name}"? This cannot be undone.`)) return;
    try {
      const { data } = await foodApi.remove(food.id);
      success(data.message || 'Food item deleted');
      await load();
    } catch (err) {
      toastError(extractError(err));
    }
  };

  if (loading) return <PageLoader label="Loading food items..." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            Food Management
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">{foods.length} items on the menu</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary btn-sm">
          <FiPlus className="h-4 w-4" /> Add Food Item
        </button>
      </div>

      <div className="relative max-w-md">
        <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-400" />
        <input
          className="input pl-11"
          placeholder="Search by name or category..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-forest-900/5 bg-white shadow-soft">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-cream-100/60 text-xs uppercase tracking-wide text-charcoal-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Food</th>
                <th className="px-5 py-3 font-semibold">Category</th>
                <th className="px-5 py-3 font-semibold">Price</th>
                <th className="px-5 py-3 font-semibold">Stock</th>
                <th className="px-5 py-3 font-semibold">Available</th>
                <th className="px-5 py-3 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-900/5">
              {filtered.map((food) => (
                <tr key={food.id} className="text-charcoal-600">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={resolveImageUrl(food.imageUrl)}
                        alt={food.name}
                        className="h-11 w-11 rounded-lg object-cover"
                      />
                      <div>
                        <p className="flex items-center gap-1 font-semibold text-forest-900">
                          {food.name}
                          {food.featured && <FiStar className="h-3.5 w-3.5 fill-current text-gold-500" />}
                        </p>
                        <p className="line-clamp-1 max-w-[220px] text-xs text-charcoal-400">
                          {food.description}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-3">{food.category?.name}</td>
                  <td className="px-5 py-3 font-semibold text-forest-900">
                    {formatCurrency(food.price)}
                  </td>
                  <td className="px-5 py-3">{food.availableQuantity}</td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => toggleAvailability(food)}
                      className={cn(
                        'relative inline-flex h-6 w-11 items-center rounded-full transition',
                        food.available ? 'bg-emerald-500' : 'bg-charcoal-300'
                      )}
                      aria-label={`Toggle availability for ${food.name}`}
                    >
                      <span
                        className={cn(
                          'inline-block h-4 w-4 transform rounded-full bg-white transition',
                          food.available ? 'translate-x-6' : 'translate-x-1'
                        )}
                      />
                    </button>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(food)}
                        className="grid h-9 w-9 place-items-center rounded-lg text-forest-800 transition hover:bg-forest-800/10"
                        aria-label={`Edit ${food.name}`}
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(food)}
                        className="grid h-9 w-9 place-items-center rounded-lg text-red-600 transition hover:bg-red-50"
                        aria-label={`Delete ${food.name}`}
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-charcoal-400">
                    No food items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Food Item' : 'Add Food Item'}
        description="Changes are saved to the database immediately."
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Food name</label>
              <input
                className="input"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="e.g. Somali Bariis Iskukaris"
                required
              />
            </div>
            <div>
              <label className="label">Category</label>
              <select
                className="input cursor-pointer"
                value={form.categoryId}
                onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Price (USD)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                className="input"
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="12.50"
                required
              />
            </div>
            <div>
              <label className="label">Available quantity</label>
              <input
                type="number"
                min="0"
                className="input"
                value={form.availableQuantity}
                onChange={(event) => setForm({ ...form, availableQuantity: event.target.value })}
              />
            </div>
            <div className="flex items-end gap-4 pb-1">
              <label className="flex items-center gap-2 text-sm text-charcoal-600">
                <input
                  type="checkbox"
                  checked={form.available}
                  onChange={(event) => setForm({ ...form, available: event.target.checked })}
                  className="h-4 w-4 rounded border-forest-900/20 text-forest-800 focus:ring-gold-400"
                />
                Available
              </label>
              <label className="flex items-center gap-2 text-sm text-charcoal-600">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                  className="h-4 w-4 rounded border-forest-900/20 text-forest-800 focus:ring-gold-400"
                />
                Featured
              </label>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea
                rows={3}
                className="input"
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="Describe the dish, ingredients and flavours..."
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Food image</label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-forest-900/10 bg-cream-100">
                  {form.imageUrl ? (
                    <img src={resolveImageUrl(form.imageUrl)} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center text-charcoal-300">
                      <FiUploadCloud className="h-6 w-6" />
                    </span>
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <input
                    className="input"
                    value={form.imageUrl}
                    onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                    placeholder="Paste an image URL or upload below"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-forest-900/15 px-4 py-2 text-xs font-semibold text-forest-800 transition hover:bg-forest-800/5">
                    {uploading ? <Spinner className="h-3.5 w-3.5" /> : <FiUploadCloud className="h-3.5 w-3.5" />}
                    {uploading ? 'Uploading...' : 'Upload image'}
                    <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={uploading} />
                  </label>
                  <p className="text-xs text-charcoal-400">JPG, PNG or WEBP · max 5MB</p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-forest-900/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner className="h-4 w-4" /> : null}
              {saving ? 'Saving...' : editing ? 'Update Food' : 'Create Food'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminFoods;
