import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FiSearch, FiX, FiFilter, FiCoffee } from 'react-icons/fi';
import FoodCard from '../components/FoodCard';
import EmptyState from '../components/EmptyState';
import SectionHeading from '../components/SectionHeading';
import { foodApi, categoryApi } from '../services';
import { usePageTitle } from '../hooks/usePageTitle';
import { useDebounce } from '../hooks/useDebounce';
import { cn, asArray } from '../utils/format';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name', label: 'Name (A-Z)' },
];

const Menu = () => {
  usePageTitle('Menu');
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const [categories, setCategories] = useState([]);
  const [foods, setFoods] = useState([]);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [sort, setSort] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    let active = true;
    categoryApi
      .list()
      .then((res) => {
        if (active) setCategories(asArray(res.data?.data));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    const params = { sort, limit: 60 };
    if (activeCategory) params.category = activeCategory;
    if (debouncedSearch.trim()) params.search = debouncedSearch.trim();

    foodApi
      .list(params)
      .then((res) => {
        if (!active) return;
        const data = res.data?.data;
        if (!Array.isArray(data)) {
          setError('We could not load the menu. Please check your connection and try again.');
          return;
        }
        setFoods(data);
      })
      .catch(() => {
        if (active) setError('We could not load the menu. Please check your connection and try again.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeCategory, debouncedSearch, sort]);

  const activeCategoryName = useMemo(() => {
    if (!activeCategory) return 'All Dishes';
    const found = categories.find((category) => category.slug === activeCategory);
    return found ? found.name : 'All Dishes';
  }, [activeCategory, categories]);

  const selectCategory = (slug) => {
    const next = new URLSearchParams(searchParams);
    if (slug) next.set('category', slug);
    else next.delete('category');
    setSearchParams(next, { replace: true });
  };

  const clearFilters = () => {
    setSearch('');
    setSort('newest');
    setSearchParams({}, { replace: true });
  };

  const hasFilters = Boolean(activeCategory || search || sort !== 'newest');

  return (
    <div>
      {/* Header */}
      <section className="relative overflow-hidden bg-forest-950 py-20">
        <img
          src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=2000&q=80"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-950/85 to-forest-950/40" />
        <div className="container-app relative">
          <SectionHeading
            eyebrow="Our Menu"
            title="Crafted to satisfy every craving"
            description="Browse our full selection of breakfasts, mains, traditional Somali favourites, desserts and drinks. Freshly prepared, every single time."
            light
          />
        </div>
      </section>

      <section className="container-app py-12">
        {/* Search & sort */}
        <div className="flex flex-col gap-4 rounded-3xl border border-forest-900/5 bg-white p-5 shadow-soft lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <FiSearch className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-charcoal-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dishes, ingredients or flavours..."
              className="input pl-12 pr-12"
              aria-label="Search menu"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-charcoal-400 hover:bg-forest-800/5 hover:text-forest-900"
                aria-label="Clear search"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <FiFilter className="h-5 w-5 text-charcoal-400" />
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="input w-full min-w-[13rem] cursor-pointer py-2.5"
              aria-label="Sort dishes"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category chips */}
        <div className="mt-6 flex gap-2 overflow-x-auto pb-2 hide-scrollbar">
          <button
            type="button"
            onClick={() => selectCategory('')}
            className={cn(
              'chip shrink-0 border',
              !activeCategory
                ? 'border-forest-800 bg-forest-800 text-cream-50'
                : 'border-forest-900/10 bg-white text-forest-800 hover:border-forest-800/30'
            )}
          >
            All Dishes
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => selectCategory(category.slug)}
              className={cn(
                'chip shrink-0 border',
                activeCategory === category.slug
                  ? 'border-forest-800 bg-forest-800 text-cream-50'
                  : 'border-forest-900/10 bg-white text-forest-800 hover:border-forest-800/30'
              )}
            >
              {category.name}
            </button>
          ))}
        </div>

        {/* Result header */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-forest-900">
              {activeCategoryName}
            </h2>
            <p className="mt-1 text-sm text-charcoal-500">
              {loading ? 'Loading dishes...' : `${foods.length} dish${foods.length === 1 ? '' : 'es'} available`}
            </p>
          </div>
          {hasFilters && (
            <button type="button" onClick={clearFilters} className="btn-ghost btn-sm text-charcoal-500">
              <FiX className="h-4 w-4" /> Clear filters
            </button>
          )}
        </div>

        {/* Grid */}
        <div className="mt-6">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="card overflow-hidden">
                  <div className="skeleton aspect-[4/3] w-full rounded-none" />
                  <div className="space-y-3 p-5">
                    <div className="skeleton h-5 w-2/3" />
                    <div className="skeleton h-4 w-full" />
                    <div className="skeleton h-4 w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-3xl bg-red-50 px-6 py-10 text-center text-sm text-red-700">
              {error}
            </div>
          ) : foods.length === 0 ? (
            <EmptyState
              icon={FiCoffee}
              title="No dishes match your search"
              description="Try a different keyword or browse another category. Our menu is full of delicious options."
              actionLabel="Clear filters"
              onAction={clearFilters}
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {foods.map((food) => (
                <FoodCard key={food.id} food={food} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Menu;
