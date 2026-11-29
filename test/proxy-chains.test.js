import { describe, it, expect } from 'vitest';
import yaml from 'js-yaml';
import { ClashConfigBuilder } from '../src/builders/ClashConfigBuilder.js';
import { SingboxConfigBuilder } from '../src/builders/SingboxConfigBuilder.js';
import { createApp } from '../src/app/createApp.jsx';
import { MemoryKVAdapter } from '../src/adapters/kv/memoryKv.js';
import { formLogicFn } from '../src/components/formLogic.js';

const SAMPLE_YAML_INPUT = `
proxies:
  - name: relay-1
    type: anytls
    server: 192.0.2.1
    port: 8443
    password: pass1
    udp: true
  - name: relay-2
    type: hysteria2
    server: 192.0.2.1
    port: 8080
    password: pass2
  - name: relay-tw
    type: anytls
    server: 198.51.100.2
    port: 65500
    password: pass3
    udp: true
  - name: landing-us
    type: hysteria2
    server: 203.0.113.3
    port: 65500
    password: pass4
`;

describe('Proxy Chains (dialer-proxy & detour)', () => {
    it('Clash mode=group creates cloned chained node, relay select group, keeps in select groups, and excludes from Auto Select', async () => {
        const chains = [
            {
                landing: 'landing-us',
                mode: 'group',
                dialer: '🔀 前置中转',
                relays: ['relay-1', 'relay-2', 'DIRECT'],
                keepOriginal: true,
                excludeFromAuto: true
            }
        ];

        const builder = new ClashConfigBuilder(
            SAMPLE_YAML_INPUT,
            'balanced',
            [],
            null,
            'zh-CN',
            'mihomo/1.19',
            false,
            false,
            undefined,
            undefined,
            true,
            chains
        );
        const built = yaml.load(await builder.build());

        const original = built.proxies.find(p => p.name === 'landing-us');
        const chained = built.proxies.find(p => p.name === 'landing-us-链式');
        expect(original).toBeDefined();
        expect(original['dialer-proxy']).toBeUndefined();
        expect(chained).toBeDefined();
        expect(chained.type).toBe('hysteria2');
        expect(chained.server).toBe('203.0.113.3');
        expect(chained['dialer-proxy']).toBe('🔀 前置中转');

        const relayGroup = built['proxy-groups'].find(g => g.name === '🔀 前置中转');
        expect(relayGroup).toBeDefined();
        expect(relayGroup.type).toBe('select');
        expect(relayGroup.proxies).toEqual(['relay-1', 'relay-2', 'DIRECT']);
        expect(relayGroup.proxies).not.toContain('landing-us');
        expect(relayGroup.proxies).not.toContain('landing-us-链式');

        const autoSelect = built['proxy-groups'].find(g => g.name === '⚡ 自动选择');
        expect(autoSelect).toBeDefined();
        expect(autoSelect.proxies).toContain('landing-us');
        expect(autoSelect.proxies).not.toContain('landing-us-链式');

        const nodeSelect = built['proxy-groups'].find(g => g.name === '🚀 节点选择');
        const aiGroup = built['proxy-groups'].find(g => g.name === '💬 AI 服务');
        expect(nodeSelect.proxies).toContain('landing-us-链式');
        expect(aiGroup.proxies).toContain('landing-us-链式');
    });

    it('Clash mode=node with keepOriginal=false mutates landing node in-place without creating relay group', async () => {
        const chains = [
            {
                landing: 'landing-us',
                name: 'landing-us-直连链',
                mode: 'node',
                dialer: 'relay-1',
                keepOriginal: false,
                excludeFromAuto: true
            }
        ];

        const builder = new ClashConfigBuilder(
            SAMPLE_YAML_INPUT,
            'minimal',
            [],
            null,
            'zh-CN',
            'mihomo/1.19',
            false,
            false,
            undefined,
            undefined,
            true,
            chains
        );
        const built = yaml.load(await builder.build());

        expect(built.proxies.find(p => p.name === 'landing-us')).toBeUndefined();
        const mutated = built.proxies.find(p => p.name === 'landing-us-直连链');
        expect(mutated).toBeDefined();
        expect(mutated['dialer-proxy']).toBe('relay-1');
        expect(built['proxy-groups'].find(g => g.name === 'relay-1')).toBeUndefined();

        const autoSelect = built['proxy-groups'].find(g => g.name === '⚡ 自动选择');
        expect(autoSelect.proxies).not.toContain('landing-us-直连链');
    });

    it('preserves dialer-proxy from raw Clash YAML input', async () => {
        const rawYaml = `
proxies:
  - name: relay-node
    type: ss
    server: 1.1.1.1
    port: 443
    cipher: aes-128-gcm
    password: pass
  - name: landing-node
    type: hysteria2
    server: 2.2.2.2
    port: 443
    password: pass
    dialer-proxy: relay-node
`;
        const builder = new ClashConfigBuilder(rawYaml, 'minimal', [], null, 'zh-CN', 'mihomo/1.19');
        const built = yaml.load(await builder.build());
        const landing = built.proxies.find(p => p.name === 'landing-node');
        expect(landing['dialer-proxy']).toBe('relay-node');
    });

    it('gracefully ignores missing landing node and prevents self-referencing cycle in relay group', async () => {
        const chains = [
            {
                landing: 'non-existent-node',
                mode: 'group',
                dialer: 'BrokenGroup',
                relays: ['relay-1']
            },
            {
                landing: 'landing-us',
                mode: 'group',
                dialer: 'SafeGroup',
                relays: ['landing-us', 'landing-us-链式', 'relay-1']
            }
        ];

        const builder = new ClashConfigBuilder(
            SAMPLE_YAML_INPUT,
            'minimal',
            [],
            null,
            'zh-CN',
            'mihomo/1.19',
            false,
            false,
            undefined,
            undefined,
            true,
            chains
        );
        const built = yaml.load(await builder.build());
        expect(built['proxy-groups'].find(g => g.name === 'BrokenGroup')).toBeUndefined();
        const safeGroup = built['proxy-groups'].find(g => g.name === 'SafeGroup');
        expect(safeGroup).toBeDefined();
        expect(safeGroup.proxies).toEqual(['relay-1']);
    });

    it('Sing-Box mode sets concrete detour tag and excludes chained outbound from Auto Select', async () => {
        const chains = [
            {
                landing: 'landing-us',
                mode: 'group',
                dialer: '🔀 前置中转',
                relays: ['relay-1', 'relay-2', 'DIRECT'],
                keepOriginal: true,
                excludeFromAuto: true
            }
        ];

        const builder = new SingboxConfigBuilder(
            SAMPLE_YAML_INPUT,
            'minimal',
            [],
            undefined,
            'zh-CN',
            'sing-box/1.12.0',
            false,
            false,
            undefined,
            undefined,
            '1.12',
            true,
            chains
        );
        const built = await builder.build();

        const chained = built.outbounds.find(o => o.tag === 'landing-us-链式');
        expect(chained).toBeDefined();
        expect(chained.detour).toBe('relay-1');
        expect(chained.dialer_proxy).toBeUndefined();

        const autoSelect = built.outbounds.find(o => o.tag === '⚡ 自动选择');
        expect(autoSelect.outbounds).toContain('landing-us');
        expect(autoSelect.outbounds).not.toContain('landing-us-链式');

        const nodeSelect = built.outbounds.find(o => o.tag === '🚀 节点选择');
        expect(nodeSelect.outbounds).toContain('landing-us-链式');
    });

    it('Worker HTTP /clash, /singbox, and homepage HTML support proxyChains', async () => {
        const app = createApp({ kv: new MemoryKVAdapter(), logger: console, config: {} });
        const chains = [
            {
                landing: 'landing-us',
                mode: 'group',
                dialer: '🔀 前置中转',
                relays: ['relay-1', 'DIRECT']
            }
        ];
        const query = `config=${encodeURIComponent(SAMPLE_YAML_INPUT)}&proxyChains=${encodeURIComponent(JSON.stringify(chains))}`;

        const clashRes = await app.request(`http://localhost/clash?${query}`);
        expect(clashRes.status).toBe(200);
        const clashBuilt = yaml.load(await clashRes.text());
        expect(clashBuilt.proxies.find(p => p.name === 'landing-us')['dialer-proxy']).toBe('🔀 前置中转');
        expect(clashBuilt.proxies.find(p => p.name === 'landing-us-链式')).toBeUndefined();
        expect(clashBuilt['proxy-groups'].find(g => g.name === '⚡ 自动选择')?.proxies).not.toContain('landing-us');
        expect(clashBuilt['proxy-groups'].find(g => g.name === '🔀 前置中转')?.proxies).toEqual(['relay-1', 'DIRECT']);

        const sbRes = await app.request(`http://localhost/singbox?${query}`);
        expect(sbRes.status).toBe(200);
        const sbBuilt = await sbRes.json();
        expect(sbBuilt.outbounds.find(o => o.tag === 'landing-us')?.detour).toBe('relay-1');

        const homeRes = await app.request('http://localhost/');
        expect(homeRes.status).toBe(200);
        const html = await homeRes.text();
        expect(html).toContain('proxyChainsData()');
        expect(html).toContain('name="proxyChains"');
        expect(html).toContain('x-bind:value="getSerializedJson()"');
        expect(html).toContain('getValidCount()');
        expect(html).not.toContain("this.$watch('chains'");
        expect(html).toContain('refreshNodes');
        expect(html).toContain('availableNodes');
        expect(html).toContain('toggleRelay');
        expect(html).toContain('selectAllRelays');
        expect(html).toContain('onLandingChange');
    });

    it('POST /parse-nodes parses unique node names from share URIs and Clash YAML', async () => {
        const app = createApp({ kv: new MemoryKVAdapter(), logger: console, config: {} });

        const emptyRes = await app.request('http://localhost/parse-nodes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ config: '   ' })
        });
        expect(emptyRes.status).toBe(200);
        expect(await emptyRes.json()).toEqual({ nodes: [] });

        const vmessPayload = Buffer.from(JSON.stringify({
            v: '2',
            ps: 'vmess-relay',
            add: '198.51.100.10',
            port: '443',
            id: '11111111-1111-1111-1111-111111111111',
            aid: '0',
            net: 'tcp',
            tls: 'tls'
        })).toString('base64');

        const shareInput = [
            'anytls://11111111-1111-1111-1111-111111111111@192.0.2.1:8443?insecure=1#relay-1',
            'hysteria2://22222222-2222-2222-2222-222222222222@203.0.113.3:65500?insecure=1#landing-us',
            `vmess://${vmessPayload}`,
            'anytls://11111111-1111-1111-1111-111111111111@192.0.2.1:8443?insecure=1#relay-1'
        ].join('\n');

        const uriRes = await app.request('http://localhost/parse-nodes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ config: shareInput })
        });
        expect(uriRes.status).toBe(200);
        expect(await uriRes.json()).toEqual({
            nodes: ['relay-1', 'landing-us', 'vmess-relay']
        });

        const yamlRes = await app.request('http://localhost/parse-nodes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ config: SAMPLE_YAML_INPUT })
        });
        expect(yamlRes.status).toBe(200);
        expect(await yamlRes.json()).toEqual({
            nodes: ['relay-1', 'relay-2', 'relay-tw', 'landing-us']
        });
    });

    it('formLogicFn exposes accordionSections.proxyChains and notifyInputNodesChanged cleanly', () => {
        const fakeWindow = { APP_TRANSLATIONS: {}, PREDEFINED_RULE_SETS: {} };
        const fn = new Function('window', '(' + formLogicFn.toString() + ')(); return window;');
        const result = fn(fakeWindow);
        const data = result.formData();
        expect(data.accordionSections).toHaveProperty('proxyChains', false);
        expect(typeof data.notifyInputNodesChanged).toBe('function');
        expect(() => data.notifyInputNodesChanged('anytls://test@192.0.2.1:443#relay-1')).not.toThrow();
    });
});
