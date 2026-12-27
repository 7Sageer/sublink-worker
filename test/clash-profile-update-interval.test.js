import { afterEach, describe, expect, it, vi } from 'vitest';
import yaml from 'js-yaml';
import { createApp } from '../src/app/createApp.jsx';
import { MemoryKVAdapter } from '../src/adapters/kv/memoryKv.js';
import { encodeBase64 } from '../src/utils.js';

const subscription = 'https://feed.example/sub';
const node = 'trojan://demo@node.example:443?security=tls#HK-01';
const userinfo = 'upload=1; download=2; total=100';
const clashUrl = input => 'https://worker.example/clash?config=' + encodeURIComponent(input);
const createTestApp = () => createApp({ kv: new MemoryKVAdapter() });

describe('Clash profile update interval', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('preserves hours alongside traffic info for a Base64 subscription', async () => {
        const app = createTestApp();
        vi.stubGlobal('fetch', async () => new Response(encodeBase64(node), {
            headers: { 'Profile-Update-Interval': '6', 'Subscription-Userinfo': userinfo }
        }));

        const response = await app.request(clashUrl(subscription));
        expect(response.status).toBe(200);
        expect(response.headers.get('profile-update-interval')).toBe('6');
        expect(response.headers.get('subscription-userinfo')).toBe(userinfo);
        expect(yaml.load(await response.text()).proxies[0].name).toBe('HK-01');
    });

    it('keeps the profile interval separate from provider timers after a short-link redirect', async () => {
        const app = createTestApp();
        const upstream = 'proxies:\n  - {name: HK-01, type: trojan, server: node.example, port: 443, password: demo}';
        vi.stubGlobal('fetch', async () => new Response(upstream, {
            headers: { 'profile-update-interval': '2' }
        }));

        const saved = await app.request('https://worker.example/shorten-v2', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: clashUrl(subscription), shortCode: 'demo' })
        });
        expect(saved.status).toBe(200);
        const redirect = await app.request('https://worker.example/c/demo');
        expect(redirect.status).toBe(302);
        const response = await app.request(redirect.headers.get('location'));
        expect(response.headers.get('profile-update-interval')).toBe('2');
        const config = yaml.load(await response.text());
        const [provider] = Object.values(config['proxy-providers']);
        expect(provider.interval).toBe(3600);
        expect(provider['health-check'].interval).toBe(300);
    });

    it('takes the first valid interval independently of the first traffic header', async () => {
        const app = createTestApp();
        const headers = [
            { 'subscription-userinfo': userinfo, 'profile-update-interval': '2h' },
            { 'profile-update-interval': '3' },
            { 'profile-update-interval': '12' }
        ];
        vi.stubGlobal('fetch', async () => new Response(node, { headers: headers.shift() }));

        const urls = [1, 2, 3].map(id => subscription + id).join('\n');
        const response = await app.request(clashUrl(urls));
        expect(response.headers.get('profile-update-interval')).toBe('3');
        expect(response.headers.get('subscription-userinfo')).toBe(userinfo);
    });

    it('preserves an explicit zero and never leaks it to another request', async () => {
        const app = createTestApp();
        vi.stubGlobal('fetch', async () => new Response(node, {
            headers: { 'profile-update-interval': '0' }
        }));

        const remote = await app.request(clashUrl(subscription));
        expect(remote.headers.get('profile-update-interval')).toBe('0');
        const inline = await app.request(clashUrl(node));
        expect(inline.headers.has('profile-update-interval')).toBe(false);
    });

    it.each([null, '', '-1', '1.5', '1, 2', '18446744073709551615'])(
        'omits missing or invalid hours (%s) without dropping nodes', async (value) => {
            const app = createTestApp();
            const headers = value === null ? {} : { 'profile-update-interval': value };
            vi.stubGlobal('fetch', async () => new Response(node, { headers }));

            const response = await app.request(clashUrl(subscription));
            expect(response.headers.has('profile-update-interval')).toBe(false);
            expect(await response.text()).toContain('HK-01');
        }
    );
});
