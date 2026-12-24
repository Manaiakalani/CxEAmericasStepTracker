import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const workerSource = readFileSync(path.resolve(__dirname, '../sw.js'), 'utf8');

type WorkerContext = vm.Context & {
    __url?: URL;
    __request?: Request;
    fetch: typeof fetch;
};

function loadWorker(): WorkerContext {
    const context = vm.createContext({
        self: {
            addEventListener: () => undefined,
            location: { origin: 'https://tracker.example' },
        },
        caches: {
            match: async () => undefined,
            open: async () => {
                throw new Error('Cache Storage should not be used by this request');
            },
        },
        fetch: async () => new Response('network', { status: 200 }),
        Response,
        console: { log: () => undefined, warn: () => undefined, error: () => undefined },
    }) as WorkerContext;
    vm.runInContext(workerSource, context);
    return context;
}

function strategyFor(
    context: WorkerContext,
    url: string,
    request: { mode?: string; destination?: string } = {},
): string {
    context.__url = new URL(url);
    context.__request = request as Request;
    return vm.runInContext('getCacheStrategy(__url, __request)', context) as string;
}

test.describe('service worker cache routing', () => {
    test('matches app path rules using pathname, not hostname', () => {
        const context = loadWorker();

        expect(strategyFor(context, 'https://unrelated.example/script.js')).toBe('stale-while-revalidate');
        expect(strategyFor(context, 'https://script.js.example/other.js')).toBe('network-first');
        expect(strategyFor(context, 'https://unrelated.example/nested/script.js')).toBe('network-first');
    });

    test('uses cache-first only for versioned static assets', () => {
        const context = loadWorker();

        expect(strategyFor(context, 'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css')).toBe('cache-first');
        expect(strategyFor(context, 'https://tracker.example/assets/index-DvsVepPu.js')).toBe('cache-first');
        expect(strategyFor(context, 'https://tracker.example/script.js?v=20261224')).toBe('cache-first');
        expect(strategyFor(context, 'https://tracker.example/script.js')).toBe('stale-while-revalidate');
        expect(strategyFor(context, 'https://tracker.example/data.json?v=20261224')).toBe('network-first');
    });

    test('keeps APIs and Supabase out of Cache Storage', async () => {
        const context = loadWorker();

        for (const url of [
            'https://axigvpikurpqhmuwajkm.supabase.co/rest/v1/step_tracker_users',
            'https://api.open-meteo.com/v1/forecast?latitude=1',
            'https://tracker.example/api/steps',
        ]) {
            expect(strategyFor(context, url)).toBe('network-only');
        }

        let cacheMode: RequestCache | undefined;
        context.fetch = async (_request, init) => {
            cacheMode = init?.cache;
            return new Response('{"ok":true}', { status: 200 });
        };
        context.__url = new URL('https://axigvpikurpqhmuwajkm.supabase.co/rest/v1/step_tracker_users');
        context.__request = new Request(context.__url);
        const response = await vm.runInContext('handleRequest(__request, __url)', context) as Response;

        expect(response.status).toBe(200);
        expect(cacheMode).toBe('no-store');
    });

    test('uses network-first for navigations', () => {
        const context = loadWorker();

        expect(strategyFor(context, 'https://tracker.example/', { mode: 'navigate', destination: 'document' })).toBe('network-first');
        expect(strategyFor(context, 'https://tracker.example/index.html', { mode: 'navigate', destination: 'document' })).toBe('network-first');
    });

    test('returns an explicit offline error for non-navigation failures', async () => {
        const context = loadWorker();
        context.__request = { destination: 'script' } as Request;
        const response = await vm.runInContext('handleFallback(__request)', context) as Response;

        expect(response.status).toBe(503);
        expect(response.headers.get('Cache-Control')).toBe('no-store');
        expect(await response.text()).toContain('Offline');
    });
});
