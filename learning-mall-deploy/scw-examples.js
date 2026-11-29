'use strict';

// In scenario order from daily-practice.js: policy, who benefits, trade-off, safeguard, measure.
const scwCases = {
  Technology: [
    ['facial recognition at campus entrances','security staff might verify access faster','face scans create lasting privacy risks','keep student cards as the default and offer an opt-out','entry wait times and unauthorised access reports'],
    ['giving students control over app data collection','students can protect sensitive information','too many settings can confuse users','offer privacy-friendly defaults with a short explanation','whether students understand and use the controls'],
    ['translation apps in group discussions','students working in a second language can join in sooner','an inaccurate translation can reverse the intended meaning','ask speakers to restate important decisions in plain English','participation rates and corrections to group decisions'],
    ['replacing printed books with interactive e-books','readers can use searchable text and accessibility tools','screen fatigue and internet access could limit use','keep an offline edition and a print option','accessibility complaints and performance on the same reading tasks'],
    ['giving automated comments before teacher feedback','students receive an early chance to revise','the tool may misread a clear but unusual argument','ask students to verify each suggestion against the rubric','how many useful revisions directly address the rubric'],
    ['opening lecture recordings to a wider audience','students who miss a class can catch up','recordings may capture identifiable classroom contributions','edit out student contributions and provide captions','accessibility requests and students’ ability to explain key ideas']
  ],
  Jobs: [
    ['requiring paid internships','students without financial support can afford to take part','some small employers may offer fewer places','give small organisations a limited subsidy tied to mentoring','the number of placements and the income mix of applicants'],
    ['letting employees opt into a four-day week','workers gain more control over their time','clients may struggle to reach a team on its closed day','stagger days off while keeping service coverage','service waiting times and staff wellbeing'],
    ['recognising volunteering in hiring','applicants with less formal work experience can demonstrate useful skills','unpaid opportunities are unequally available','assess concrete skills and accept equivalent experience from paid work or caring','whether hiring outcomes broaden without a drop in job performance'],
    ['letting new graduates work remotely','graduates outside major cities can accept more jobs','new staff may get less informal feedback','arrange a named mentor and regular live check-ins','first-year retention and time to work independently'],
    ['promoting employees based on skills','employees can progress when they demonstrate readiness','subjective evaluation can favour visible staff','publish a skills rubric and review decisions across teams','promotion patterns and reviewers’ agreement on the same cases'],
    ['publishing salary ranges','applicants can decide whether a role meets their needs before applying','an extremely wide range could be misleading','require a realistic band for the specific grade','salary offers compared with the advertised range']
  ],
  University: [
    ['requiring first-year mentoring','new students can ask practical questions early','poorly matched mentors can make the meetings unhelpful','allow students to change mentors after a trial meeting','attendance and whether students resolve their first-term problems'],
    ['letting students design one module','students can build a project around an academic interest','a self-designed module may omit essential foundations','require a supervisor to approve learning goals and assessment','the quality of final projects against common criteria'],
    ['giving students a campus budget vote','students can direct funds toward daily problems they experience','high-turnout groups may dominate smaller groups','reserve fair representation and publish each proposal’s cost','turnout across groups and whether funded projects are used'],
    ['keeping the library open overnight','students with late schedules gain a quiet study space','staffing costs and fatigue may outweigh the demand','open one monitored floor initially during exams','hourly attendance and staffing costs'],
    ['expanding first-year exchange places','students can gain earlier exposure to other academic settings','they may leave before building a support network at home','pair participants with an adviser before and after the exchange','withdrawal rates and successful credit transfers'],
    ['requiring a community project','students can apply what they learn in a real setting','partners may have to supervise short projects that bring little value','let local partners choose the project goals and evaluation','partner feedback and whether the work is used afterwards']
  ],
  Communication: [
    ['replacing group chats with weekly project meetings','team members can resolve ambiguity through real-time discussion','it is harder to coordinate a time for everyone','keep a written action list for people who cannot attend','missed decisions and tasks completed on time'],
    ['limiting phones at club meetings','participants can listen without constant interruptions','some members need phones for accessibility or emergencies','agree on a focus period with explicit exceptions','interruptions and participation during discussions'],
    ['using anonymous feedback in teams','quieter team members can raise concerns more easily','anonymous comments may become vague or personal','use specific prompts focused on observable behaviour','the share of comments that lead to a practical change'],
    ['holding multilingual public meetings','residents can take part in the language they know best','interpretation may slow down discussion and strain the budget','share translated summaries and provide interpretation for key agenda items','speaking time and participation across language groups'],
    ['recording team decisions in writing','absent team members can see what changed and who owns each task','long minutes add work that may be ignored','limit the notes to decisions, owners and deadlines','how often people miss or duplicate assigned work'],
    ['training students to disagree respectfully','teams can challenge weak ideas without attacking each other','a generic lecture may have little effect in real discussions','practise a role-play using a disagreement from class','participation in debates and ratings of respectful feedback']
  ],
  Health: [
    ['offering free sports classes','students on a tight budget can try regular exercise','popular sessions may fill before beginners can sign up','reserve some places for newcomers and offer different levels','attendance and repeat participation among beginners'],
    ['moving lectures later','students with early commutes may get more sleep','a later finish may clash with work or childcare','pilot a later start in one module with timetable alternatives','sleep diaries, attendance and reported clashes'],
    ['allowing mental-health days','students can ask for short support without explaining sensitive details','missed labs can be difficult to make up safely','provide a private request process and scheduled make-up options','unplanned absences and rates of successful make-up work'],
    ['displaying café nutrition information','students can compare meals before choosing them','detailed labels may be hard to interpret quickly','list clear portions and include allergen information','whether customers can accurately interpret the labels'],
    ['teaching first aid at orientation','new students gain basic confidence in responding to emergencies','a one-off demonstration can be quickly forgotten','include supervised practice and offer a short refresher','performance on a practical demonstration several weeks later'],
    ['providing quiet rooms','students who are overstimulated gain a place to recover briefly','scarce rooms may be used for private study instead','set a clear purpose and limit visits during busy periods','peak waiting times and feedback from intended users']
  ],
  People: [
    ['pairing students with older residents','participants can build relationships across generations','irregular visits could undermine trust','set a predictable schedule with a volunteer coordinator','regular participation and feedback from both groups'],
    ['involving young people in local decisions','local decisions can reflect needs younger residents experience','a purely advisory role may feel symbolic','give young participants a vote and publish the results','which proposals were acted on and who took part'],
    ['recognising unpaid family care','carers gain acknowledgement of time and skills that often go unnoticed','paperwork may exclude people with irregular caring responsibilities','allow different forms of evidence and make the process accessible','application rates and the share of eligible carers receiving support'],
    ['offering clubs to new city residents','newcomers can build social connections more easily','established groups may unintentionally exclude new members','use a rotating host and structured introductory activities','attendance by newcomers and repeat visits'],
    ['training peer mediators','people can resolve minor disputes before they escalate','students may be asked to handle disputes beyond their training','set clear referral criteria and provide staff supervision','settlement agreements and referrals of complex cases'],
    ['volunteering outside familiar social groups','students can hear experiences different from their own','brief visits can reduce communities to stereotypes','let local partners define useful tasks and invite sustained involvement','partner feedback and how many students return']
  ],
  Environment: [
    ['charging for single-use containers','students who bring containers can reduce waste','people who forget a container may pay repeatedly','introduce a refundable container deposit scheme','disposable container sales and return rates'],
    ['rewarding bicycle commutes','students within cycling distance gain a cheaper travel option','unsafe roads could exclude riders from some neighbourhoods','improve secure parking and publish safer routes first','commute patterns and reported cycling incidents'],
    ['repairing university equipment','the university can extend equipment life and reduce waste','repairing specialised equipment can take longer than replacing it','set a repair-versus-replace rule using cost and expected life','repair success rates, costs and equipment downtime'],
    ['creating a campus wildlife garden','local pollinators gain more suitable habitat','the garden needs ongoing maintenance and may spread invasive plants','use native plants and assign long-term maintenance','pollinator counts and the survival of native plants'],
    ['serving smaller default portions','cafés may waste less food at the end of each meal','students with larger appetites may feel underserved','offer a larger portion on request at the point of service','food left on plates and satisfaction across portion choices'],
    ['collecting rainwater in new buildings','campus operations can use less treated water for irrigation','installation and maintenance costs vary by site','start with buildings whose roofs and gardens suit the system','water collected, treated water saved and maintenance costs']
  ],
  Education: [
    ['allowing students to revise graded work','students can apply feedback while the task is still fresh','regrading every draft could overwhelm teachers','allow one revision with a short note explaining the changes','improvements on the rubric and teacher marking time'],
    ['replacing an exam with a portfolio','students can show knowledge developed over several tasks','portfolios may be harder to compare consistently','use shared criteria and moderate a sample across markers','agreement between markers and coverage of learning goals'],
    ['offering small-group tutoring','students can practise weak skills with immediate feedback','a small number of tutors could leave some groups without access','prioritise learners identified through a short diagnostic','attendance and improvement on the diagnostic skills'],
    ['offering a choice of oral or written assessment','students can demonstrate knowledge through a suitable format','different formats may inadvertently test different skills','apply the same content rubric wherever the learning aims overlap','score differences alongside examples of work at the same level'],
    ['teaching online source evaluation','students can check evidence before relying on it','a generic checklist can turn into a box-ticking exercise','compare conflicting sources on a real coursework topic','accuracy in identifying reliable sources in a new example'],
    ['adding practical projects to first-year modules','students can apply abstract ideas to realistic problems','several projects may compete for time in the same week','coordinate milestones across modules and set clear project limits','workload reports and performance on applied tasks']
  ],
  Places: [
    ['turning empty shops into study spaces','people without a quiet home gain somewhere to work','overall rent and supervision could make the space expensive','pilot one location near public transport with shared staffing','occupancy at different times and cost per visit'],
    ['making streets car-free on weekends','pedestrians gain safer and quieter public space','deliveries and trips for people with limited mobility may become harder','keep accessibility exemptions and limited delivery windows','pedestrian traffic and reports of access problems'],
    ['protecting old buildings from redevelopment','residents keep familiar places that tell the area’s history','strict rules can leave buildings vacant when repairs are costly','allow compatible new uses while protecting distinctive features','vacancy rates and the condition of protected buildings'],
    ['extending evening bus services','people who study or work late can get home more easily','some late services may attract too few riders','test a frequent route serving the largest residential areas first','ridership by hour and cost per passenger'],
    ['turning unused car parks into gardens','nearby residents gain a green space and a place to meet','soil contamination may make food growing unsafe','test the soil and use raised beds if needed','local participation and soil test results'],
    ['adding shade to public squares','people can use the space more comfortably in hot weather','some shade structures may block sightlines or need frequent repairs','test tree and structure options in different parts of the square','temperature under shade and foot traffic at midday']
  ],
  Change: [
    ['introducing changes in monthly steps','people have time to learn one new routine at a time','staggered rules may confuse people about what applies now','publish a simple timeline with a named contact for questions','the number of errors and queries after each step'],
    ['trialling a new timetable before adoption','students can identify real clashes before the plan becomes permanent','a short trial may miss seasonal problems','include several course groups and collect feedback at different times','reported clashes, travel delays and attendance during the trial'],
    ['combining community groups','smaller groups can share staff and equipment','local priorities could disappear within the larger organisation','keep local representatives and reserve funds for local projects','cost savings and participation in smaller communities'],
    ['digitising paper-only procedures','users can submit requests without travelling to an office','people without a device or reliable internet may lose access','provide assisted access and keep an accessible fallback','completion times and abandonment rates for different users'],
    ['modifying a campus tradition','more students can take part in an event that reflects their needs','some participants may feel a familiar custom has been lost','retain a recognisable element and invite student groups to co-design the change','attendance across groups and feedback on what participants value'],
    ['allowing a year to adapt to new graduation rules','students can plan their courses before the new requirements apply','two sets of rules may create confusion','publish an adviser-checked checklist by cohort','advising requests and late discoveries of missing requirements']
  ]
};

