import { useEffect, useState } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiAlertCircle } from 'react-icons/fi';
import Modal from '../../components/Modal';
import Spinner, { PageLoader } from '../../components/Spinner';
import { categoryApi } from '../../services';
import { extractError } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { usePageTitle } from '../../hooks/usePageTitle';
import { resolveImageUrl, asArray } from '../../utils/format';

const EMPTY = { name: '', description: '', imageUrl: '', sortOrder: 0 };

const AdminCategories = () => {
  usePageTitle('Category Management');
  const { success, error: toastError } = useToast();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const load = async () => {
    try {
      const { data } = await categoryApi.list();
      setCategories(asArray(data.data));
    } catch {
      toastError('Unable to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditing(category);
    setForm({
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      sortOrder: category.sortOrder || 0,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Category name is required.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        imageUrl: form.imageUrl.trim(),
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editing) {
        await categoryApi.update(editing.id, payload);
        success('Category updated');
      } else {
        await categoryApi.create(payload);
        success('Category created');
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setFormError(extractError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await categoryApi.remove(category.id);
      success('Category deleted');
      await load();
    } catch (err) {
      toastError(extractError(err));
    }
  };

  if (loading) return <PageLoader label="Loading categories..." />;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-forest-900 sm:text-3xl">
            Category Management
          </h1>
          <p className="mt-1 text-sm text-charcoal-500">{categories.length} categories</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary btn-sm">
          <FiPlus className="h-4 w-4" /> Add Category
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div key={category.id} className="card overflow-hidden">
            <div className="relative h-36">
              <img
                src={resolveImageUrl(category.imageUrl)}
                alt={category.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-4">
                <div>
                  <p className="font-display text-lg font-semibold text-cream-50">{category.name}</p>
                  <p className="text-xs text-cream-200/70">
                    {category._count?.foods ?? 0} food items
                  </p>
                </div>
                <span className="rounded-full bg-white/15 p-2 text-cream-50">
                  <FiTag className="h-4 w-4" />
                </span>
              </div>
            </div>
            <div className="p-4">
              <p className="line-clamp-2 min-h-[2.5rem] text-sm text-charcoal-500">
                {category.description || 'No description provided.'}
              </p>
              <div className="mt-3 flex justify-end gap-1">
                <button
                  type="button"
                  onClick={() => openEdit(category)}
                  className="grid h-9 w-9 place-items-center rounded-lg text-forest-800 transition hover:bg-forest-800/10"
                  aria-label={`Edit ${category.name}`}
                >
                  <FiEdit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(category)}
                  className="grid h-9 w-9 place-items-center rounded-lg text-red-600 transition hover:bg-red-50"
                  aria-label={`Delete ${category.name}`}
                >
                  <FiTrash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        description="Categories group your menu items on the customer website."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              {formError}
            </div>
          )}
          <div>
            <label className="label">Category name</label>
            <input
              className="input"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              placeholder="e.g. Desserts"
              required
            />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea
              rows={3}
              className="input"
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              placeholder="Short description shown on the menu"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Image URL</label>
              <input
                className="input"
                value={form.imageUrl}
                onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                placeholder="https://..."
              />
            </div>
            <div>
              <label className="label">Sort order</label>
              <input
                type="number"
                className="input"
                value={form.sortOrder}
                onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-forest-900/10 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? <Spinner className="h-4 w-4" /> : null}
              {saving ? 'Saving...' : editing ? 'Update Category' : 'Create Category'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdminCategories;
