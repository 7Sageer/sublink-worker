import { deepCopy } from '../../utils.js';
import { normalizeGroupName } from './groupNameUtils.js';

const DEFAULT_CHAIN_SUFFIX = '-链式';

function parseRelays(rawRelays) {
    if (Array.isArray(rawRelays)) {
        return rawRelays.map(item => String(item ?? '').trim()).filter(Boolean);
    }
    if (typeof rawRelays === 'string') {
        return rawRelays
            .split(/[,;\r\n]+/)
            .map(item => item.trim())
            .filter(Boolean);
    }
    return [];
}

export function normalizeProxyChains(rawChains) {
    if (!Array.isArray(rawChains)) {
        return [];
    }
    const normalized = [];
    for (const item of rawChains) {
        if (!item || typeof item !== 'object') continue;
        const landing = String(item.landing ?? '').trim();
        const dialer = String(item.dialer ?? '').trim();
        if (!landing || !dialer) continue;

        const relays = parseRelays(item.relays);
        const mode = (item.mode === 'node' || item.mode === 'group')
            ? item.mode
            : (relays.length > 0 ? 'group' : 'node');
        const name = typeof item.name === 'string' ? item.name.trim() : '';

        normalized.push({
            name,
            landing,
            dialer,
            mode,
            relays,
            keepOriginal: item.keepOriginal === true,
            excludeFromAuto: item.excludeFromAuto !== false
        });
    }
    return normalized;
}

function findByName(items, getName, targetName) {
    const exact = items.find(item => getName(item) === targetName);
    if (exact) return exact;
    const lower = targetName.toLowerCase();
    return items.find(item => {
        const n = getName(item);
        return typeof n === 'string' && n.toLowerCase() === lower;
    }) || null;
}

function makeUniqueName(baseName, usedNames) {
    if (!usedNames.has(baseName)) {
        usedNames.add(baseName);
        return baseName;
    }
    let suffix = 2;
    while (usedNames.has(`${baseName} ${suffix}`)) {
        suffix += 1;
    }
    const candidate = `${baseName} ${suffix}`;
    usedNames.add(candidate);
    return candidate;
}

function resolveCanonicalRelayCandidate(candidate, baseNameMap, specialSet) {
    if (specialSet.has(candidate.toUpperCase())) {
        return candidate.toUpperCase();
    }
    if (baseNameMap.has(candidate)) {
        return baseNameMap.get(candidate);
    }
    const lower = candidate.toLowerCase();
    for (const [key, canonical] of baseNameMap.entries()) {
        if (key.toLowerCase() === lower) {
            return canonical;
        }
    }
    return null;
}

