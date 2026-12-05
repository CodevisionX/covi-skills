import styled from 'styled-components';

import { HomePage } from '@/pages/home';
import { DarkModeToggle } from '@/shared/ui/DarkModeToggle';
import { useTheme } from './theme/useTheme';

export const App = () => {
  const { mode, toggle } = useTheme();

  return (
    <Shell>
      <Header>
        <ProductName>__TITLE__</ProductName>
        <DarkModeToggle isDark={mode === 'dark'} onToggle={toggle} />
      </Header>
      <Main>
        <HomePage />
      </Main>
    </Shell>
  );
};

const Shell = styled.div`
  min-height: 100dvh;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--dimension-x3) var(--dimension-x6);
  background: var(--color-bg-layer-default);
  border-bottom: 1px solid var(--color-stroke-neutral-subtle);
`;

const ProductName = styled.span`
  font-size: var(--font-size-t6);
  font-weight: var(--font-weight-bold);
  color: var(--color-fg-neutral);
`;

const Main = styled.main`
  flex: 1;
  padding: var(--dimension-x8) var(--dimension-x6);
`;
