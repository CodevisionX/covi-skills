import styled from 'styled-components';

import { Badge } from '@/shared/ui/Badge';
import { Button } from '@/shared/ui/Button';
import { BaseCard } from '@/shared/ui/Card';

const INSTALLED = [
  {
    name: '토큰·전역 스타일',
    detail: '색·글자·간격 토큰과 Pretendard 글꼴',
  },
  {
    name: '라이트·다크 테마',
    detail: '오른쪽 위 버튼으로 바꿔 볼 수 있어요',
  },
  {
    name: '기본 컴포넌트',
    detail:
      'Button · Badge · Card · DarkModeToggle · KpiCard · Modal · Spinner',
  },
  {
    name: '검사 스크립트',
    detail: 'npm run check:tokens · npm run check:kit',
  },
];

export const HomePage = () => (
  <Page>
    <Heading>프론트 세팅을 마쳤어요</Heading>
    <Lead>
      covi-ui-kit 레지스트리에서 받은 디자인 시스템 위에서 화면을 만들어요.
      컴포넌트는 만들기 전에 레지스트리에서 먼저 찾아요.
    </Lead>
    <BaseCard title="받은 것">
      <List>
        {INSTALLED.map((item) => (
          <Row key={item.name}>
            <Badge variant="success">받음</Badge>
            <RowName>{item.name}</RowName>
            <RowDetail>{item.detail}</RowDetail>
          </Row>
        ))}
      </List>
    </BaseCard>
    <Actions>
      <Button variant="primary">주 버튼</Button>
      <Button variant="outline">보조 버튼</Button>
    </Actions>
  </Page>
);

const Page = styled.div`
  max-width: 960px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: var(--dimension-x5);
`;

const Heading = styled.h1`
  font-size: var(--font-size-t10);
  font-weight: var(--font-weight-bold);
  color: var(--color-fg-neutral);
`;

const Lead = styled.p`
  font-size: var(--font-size-t5);
  line-height: var(--line-height-relaxed);
  color: var(--color-fg-neutral-muted);
`;

const List = styled.ul`
  list-style: none;
  display: flex;
  flex-direction: column;
`;

const Row = styled.li`
  display: grid;
  grid-template-columns: auto 160px 1fr;
  align-items: center;
  gap: var(--dimension-x4);
  padding: var(--dimension-x3) 0;
  border-top: 1px solid var(--color-stroke-neutral-subtle);

  &:first-child {
    border-top: none;
  }
`;

const RowName = styled.span`
  font-size: var(--font-size-t5);
  font-weight: var(--font-weight-semibold);
  color: var(--color-fg-neutral);
`;

const RowDetail = styled.span`
  font-size: var(--font-size-t4);
  color: var(--color-fg-neutral-subtle);
`;

const Actions = styled.div`
  display: flex;
  gap: var(--dimension-x3);
`;
