/* The home page lists every club, ten at a time: the next ten are fetched
 * when the reader scrolls near the end of the list. The "Show more" link is
 * the fallback where IntersectionObserver is missing or a fetch failed. */
(function () {
  const list = document.querySelector('[data-club-list][data-next]');
  const more = document.querySelector('[data-club-more]');
  if (!list || !more) return;
  const link = more.querySelector('[data-club-more-link]');
  let loading = false;

  async function load() {
    if (loading || !list.dataset.next) return;
    loading = true;
    link.textContent = 'Loading…';
    try {
      const response = await fetch(`/clubs/?offset=${encodeURIComponent(list.dataset.next)}`, { headers: { Accept: 'application/json' } });
      if (!response.ok) throw new Error(String(response.status));
      const { html, next } = await response.json();
      list.insertAdjacentHTML('beforeend', html);
      if (next === null) {
        delete list.dataset.next;
        observer?.disconnect();
        more.remove();
      } else {
        list.dataset.next = String(next);
        link.textContent = 'Show more';
      }
    } catch (error) {
      link.textContent = 'Could not load more. Tap to try again.';
    } finally {
      loading = false;
    }
    // A short batch on a tall screen may leave the marker in view: keep going.
    if (list.dataset.next && more.getBoundingClientRect().top < window.innerHeight + 400 && !/try again/.test(link.textContent)) load();
  }

  link.addEventListener('click', (event) => { event.preventDefault(); load(); });
  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => { if (entries.some((e) => e.isIntersecting)) load(); }, { rootMargin: '400px' })
    : null;
  observer?.observe(more);
})();
