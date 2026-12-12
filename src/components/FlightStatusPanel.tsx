import { ArrowRight, ExternalLink, Plane, RefreshCw } from 'lucide-react';
import flights from '../../data/flights.json';
import type { LiveUpdatesData } from '../types/trip';
import './flight-status.css';

const STATUS_LABEL = {
  scheduled: '计划起飞',
  on_time: '准点',
  delayed: '延误',
  boarding: '正在登机',
  departed: '已起飞',
  landed: '已抵达',
  cancelled: '已取消',
  diverted: '备降',
};

interface Props {
  live: LiveUpdatesData | null;
  dayId?: string;
  isOnline: boolean;
  onRefresh: () => void;
}

export function FlightStatusPanel({ live, dayId, isOnline, onRefresh }: Props) {
  const visibleFlights = dayId ? flights.filter((flight) => flight.dayId === dayId) : flights;
  if (!visibleFlights.length) return null;

  return (
    <section className="section flight-section" aria-label="亚航航班">
      <div className="section-head">
        <h2 className="section-title"><Plane size={18} aria-hidden="true" /> 亚航航班</h2>
        <button type="button" className="section-link" onClick={onRefresh} disabled={!isOnline}>
          <RefreshCw size={14} aria-hidden="true" /> 刷新巡检
        </button>
      </div>
      <div className="flight-cards">
        {visibleFlights.map((flight) => {
          const record = live?.flightUpdates?.find((update) =>
            update.code === flight.code && update.date === flight.date
            && update.from === flight.departure.iata && update.to === flight.arrival.iata
          );
          const age = record ? Date.now() - Date.parse(record.checkedAt) : Infinity;
          const update = isOnline && age >= 0 && age <= 90 * 60_000 ? record : undefined;
          let dynamicNote = '柜台、登机口等待航司或机场公布，请用官方入口查询。';
          if (!isOnline) dynamicNote = '当前离线，显示订单计划。';
          else if (live?.lastCloudCheck?.status === 'skipped_no_key') dynamicNote = '云端巡检未启用，航班实时动态请从官方入口查询。';
          else if (record && !update) dynamicNote = '此前巡检记录已过时，请从官方入口查询。';
          else if (live?.lastCloudCheck?.status === 'error') dynamicNote = '本次巡检失败，航班实时动态请从官方入口查询。';

          const links = [
            ['亚航官网查状态', 'https://www.airasia.cn/flightstatus/'],
            [flight.airportLinkLabel, flight.airportUrl],
            ['第三方航班追踪', flight.trackerUrl],
          ];
          const airports = [
            { ...flight.departure, terminal: update?.departureTerminal ?? flight.departure.terminal },
            { ...flight.arrival, terminal: update?.arrivalTerminal ?? flight.arrival.terminal },
          ];
          const details = [
            ['值机柜台', update?.checkInCounter],
            ['登机口', update?.departureGate],
            ['到达登机口', update?.arrivalGate],
            ['行李转盘', update?.baggageBelt],
            ['预计起飞', update?.estimatedDeparture],
            ['预计到达', update?.estimatedArrival],
            ['实际起飞', update?.actualDeparture],
            ['实际到达', update?.actualArrival],
          ];

          return (
            <article className="flight-card" key={flight.code}>
              <header className="flight-card-head">
                <div><strong>{flight.code}</strong> <span>{flight.label} · {flight.date}</span></div>
                <span className="flight-badge">
                  {update?.status ? STATUS_LABEL[update.status] : '订单计划'}
                </span>
              </header>
              <div className="flight-route tabular">
                {airports.map((airport, index) => (
                  <div key={airport.iata}>
                    {index === 1 && <ArrowRight className="flight-route-arrow" size={18} aria-hidden="true" />}
                    <span className="flight-airport-time">{airport.time}</span>
                    <span className="flight-airport-code">{airport.iata} · {airport.terminal}</span>
                    <span className="flight-airport-name">{airport.name}</span>
                  </div>
                ))}
              </div>
              <p className="flight-note">计划时间均为当地时间（UTC+8）。</p>
              <dl className="flight-details">
                {details.map(([label, value], i) => (i < 2 || value) && (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value?.replace('T', ' ') || '待公布'}</dd>
                  </div>
                ))}
              </dl>
              <p className="flight-note">{update
                ? `联网巡检参考 · ${update.checkedAt.replace('T', ' ').slice(0, 16)}（UTC+8）。请以航司和机场大屏为准。`
                : dynamicNote}</p>
              {flight.counterHint && !update?.checkInCounter && <p className="flight-note">{flight.counterHint}</p>}
              <div className="flight-links">
                {links.map(([label, url]) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer">{label}<ExternalLink size={12} aria-hidden="true" /></a>
                ))}
                {flight.arrivalAirportUrl && <a href={flight.arrivalAirportUrl} target="_blank" rel="noreferrer">吉隆坡 T2 官方到达航班板<ExternalLink size={12} aria-hidden="true" /></a>}
                {update?.source && <a href={update.source.url} target="_blank" rel="noreferrer">巡检出处<ExternalLink size={12} aria-hidden="true" /></a>}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
