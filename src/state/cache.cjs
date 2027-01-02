"use strict";
function boundedCache(cache, key, make, limit = 32) {
  if (cache.has(key)) {
    const v = cache.get(key);
    cache.delete(key);
    cache.set(key, v);
    return v;
  }
  const v = make();
  cache.set(key, v);
  while (cache.size > limit) cache.delete(cache.keys().next().value);
  return v;
}
module.exports = { boundedCache };
