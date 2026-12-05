import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { HomePage } from './HomePage';

describe('HomePage', () => {
  it('받은 것 목록을 그린다', () => {
    const html = renderToString(<HomePage />);

    expect(html).toContain('받은 것');
  });
});
