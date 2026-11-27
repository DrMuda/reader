// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ActionMenu } from '../src/ui/action-menu.tsx';

function media(matches: boolean): typeof window.matchMedia {
  return ((query: string) => ({
    matches,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  })) as typeof window.matchMedia;
}

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('ActionMenu', () => {
  it('uses the shared bottom sheet on a phone and closes before running an action', async () => {
    vi.stubGlobal('matchMedia', media(true));
    const selected = vi.fn();
    const host = document.createElement('div');
    document.body.append(host);
    const root = createRoot(host);

    await act(async () => {
      root.render(
        <ActionMenu
          label="书籍操作"
          title="《测试小说》"
          items={[{ label: '移出书架', danger: true, onSelect: selected }]}
        />,
      );
    });
    await act(async () => host.querySelector<HTMLButtonElement>('.action-menu-trigger')!.click());

    const sheet = document.querySelector<HTMLDialogElement>('.sheet[data-size="compact"]');
    expect(sheet?.querySelector('h2')?.textContent).toBe('《测试小说》');
    expect(document.querySelector('.action-menu')).toBeNull();

    await act(async () => sheet!.querySelector<HTMLButtonElement>('[role="menuitem"]')!.click());
    expect(selected).toHaveBeenCalledOnce();
    expect(document.querySelector('.sheet')).toBeNull();

    await act(async () => root.unmount());
  });
});
