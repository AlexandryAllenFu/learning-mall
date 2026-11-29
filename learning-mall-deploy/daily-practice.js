'use strict';
const dailyPractice = (() => {
  const hour = 3600000;
  const day = 24 * hour;
  const pick = items => items[Math.floor(Math.random() * items.length)];
  const mix = items => {
    const rest = [...items];
    return items.map(() => rest.splice(Math.floor(Math.random() * rest.length), 1)[0]);
  };

  // Each key has its own rotation. Keep the previous draw out of the next round.
  function draw(history, key, items, count = 1) {
    const entry = Object.hasOwn(history, key) ? history[key] : {};
    const used = new Set(entry.used || []);
    const fresh = mix(items.filter(item => !used.has(item.id)));
    const result = fresh.slice(0, count);
    const restarted = result.length < count;
    if (restarted) {
      const last = new Set([...(entry.last || []), ...result.map(item => item.id)]);
      const tail = mix(items.filter(item => !last.has(item.id)));
      result.push(...tail.slice(0, count - result.length));
    }
    const ids = result.map(item => item.id);
    history[key] = {used: restarted ? ids : [...used, ...ids], last: ids};
    return result;
  }

  const scenarios = {
    Technology: ['using facial recognition at campus entrances','letting students choose how apps collect their data','using translation apps in group discussions','replacing printed textbooks with interactive e-books','using automated feedback before a teacher reviews an essay','making lecture recordings available to everyone'],
    Jobs: ['requiring all interns to be paid','letting employees choose a four-day working week','including volunteer experience in hiring decisions','letting recent graduates work remotely','offering promotion based on skills instead of years of service','requiring employers to publish salary ranges'],
    University: ['making first-year mentoring compulsory','letting students design one module of their degree','giving students a vote on how campus facilities are funded','keeping campus libraries open overnight','offering more exchange places to first-year students','requiring a community project before graduation'],
    Communication: ['switching group-project updates from chats to weekly meetings','restricting mobile phones during club meetings','using anonymous feedback in student teams','holding public meetings in more than one language','asking teams to write down decisions after every discussion','giving students training in how to disagree respectfully'],
    Health: ['offering free sports classes to all students','moving morning lectures later to support sleep','adding mental-health days to the attendance policy','showing nutrition information in campus cafés','teaching basic first aid during orientation','providing quiet rooms where students can take short breaks'],
    People: ['starting a programme that pairs older residents with student volunteers','involving young people in local decisions','recognising the unpaid work of people who care for relatives','providing free clubs for people who have just moved to a city','training peer mediators to resolve disagreements','asking students to volunteer outside their usual social groups'],
    Environment: ['charging for single-use takeaway containers','rewarding people who travel to campus by bicycle','repairing university equipment instead of replacing it','turning unused campus land into a wildlife garden','reducing food waste by offering smaller default portions','requiring new campus buildings to collect rainwater'],
    Education: ['allowing students to revise work after receiving a grade','replacing one written exam with a portfolio','offering free small-group tutoring before exams','letting students choose between an oral and a written assessment','teaching a short course on evaluating online sources','including practical projects in every first-year module'],
    Places: ['turning empty shops into public study spaces','making city-centre streets car-free on weekends','protecting old buildings from redevelopment','extending evening buses to neighbourhoods far from campus','converting unused car parks into community gardens','designing public squares with more shelter from hot weather'],
    Change: ['introducing schedule changes one month at a time','letting students trial a new timetable before adoption','combining small community groups into a single organisation','replacing paper-only procedures with digital ones','changing a long-standing campus tradition to include more students','giving students a year to adapt to new graduation requirements']
  };

  function oralPool(topic, part) {
    const stems = part === 'part1'
      ? [
        s => `Would you support ${s}? Give two reasons and a concrete example.`,
        s => `Which matters more when considering ${s}: the potential benefits or the practical costs? Explain and give an example.`,
        s => `Should a small trial come before a wider commitment to ${s}? Defend your view with an example.`
      ] : [
        s => `Who is most likely to benefit from ${s}, and why?`,
        s => `What is one practical obstacle to ${s}? How could it be addressed?`,
        s => `What might change in the longer term as a result of ${s}?`,
        s => `What evidence would help you decide whether ${s} is working?`
      ];
    return scenarios[topic].flatMap((scenario, i) => stems.map((build, j) => ({
      id: `${i}-${j}`, text: build(scenario)
    })));
  }

  function oralRound(history, topics, index, differentTopic) {
    if (index === null) index = Number(draw(history, 'spoken-topics', topics.map((_, i) => ({id: String(i)})))[0].id);
    const part2Index = differentTopic
      ? Number(draw(history, 'follow-up-topics-' + index, topics.map((_, i) => ({id: String(i)})).filter(item => Number(item.id) !== index))[0].id)
      : index;
    const [first, second] = [topics[index], topics[part2Index]];
    return {
      topicIndex: index, part2Index,
      part1: draw(history, `speech:${first}:part1`, oralPool(first, 'part1'), 2),
      part2: draw(history, `speech:${second}:part2`, oralPool(second, 'part2'), 4)
    };
  }

  function essayRound(history, topic) {
    const items = scenarios[topic].map((scenario, i) => ({
      id: String(i), text: `To what extent do you support ${scenario}? Write an argument of about 300 words and consider a counterargument.`
    }));
    return {topic, ...draw(history, 'essay:' + topic, items)[0]};
  }

  const dates = new Intl.DateTimeFormat('sv-SE', {timeZone: 'Asia/Shanghai'});
  const dayKey = (at = Date.now()) => dates.format(at);
  function deadlineTime(value) {
    if (typeof value === 'number') return Number(new Date(value));
    if (typeof value !== 'string') return NaN;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return Date.parse(value + 'T23:59:59+08:00');
    return Date.parse(/^\d{4}-\d{2}-\d{2}T\d\d:\d\d(?::\d\d)?$/.test(value) ? value + '+08:00' : value);
  }

  function allocation(entries, budget, done, worked, now = Date.now()) {
    const remaining = entries.filter(task => Number.isFinite(task.due) && task.due > now && !task.done).map(task => {
      const daysLeft = (task.due - now) / day;
      const officialWeight = Number(String(task.weight).match(/(\d+)\s*%/)?.[1]) || 0;
      const lead = task.id === 'exam-scw1' ? 0 : (task.kind === 'project' ? 3 : task.kind === 'exam' ? 1 : 0.5);
      // Use time left to the preparation target, while retaining some weight for later big exams.
      let target = task.due - lead * day;
      if (task.id === 'exam-scw1') {
        target = deadlineTime(dayKey(task.due - day) + 'T22:30');
      } else if (lead > 0) {
        const workday = dayKey(target);
        const morning = deadlineTime(workday + 'T09:00');
        const evening = deadlineTime(workday + 'T21:00');
        if (target < morning) target = evening - day;
        else target = Math.min(target, evening);
      }
      const remainingMinutes = Math.max(0, task.minutes - (worked[task.id] || 0));
      const urgency = Math.max(0.35, daysLeft - lead + 0.5);
      const priority = daysLeft < 1
        ? 10 + 1 / Math.max(0.05, daysLeft)
        : (1 + officialWeight / 100 + Math.min(0.65, (task.minutes || 0) / 600)) / urgency ** 0.8;
      const calendarDays = Math.max(1, Math.round((deadlineTime(dayKey(Math.max(now, target))) - deadlineTime(dayKey(now))) / day) + 1);
      return {...task, target, priority, remainingMinutes, neededToday: Math.ceil(remainingMinutes / calendarDays),
        minutesToday: Number(done[task.id]) || 0};

    }).sort((a, b) => b.priority - a.priority || a.due - b.due);
    const consumed = Object.values(done).reduce((total, amount) => total + (Number(amount) || 0), 0);
    let available = Math.max(0, budget - consumed);
    const eligible = remaining.filter(task => !task.minutesToday && task.remainingMinutes && Math.floor((task.due - now) / 60000) >= 5);
    // Reserve time for the most urgent deliverable before opening more subjects.
    const byDeadline = [...eligible].sort((a, b) => a.due - b.due);
    function capacity(task) {
      let allocated = 0;
      let slack = Infinity;
      for (const next of byDeadline) {
        allocated += next.minutesToday;
        // All work due by this time must fit before its cutoff, including earlier blocks.
        if (next.due >= task.due) slack = Math.min(slack, Math.floor((next.due - now) / 60000) - allocated);
      }
      return Math.min(task.remainingMinutes, task.minutesToday + Math.max(0, slack));
    }
    const focus = eligible[0];
    if (focus) {
      focus.minutesToday = Math.min(capacity(focus), available, Math.max(budget < 30 ? available : 15, Math.ceil(focus.neededToday / 5) * 5, Math.floor(budget / 10) * 5));
      available -= focus.minutesToday;
    }
    const scheduled = [focus, ...eligible.slice(1, budget < 45 ? 2 : 4)].filter(Boolean);
    for (const task of scheduled.slice(1)) {
      if (available < 10) break;
      task.minutesToday = Math.min(10, capacity(task));
      available -= task.minutesToday;
    }
    while (available >= 5) {
      const next = scheduled.filter(task => task.minutesToday < capacity(task)).sort((a, b) =>
        b.priority / (b.minutesToday + 10) - a.priority / (a.minutesToday + 10))[0];
      if (!next) break;
      const block = Math.min(5, capacity(next) - next.minutesToday);
      next.minutesToday += block;
      available -= block;
    }
    return remaining;
  }

  return {pick, mix, draw, oralRound, essayRound, dayKey, deadlineTime, allocation};
})();
