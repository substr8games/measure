/* Editorial recurrence — The Measure / TOP + five.
   Placement is independent of article dates and the publication manifest.
   Set an id once the corresponding article has its canonical manifest ID.
   Exact, unique title aliases are a bootstrap for the unpublished fixed entries;
   there is deliberately no fuzzy matching.
   An empty variable slot is provisionally filled from current published articles.
   Set an explicit manifest ID to make an editorial selection. Neither proposed
   candidate is pinned until approved. Random is opt-in, not the default. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MeasureFrontPage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const plan = {
    fixed: [
      { id: null, titles: ['Imagine You Are the Person Who Arrives at a Place and Thinks "This Clicks Instantly for Me."'] },
      { id: null, titles: ['Pure Curiosity', 'Pure Curiosity: What Is a Thought Experiment and How Is One Used?', 'What Is a Thought Experiment and How Is One Used?'] },
      { id: null, titles: ['Government Allegory', 'Government Allegory / Constitutional Structural Analysis', 'Government Allegory / Structuralism and Constitutional Interpretation'] },
      { id: null, titles: ['Consequences and Compensation'] }
    ],
    variable: [null, null],
    openSlotMode: 'recent' // 'random' enables an intentional editorial experiment.
  };

  function normalizeTitle(title) {
    return String(title || '').normalize('NFKC')
      .replace(/[“”‘’"']/g, '')
      .replace(/\s+/g, ' ').trim().replace(/\.$/, '').toLowerCase();
  }

  function isPublishedArticle(a) {
    return Boolean(a && a.type === 'article' && typeof a.id === 'string' && a.id &&
      typeof a.title === 'string' && a.title.trim() && (a.published || a.date) &&
      typeof a.content === 'string' && /^articles\/[A-Za-z0-9_.\/-]+\.json$/.test(a.content) &&
      !a.content.includes('//') && !a.content.split('/').includes('..') &&
      a.source !== 'oracle-wire' && a.status !== 'draft' && a.visibility !== 'private');
  }

  function resolveFixed(articles, slot) {
    const titles = new Set(slot.titles.map(normalizeTitle));
    const matches = articles.filter(a => slot.id ? a.id === slot.id : titles.has(normalizeTitle(a.title)));
    return matches.length === 1 ? matches[0] : null;
  }

  function select(all, eligible, config = plan, random = Math.random) {
    const articles = all.filter(isPublishedArticle);
    const fixed = config.fixed.map(slot => resolveFixed(articles, slot));
    // Never publish an apparent completed selection with missing/ambiguous fixed positions.
    if (fixed.some(a => !a) || new Set(fixed.map(a => a.id)).size !== fixed.length) return null;
    const used = new Set(fixed.map(a => a.id));
    const variable = [null, null];
    for (let i = 0; i < variable.length; i++) {
      const id = config.variable[i];
      if (!id) continue;
      const a = articles.find(item => item.id === id);
      if (!a || used.has(id)) return null;
      variable[i] = a;
      used.add(id);
    }
    // Temporary fillers come only from the existing eligible, published article pool.
    // The explicitly selected fixed/variable articles can cross editorial sections.
    const pool = eligible.filter(a => isPublishedArticle(a) && !used.has(a.id));
    // Dedupe defensively (the manifest loader already rejects duplicate IDs).
    const remaining = [...new Map(pool.map(a => [a.id, a])).values()];
    if (config.openSlotMode === 'random') {
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
    }
    for (let i = 0; i < variable.length; i++) {
      // An explicitly configured but unavailable/duplicate article is not silently substituted.
      if (!variable[i] && !config.variable[i]) variable[i] = remaining.shift() || null;
    }
    if (variable.some(a => !a)) return null;
    return { featured: fixed[0], articles: [...fixed.slice(1), ...variable] };
  }

  function editionDate(date = new Date()) {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', month: 'long', day: 'numeric', year: 'numeric'
    }).format(date).toUpperCase();
  }

  return { plan, select, editionDate };
});
