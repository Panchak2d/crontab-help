const FAQ: { q: string; a: string }[] = [
  {
    q: 'What does */5 * * * * mean?',
    a: 'It runs every 5 minutes. The five fields are minute, hour, day of month, month and day of week, and */5 in the first field means every fifth minute.',
  },
  {
    q: 'What is the difference between Unix, Quartz and AWS EventBridge cron?',
    a: 'Unix cron has 5 fields. Quartz has 6 or 7: seconds come first and an optional year comes last. AWS EventBridge has 6 required fields with the year last, and you must put ? in either day-of-month or day-of-week. Quartz and EventBridge also number weekdays 1–7 instead of 0–6.',
  },
  {
    q: 'What time zone does GitHub Actions cron use?',
    a: 'UTC by default. Scheduled workflows also run only from the latest commit on the default branch, and the shortest interval is once every 5 minutes.',
  },
  {
    q: 'Why did my scheduled GitHub Actions workflow not run on time?',
    a: 'Scheduled runs can be delayed when GitHub is under heavy load, especially at the start of the hour. Also check that the workflow file is on the default branch. Schedules in public repositories can be disabled after a long period without activity.',
  },
  {
    q: 'Does AWS EventBridge cron use my local time?',
    a: 'EventBridge scheduled rules evaluate cron expressions in UTC. Use the timezone field next to the run list to see what that means in your own zone.',
  },
  {
    q: 'Is my cron expression sent to a server?',
    a: 'No. Parsing, descriptions and run times are all calculated in your browser, and no account is needed.',
  },
];

export function AboutSection() {
  return (
    <section className="about" aria-labelledby="about-title">
      <h2 id="about-title" className="about-title">What is crontab.help?</h2>
      <p>
        crontab.help is a free cron expression decoder and generator. Paste a schedule such as{' '}
        <code>0 9 * * 1-5</code> and it tells you in plain English when it runs, lists the next 10 run times in
        any time zone, and warns you about common mistakes before you ship the schedule.
      </p>

      <h3 className="about-subtitle">Where can you use it?</h3>
      <p>
        Cron expressions schedule recurring jobs in Linux and Unix <code>crontab</code> files, in Kubernetes CronJobs,
        in GitHub Actions <code>schedule:</code> triggers, in AWS EventBridge scheduled rules, and in Quartz Scheduler and
        Spring <code>@Scheduled</code> tasks. Each one uses a slightly different dialect, so switch the format tab above the
        input and the field layout, validation and weekday numbering follow.
      </p>

      <h3 className="about-subtitle">Why use crontab.help instead of other cron tools?</h3>
      <p>
        A wrong cron expression fails silently: the job runs at the wrong time, or never. crontab.help is built to catch
        that before production, for the scheduler you actually use:
      </p>
      <ul className="about-list">
        <li><strong>Four dialects in one place.</strong> Unix, GitHub Actions, Quartz and AWS EventBridge each get their own field layout and validation, and switching tabs converts simple expressions for you.</li>
        <li><strong>Next 10 runs in any time zone.</strong> See exactly when the job fires, not just what the expression says.</li>
        <li><strong>Mistake warnings.</strong> Skipped short months, Unix day-of-month plus day-of-week, and GitHub Actions schedules tighter than 5 minutes are flagged.</li>
        <li><strong>Build without memorising syntax.</strong> The schedule builder and presets write the expression for the current format.</li>
        <li><strong>38 languages.</strong> Read the explanation in your own language.</li>
        <li><strong>Private, free and open source.</strong> Everything runs in your browser, with no account, under the MIT license.</li>
        <li><strong>Shareable links.</strong> Paste one into a pull request and everyone sees the same schedule.</li>
      </ul>

      <h3 className="about-subtitle">Frequently asked questions</h3>
      <dl className="faq">
        {FAQ.map(item => (
          <div key={item.q} className="faq-item">
            <dt>{item.q}</dt>
            <dd>{item.a}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
