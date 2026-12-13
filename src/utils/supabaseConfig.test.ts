import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SUPABASE_ANON_KEY,
  DEFAULT_SUPABASE_URL,
  resolveSupabaseAnonKey,
  resolveSupabaseUrl,
} from './supabaseConfig.ts';

test('resolveSupabaseUrl strips accidental brackets, quotes, and markdown wrappers', () => {
  assert.equal(
    resolveSupabaseUrl('[https://qzkrphgdjpawxschhvnj.supabase.co]'),
    'https://qzkrphgdjpawxschhvnj.supabase.co'
  );
  assert.equal(
    resolveSupabaseUrl(' "https://myproj.supabase.co/" '),
    'https://myproj.supabase.co'
  );
  assert.equal(
    resolveSupabaseUrl('[link](https://customproj.supabase.co)'),
    'https://customproj.supabase.co'
  );
});

test('resolveSupabaseUrl falls back cleanly for invalid, empty, or placeholder values', () => {
  assert.equal(resolveSupabaseUrl(''), DEFAULT_SUPABASE_URL);
  assert.equal(resolveSupabaseUrl('not-a-url'), DEFAULT_SUPABASE_URL);
  assert.equal(resolveSupabaseUrl('https://your-project-id.supabase.co'), DEFAULT_SUPABASE_URL);
  assert.equal(resolveSupabaseUrl(undefined), DEFAULT_SUPABASE_URL);
});

test('resolveSupabaseAnonKey trims wrappers and rejects placeholders', () => {
  assert.equal(
    resolveSupabaseAnonKey(' [sb_publishable_abc123] '),
    'sb_publishable_abc123'
  );
  assert.equal(
    resolveSupabaseAnonKey('your-supabase-publishable-or-anon-key'),
    DEFAULT_SUPABASE_ANON_KEY
  );
  assert.equal(resolveSupabaseAnonKey(''), DEFAULT_SUPABASE_ANON_KEY);
});
