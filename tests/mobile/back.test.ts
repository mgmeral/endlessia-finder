/** MOB-002.1: the Android back button order (03 §3). */
import { describe, expect, it, vi } from 'vitest';
import { BackStack } from '../../src/mobile/back';

describe('BackStack', () => {
  it('closes the topmost open layer first, then the one below', () => {
    const b = new BackStack();
    const order: string[] = [];
    b.push(() => order.push('sheet'));
    b.push(() => order.push('dialog'));
    const fallback = vi.fn(() => 'tab' as const);
    expect(b.press(fallback)).toBe('layer');
    expect(order).toEqual(['dialog']);
    expect(fallback).not.toHaveBeenCalled();
  });

  it('a layer that closed itself is no longer pressed', () => {
    const b = new BackStack();
    const sheet = vi.fn();
    const remove = b.push(sheet);
    remove();
    expect(b.size).toBe(0);
    expect(b.press(() => 'exit')).toBe('exit');
    expect(sheet).not.toHaveBeenCalled();
  });

  it('removing a lower layer keeps the order of the rest', () => {
    const b = new BackStack();
    const seen: string[] = [];
    const removeA = b.push(() => seen.push('a'));
    b.push(() => seen.push('b'));
    removeA();
    b.press(() => 'exit');
    expect(seen).toEqual(['b']);
  });

  it('removing twice is harmless', () => {
    const b = new BackStack();
    const remove = b.push(() => {});
    b.push(() => {});
    remove();
    remove();
    expect(b.size).toBe(1);
  });

  it('with nothing open the shell decides: another tab goes to Explore, Explore leaves the app', () => {
    const b = new BackStack();
    let tab = 'journal';
    const shell = () => {
      if (tab !== 'explore') {
        tab = 'explore';
        return 'tab' as const;
      }
      return 'exit' as const;
    };
    expect(b.press(shell)).toBe('tab');
    expect(tab).toBe('explore');
    expect(b.press(shell)).toBe('exit');
  });
});