export function applyClashProxyChains(config, rawChains, { defaultSuffix = DEFAULT_CHAIN_SUFFIX } = {}) {
    const chains = normalizeProxyChains(rawChains);
    const excludedFromAuto = new Set();
    const relayGroupsMap = new Map();

    if (!config || !Array.isArray(config.proxies) || chains.length === 0) {
        return { excludedFromAuto, relayGroups: [] };
    }

    const proxies = config.proxies;
    const baseProxyNames = proxies.map(p => p?.name).filter(Boolean);
    const baseNameMap = new Map(baseProxyNames.map(n => [n, n]));
    const usedNames = new Set(baseProxyNames);
    const specialSet = new Set(['DIRECT', 'REJECT']);

    for (const chain of chains) {
        const landingProxy = findByName(proxies, p => p?.name, chain.landing);
        if (!landingProxy) continue;

        const originalLandingName = landingProxy.name;
        let chainedName;

        if (chain.keepOriginal) {
            const desiredName = chain.name || `${originalLandingName}${defaultSuffix}`;
            chainedName = makeUniqueName(desiredName, usedNames);
            const cloned = deepCopy(landingProxy);
            cloned.name = chainedName;
            cloned['dialer-proxy'] = chain.dialer;
            proxies.push(cloned);
        } else {
            if (chain.name && chain.name !== originalLandingName) {
                usedNames.delete(originalLandingName);
                landingProxy.name = makeUniqueName(chain.name, usedNames);
            }
            landingProxy['dialer-proxy'] = chain.dialer;
            chainedName = landingProxy.name;
        }

        if (chain.excludeFromAuto) {
            excludedFromAuto.add(chainedName);
        }

        if (chain.mode === 'group') {
            const rawCandidates = chain.relays.length > 0 ? chain.relays : [...baseProxyNames, 'DIRECT'];
            const resolved = [];
            const seen = new Set();

            for (const rawCandidate of rawCandidates) {
                const canonical = resolveCanonicalRelayCandidate(rawCandidate, baseNameMap, specialSet);
                if (!canonical) continue;
                if (canonical === originalLandingName || canonical === chainedName) continue;
                if (seen.has(canonical)) continue;
                seen.add(canonical);
                resolved.push(canonical);
            }

            if (resolved.length > 0) {
                const normGroup = normalizeGroupName(chain.dialer);
                const existing = relayGroupsMap.get(normGroup);
                if (existing) {
                    const mergedSet = new Set(existing.proxies);
                    resolved.forEach(item => {
                        if (!mergedSet.has(item)) {
                            mergedSet.add(item);
                            existing.proxies.push(item);
                        }
                    });
                } else {
                    relayGroupsMap.set(normGroup, {
                        name: chain.dialer,
                        type: 'select',
                        proxies: resolved
                    });
                }
            }
        }
    }

    return {
        excludedFromAuto,
        relayGroups: Array.from(relayGroupsMap.values())
    };
}

export function applySingboxProxyChains(config, rawChains, { defaultSuffix = DEFAULT_CHAIN_SUFFIX } = {}) {
    const chains = normalizeProxyChains(rawChains);
    const excludedFromAuto = new Set();

    if (!config || !Array.isArray(config.outbounds) || chains.length === 0) {
        return { excludedFromAuto };
    }

    const outbounds = config.outbounds;
    const concreteOutbounds = outbounds.filter(o => o && o.server !== undefined && o.tag);
    const baseTags = concreteOutbounds.map(o => o.tag);
    const usedTags = new Set(outbounds.map(o => o?.tag).filter(Boolean));

    for (const chain of chains) {
        const landingOutbound = findByName(concreteOutbounds, o => o?.tag, chain.landing);
        if (!landingOutbound) continue;

        const originalLandingTag = landingOutbound.tag;
        let detourTag = null;

        if (chain.mode === 'node') {
            const target = findByName(concreteOutbounds, o => o?.tag, chain.dialer);
            if (target && target.tag !== originalLandingTag) {
                detourTag = target.tag;
            }
        } else {
            const candidates = chain.relays.length > 0 ? chain.relays : baseTags;
            for (const candidate of candidates) {
                const target = findByName(concreteOutbounds, o => o?.tag, candidate);
                if (target && target.tag !== originalLandingTag) {
                    detourTag = target.tag;
                    break;
                }
            }
        }

        if (!detourTag) continue;

        let chainedTag;
        if (chain.keepOriginal) {
            const desiredTag = chain.name || `${originalLandingTag}${defaultSuffix}`;
            chainedTag = makeUniqueName(desiredTag, usedTags);
            const cloned = deepCopy(landingOutbound);
            cloned.tag = chainedTag;
            cloned.detour = detourTag;
            outbounds.push(cloned);
        } else {
            if (chain.name && chain.name !== originalLandingTag) {
                usedTags.delete(originalLandingTag);
                landingOutbound.tag = makeUniqueName(chain.name, usedTags);
            }
            landingOutbound.detour = detourTag;
            chainedTag = landingOutbound.tag;
        }

        if (chain.excludeFromAuto) {
            excludedFromAuto.add(chainedTag);
        }
    }

    return { excludedFromAuto };
}
