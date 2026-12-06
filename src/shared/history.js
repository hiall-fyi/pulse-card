/**
 * @module history
 * @description Windowed Home Assistant history fetch. I/O only; throws on failure.
 */

/**
 * @param {*} hass
 * @param {string} label
 * @param {number} startMs
 * @param {number} endMs
 */
function checkRequest(hass, label, startMs, endMs) {
  if (typeof hass?.callWS !== 'function') throw new Error(`${label}: no callWS`);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || startMs >= endMs) {
    throw new Error(`${label}: bad window`);
  }
}

/**
 * @param {*} result
 * @returns {Record<string, any[]>}
 */
function asRecord(result) {
  return result && typeof result === 'object' ? result : {};
}

/**
 * @param {*} hass
 * @param {{ entityIds: string[], startMs: number, endMs: number, attributes?: boolean, significantOnly?: boolean }} opts significantOnly asks Home Assistant for the significant state changes only.
 * @returns {Promise<Record<string, any[]>>}
 */
export async function fetchHistoryWindow(hass, { entityIds, startMs, endMs, attributes = false, significantOnly = false }) {
  checkRequest(hass, 'history', startMs, endMs);
  if (!entityIds || entityIds.length === 0) return {};
  const result = await hass.callWS({
    type: 'history/history_during_period',
    start_time: new Date(startMs).toISOString(),
    end_time: new Date(endMs).toISOString(),
    entity_ids: entityIds,
    minimal_response: !attributes,
    no_attributes: !attributes,
    significant_changes_only: significantOnly,
  });
  return asRecord(result);
}
