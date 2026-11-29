'use strict';

const scwWords = text => text.match(/[A-Za-z]+(?:['’‑-][A-Za-z]+)*/g) || [];

const scwCorrections = [
  [/\b(because\s+[^.!?]{5,80}?),?\s+so\s+(?=(?:I|we|you|they|he|she|it)\b)/gi, '$1, ', '从属连词与结果连词重复', 'because 已经引出原因。从句置前，后面直接接主句。'],
  [/\b((?:although|even though)\s+[^.!?]{5,80}?),?\s+but\s+(?=(?:I|we|you|they|he|she|it)\b)/gi, '$1, ', '让步从句与 but 重复', 'although 已经标记让步，保留它并直接接主句。'],
  [/\b(discuss(?:ed|es|ing)?)\s+about\b/gi, '$1', '动词搭配', 'discuss 直接接讨论的对象。若保留 about，可用 talk about。'],
  [/\b(can|could)\s+able to\b/gi, '$1', '情态动词结构', 'can / could 后直接接动词原形。'],
  [/\b(informations|advices|equipments|knowledges|feedbacks)\b/gi, '$1', '不可数名词', '这里的名词通常不可数。谈论一条信息或一条建议时，可以用 a piece of。', word => word.slice(0,-1)],
  [/\bmore\s+(better|easier|faster|worse)\b/gi, '$1', '双重比较级', 'better、easier 等已经是比较级。要强调程度可用 much。'],
  [/\b(?:is|are|am)\s+depend\s+on\b/gi, 'depend on', '动词结构', '用实义动词 depend on。第三人称单数用 depends on。', word => /^is/i.test(word) ? 'depends on' : 'depend on'],
  [/\b(people|students|they|we)\s+is\b/gi, '$1 are', '主谓一致', '这个主语是复数，用 are。'],
  [/\b(one of the)\s+(reason|problem|student|example|option|benefit)\b/gi, '$1 $2s', 'one of 后的名词形式', 'one of the 表示从一组里挑一个，组别名词用复数。'],
  [/\b(?<!to\s)(suggest(?:ed|s|ing)?)\s+to\s+(use|do|change|make|try|take|study|practice)\b/gi, '$1', 'suggest 搭配', '建议做某事可用 suggest doing。', word => word.replace(/\bto\s+(use|do|change|make|try|take|study|practice)$/i, (_,v) => v === 'use' || v === 'change' || v === 'make' || v === 'take' || v === 'practice' ? v.slice(0,-1)+'ing' : v+'ing')],
  [/\bvery\s+like\b/gi, 'really like', '程度副词位置', 'very 常修饰形容词或副词。强调 like 这个动词可用 really。'],
  [/\b(fewer)\s+(time|money|information|equipment)\b/gi, 'less $2', '数量表达', '这类不可数名词用 less。fewer 用于可数复数名词。']
];

function reviewScwLanguage(text, part) {
  const flags = [];
  for (const [pattern, replacement, label, reason, transform] of scwCorrections) {
    for (const match of text.matchAll(pattern)) {
      const original = match[0];
      const correctedText = replacement.replace(/\$(\d)/g, (_, index) => match[Number(index)] || '');
      let corrected = transform ? transform(original) : correctedText;
      if (/^[A-Z]/.test(original)) corrected = corrected.charAt(0).toUpperCase() + corrected.slice(1);
      flags.push({index: match.index, original, corrected, label, reason});
    }
  }
  flags.sort((a,b)=>a.index-b.index);
  const sentenceAt = index => {
    let start = index, end = index;
    while (start > 0 && !/[.!?\n]/.test(text[start-1]) && index-start < 105) start--;
    while (end < text.length && !/[.!?\n]/.test(text[end]) && end-index < 125) end++;
    if (/[.!?]/.test(text[end] || '')) end++;
    return {start, text:text.slice(start,end)};
  };
  for (const flag of flags) {
    const sentence = sentenceAt(flag.index);
    const offset = flag.index - sentence.start;
    flag.context = sentence.text.trim();
    flag.revised = (sentence.text.slice(0,offset) + flag.corrected + sentence.text.slice(offset+flag.original.length)).trim();
  }
  const phrase = [...text.matchAll(/\b(?:very (?:good|important)|a lot of|big problem|things|stuff)\b/gi)][0];
  const style = phrase ? {
    word: phrase[0], context: sentenceAt(phrase.index).text.trim(),
    advice: /^(things|stuff)$/i.test(phrase[0])
      ? '直接说出具体指什么，例如课程资料、会议决定或设备费用。'
      : '补上可观察的作用。说清它帮谁解决什么问题，或怎样衡量这项影响。'
  } : null;
  const example = [...text.matchAll(/\b(?:for example|for instance|such as|specifically)\b/gi)][0];
  const quoted = example ? sentenceAt(example.index).text.trim() : '';
  const opening = text.trim() ? sentenceAt(text.search(/\S/)).text.trim() : '';
  const practice = part === 'part1' ? '一句话表态，再加两个不同理由。选一个真实场景说明谁做了什么、结果怎样。'
    : '先用一句话直接答题，再说一个原因和一个具体场景。';
  return {flags, style, opening, example: quoted, practice};
}
