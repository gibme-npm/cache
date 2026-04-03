// Copyright (c) 2018-2025, Brandon Lehmann <brandonlehmann@gmail.com>
//
// Permission is hereby granted, free of charge, to any person obtaining a copy
// of this software and associated documentation files (the "Software"), to deal
// in the Software without restriction, including without limitation the rights
// to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
// copies of the Software, and to permit persons to whom the Software is
// furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all
// copies or substantial portions of the Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
// IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
// FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
// AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
// LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
// OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
// SOFTWARE.

import * as assert from 'assert';
import { describe, it, before, after } from 'node:test';
import { Redis, Memory, Database } from '../src';

const engines = [Memory, Redis, Database];

for (const Engine of engines) {
    describe(Engine.type, async () => {
        const storage = new Engine();

        before(async () => {
            try {
                await storage.connect();

                await storage.clear();
            } catch {}
        });

        after(async () => {
            try {
                await storage.disconnect();
            } catch {}
        });

        const test = <Key = any, Value = any>(key: Key, value: Value) => {
            after(async () => {
                if (storage.isReady) {
                    await storage.clear();
                }
            });

            it('Set', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.set(key, value);

                assert.equal(await storage.includes(key), true);
            });

            it('Includes', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                assert.equal(await storage.includes(key), true);
            });

            it('Get', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                const data = await storage.get(key);

                assert.deepEqual(data, value);
            });

            it('Keys', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                const keys = [key];

                const _keys = await storage.keys<Key>();

                assert.deepEqual(keys, _keys);
            });

            it('List', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                const records = new Map<Key, Value>();

                records.set(key, value);

                const _records = await storage.list<Value, Key>();

                assert.deepEqual(records, _records);
            });

            it('Remove', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.del('test');

                assert.equal(await storage.includes('test'), false);
            });

            it('Clear', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.clear();

                assert.equal(await storage.includes(key), false);
            });

            it('MSet', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.mset<Value, Key>([key], [value]);

                assert.equal(await storage.includes(key), true);
            });

            it('MDel', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.mdel<Key>([key]);

                assert.equal(await storage.includes(key), false);
            });

            it('Take', { skip: false }, async (t) => {
                if (!storage.isReady) {
                    return t.skip('storage not ready');
                }

                await storage.set(key, value);

                const _value = await storage.take<Value>(key);

                assert.deepEqual(value, _value);
                assert.equal(await storage.includes(key), false);
            });
        };

        describe('Simple Keys', async () => {
            const key = 'test_key';

            describe('Simple Values', async () => {
                test(key, true);
            });

            describe('Complex Values', async () => {
                test(key, { value: true, value1: 9, value3: 9.4, value4: 'test' });
            });
        });

        describe('Complex Keys', async () => {
            const key = { key: 'test' };

            describe('Simple Values', async () => {
                test(key, true);
            });

            describe('Complex Values', async () => {
                test(key, { value: true, value1: 9, value3: 9.4, value4: 'test' });
            });
        });
    });
}
