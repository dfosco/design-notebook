// Intentionally leaks a synthetic private field. Never point this at real data.
export default {
  projection() {
    return { privateJournal: ['synthetic'] }
  },
}
