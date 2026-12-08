interface Props {
  warnings: string[];
  hourly: number[] | null;
}

export function Insights({ warnings, hourly }: Props) {
  const total = hourly ? hourly.reduce((a, b) => a + b, 0) : 0;
  const peak = hourly ? Math.max(...hourly) : 0;
  const strip = hourly && total > 0 ? hourly : null;
  if (warnings.length === 0 && !strip) return null;

  return (
    <div className="insights">
      {warnings.length > 0 && (
        <ul className="insights-warnings" role="status">
          {warnings.map(w => <li key={w}>{w}</li>)}
        </ul>
      )}
      {strip && (
        <div className="day-strip">
          <p className="day-strip-title">
            Fires <strong>{total.toLocaleString('en-US')}</strong> {total === 1 ? 'time' : 'times'} in the next 24 hours
          </p>
          <div
            className="day-strip-bars"
            role="img"
            aria-label={`Runs per hour over the next 24 hours, ${total} in total`}
          >
            {strip.map((count, hour) => (
              <span
                key={hour}
                className={`day-strip-bar${count > 0 ? ' day-strip-bar--on' : ''}`}
                style={{ height: `${count > 0 ? Math.max((count / peak) * 100, 8) : 4}%` }}
                title={`+${hour}h: ${count} ${count === 1 ? 'run' : 'runs'}`}
              />
            ))}
          </div>
          <div className="day-strip-axis" aria-hidden="true"><span>now</span><span>+12h</span><span>+24h</span></div>
        </div>
      )}
    </div>
  );
}
