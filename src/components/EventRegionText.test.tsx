import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { type DisasterEvent, EventKinds, EventLevels, EventSources } from '../types';
import CategoryEventCard from './CategoryEventCard';
import Sidebar from './Sidebar';

const REGION = '대구 달성군 구지면 창리, 대구 달성군 구지읍 창리';
const EVENT: DisasterEvent = {
  id: 'test',
  title: '재난문자',
  sourceId: EventSources.SafekoreaSms,
  source: '행안부',
  kind: EventKinds.Other,
  category: '기타',
  level: EventLevels.Info,
  timestamp: 0,
  receivedAtMs: 0,
  regionText: REGION,
  regionCodes: null,
  geo: null,
};

describe.each([
  { name: '타임라인', render: (event: DisasterEvent) => <Sidebar events={[event]} /> },
  { name: '카테고리 카드', render: (event: DisasterEvent) => <CategoryEventCard event={event} isPrimary={false} /> },
])('$name 송출 지역', ({ render }) => {
  it('본문과 코드가 없어도 복수 지역 원문 전체를 표시한다', () => {
    const html = renderToStaticMarkup(render(EVENT));
    expect(html).toContain('송출 지역');
    expect(html).toContain(REGION);
  });

  it.each([
    { title: REGION },
    { content: `${REGION} 주민은 대피하시기 바랍니다.` },
  ])('제목이나 본문에 있는 원문을 중복 표시하지 않는다', (overrides) => {
    const html = renderToStaticMarkup(render({ ...EVENT, ...overrides }));
    expect(html).toContain(REGION);
    expect(html).not.toContain('송출 지역');
  });

  it.each([undefined, '   '])('지역 원문이 비어 있으면 라벨을 생략한다', (regionText) => {
    expect(renderToStaticMarkup(render({ ...EVENT, regionText }))).not.toContain('송출 지역');
  });
});