function scwExample(topic, part, id) {
  const [scenario, variant] = String(id).split('-').map(Number);
  const entry = scwCases[topic]?.[scenario];
  if (!entry) return null;
  const [policy, benefit, risk, step, measure] = entry;
  if (part === 'part1') {
    const opening = [
      `I would support ${policy}, provided there is a clear safeguard.`,
      `I would put the potential benefit of ${policy} first, as long as the practical costs can be managed.`,
      `I would run a limited trial before making a wider commitment to ${policy}.`
    ][variant];
    return {
      analysis: ['先表态，再说谁受益、如何控制风险，最后用实施例子落地。', '先明确你愿意把哪一项放在首位，再用一个理由和一个取舍说明依据。', '明确支持或反对先试点。说清试点解决什么问题、怎么做，以及怎样判断是否扩大。'][variant],
      paragraphs: [
        ['立场', opening],
        ['理由一 · 具体收益', `My first reason is that ${benefit}. This benefit matters because it changes who can take part or how well the policy works in practice.`],
        ['理由二 · 取舍与例子', `My second reason concerns how to manage the downside: ${risk}. For example, the people running the policy could ${step}. That would make it easier to respond if the first attempt does not work.`],
        ['收尾 · 回扣问题', `I would review ${measure} before deciding whether to expand the policy. That would give us a reason to continue or change course based on what happened.`]
      ],
      phrases: ['provided that…', 'manage the downside', 'make a wider commitment']
    };
  }
  return {
    analysis: ['指出明确人群，再解释他们如何获益，并用实施场景举例。','回答一个具体障碍，再给可执行的解决办法。','分别说明可能的长期收益和风险，再给出为什么会发生的条件。','指出可观察的证据，再提出比较基线与判断标准。'][variant],
    paragraphs: [['示范作答', [
      `The clearest benefit is that ${benefit}. One practical way to make that happen would be to ${step}. For example, the group responsible could start with a single trial and ask those most affected what changed for them.`,
      `One obstacle is that ${risk}. I would address that by asking the organisers to ${step}. Then I would review ${measure} to check whether that step has solved the problem.`,
      `Over time, we could see a lasting improvement: ${benefit}. But it is also possible that ${risk}. I would ${step}, then watch ${measure} before drawing a longer-term conclusion.`,
      `I would look at ${measure}. I would compare these outcomes with what was happening before the change, using a similar group where possible. I would be more confident if the improvement continued after the trial and the reported problems were manageable.`
    ][variant]]],
    phrases: ['those most affected', 'compare the outcomes', 'draw a conclusion']
  };
}
