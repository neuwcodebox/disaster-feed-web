import type { DisasterEvent } from '../types';

const EventRegionText = ({ event }: { event: DisasterEvent }) => {
  const region = event.regionText?.trim();
  if (!region || event.title.includes(region) || event.content?.includes(region)) {
    return null;
  }

  return (
    <p className="mt-1 text-[11px] leading-snug text-slate-400 whitespace-pre-wrap wrap-break-word">
      송출 지역 · {event.regionText}
    </p>
  );
};

export default EventRegionText;
