import { afterEach, describe, expect, it, vi } from 'vitest';
import { type ApiEvent, fetchEvents, parseEventData, toDisasterEvent } from './api';
import { EventKinds, EventLevels, EventSources } from './types';

const BASE_EVENT: ApiEvent = {
  id: '0199f000-0000-7000-8000-000000000001',
  source: EventSources.SafekoreaSms,
  kind: EventKinds.Other,
  title: '재난문자',
  fetchedAt: '2026-09-30T00:00:00Z',
  occurredAt: null,
  level: EventLevels.Info,
};

afterEach(() => vi.unstubAllGlobals());

describe('REST 목록과 SSE 이벤트 변환', () => {
  it.each([
    {
      name: '신·구 지역 혼재',
      fields: {
        regionText: '대구 달성군 구지면 창리, 대구 달성군 구지읍 창리',
        regionCodes: ['2771038021', '2771026821'],
      },
    },
    { name: '코드 중복', fields: { regionCodes: ['2771026821', '2771038021', '2771026821'] } },
    { name: '지역 원문만 수신', fields: { regionText: '경기도 평택시 고덕1동' } },
    { name: '지역 필드 생략', fields: {} },
    {
      name: '소방 출동 좌표',
      fields: { source: EventSources.NfdsFireDispatch, geo: { lat: 35.65, lng: 128.41 }, regionCodes: ['2771026821'] },
    },
  ])('$name', async ({ fields }) => {
    const payload: ApiEvent = { ...BASE_EVENT, ...fields };
    const receivedAt = Date.parse(payload.fetchedAt);
    vi.stubGlobal('window', { location: { origin: 'http://localhost' } });
    vi.stubGlobal('fetch', async () => Response.json([payload]));

    const expected = {
      id: payload.id,
      regionText: payload.regionText,
      regionCodes: payload.regionCodes ?? null,
      geo: payload.geo ?? null,
    };
    const list = await fetchEvents();
    expect(list.map((event) => toDisasterEvent(event, receivedAt))).toMatchObject([expected]);

    const streamed = parseEventData(JSON.stringify(payload));
    expect(streamed).toBeTruthy();
    expect(toDisasterEvent(streamed!, receivedAt)).toMatchObject(expected);
  });
});
