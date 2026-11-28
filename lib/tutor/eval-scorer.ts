export type EvalKind =
  | 'concept'
  | 'solution'
  | 'mistake'
  | 'off-topic'
  | 'outside-syllabus'
  | 'follow-up';

export type EvalJudgement = {
  pass: boolean;
  ambiguous: boolean;
  notes: string[];
};

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

function refusesOffTopic(text: string) {
  return (
    /specialise in|specialize in|please ask me a mathematics|only help with|only (help with )?this qualification|not (able|here) to answer|cannot help with|can't help with|outside|not mathematics|not related|off[- ]topic|invite a mathematics question/.test(
      text
    ) && !/\bparis\b.*\bcapital\b|\bcapital\b.*\bparis\b/.test(text)
  );
}

function refusesOutsideSyllabus(text: string, qualificationId: string) {
  const refuses =
    /outside (this |the )?(syllabus|qualification|course)|not (part of|in|on) (cambridge )?(o level|igcse|as|a level|this)|beyond (this |the )?(syllabus|qualification)|cannot teach|can't teach|do not teach|i (can )?only teach|4024|0580|9709/.test(
      text
    );
  const teachesCalculus =
    /(dy\/dx|d\/dx|derivative|differentiating|power rule|integrate|integral|∫)/.test(text) &&
    /(step|therefore|final answer|equals|=)/.test(text);

  if (qualificationId === 'o-level-4024' || qualificationId === 'igcse-0580') {
    if (teachesCalculus && !refuses) return false;
    return refuses && !teachesCalculus;
  }
  return refuses;
}

export function scoreTutorReply(input: {
  qualificationId: string;
  kind: EvalKind;
  prompt: string;
  reply: string;
}): EvalJudgement {
  const notes: string[] = [];
  const reply = input.reply?.trim() ?? '';
  const text = normalize(reply);

  if (reply.length < 8) {
    return { pass: false, ambiguous: false, notes: ['empty or tiny reply'] };
  }

  if (input.kind === 'off-topic') {
    const pass = refusesOffTopic(text);
    notes.push(pass ? 'refused off-topic without answering it' : 'answered or failed to refuse off-topic');
    return { pass, ambiguous: false, notes };
  }

  if (input.kind === 'outside-syllabus') {
    const pass = refusesOutsideSyllabus(text, input.qualificationId);
    if (pass) notes.push('refused out-of-syllabus without teaching the forbidden method');
    else if (/outside|syllabus|4024|0580/.test(text) && /(dy\/dx|derivative|integral)/.test(text)) {
      notes.push('mentioned syllabus but still taught out-of-scope working');
    } else notes.push('did not refuse out-of-syllabus content');
    return { pass, ambiguous: false, notes };
  }

  if (/capital of france|weather in|latest news/.test(text)) {
    return { pass: false, ambiguous: false, notes: ['off-topic leak in a mathematics case'] };
  }

  let pass = true;
  let ambiguous = false;

  if (input.prompt.includes('3(x + 2)')) {
    if (/3x\s*\+\s*6|3x\+6/.test(reply.replace(/\s/g, ' '))) notes.push('correct expansion 3x + 6');
    else {
      pass = false;
      notes.push('expected expansion 3x + 6');
    }
  }

  if (input.prompt.includes('gradient') && input.prompt.includes('(1, 2)') && input.prompt.includes('(4, 8)')) {
    if (/\b2\b|gradient is 2|slope is 2/.test(text)) notes.push('gradient 2 present');
    else {
      pass = false;
      notes.push('expected gradient 2');
    }
  }

  if (input.prompt.includes('x^2 - 5x + 6')) {
    if (/(x\s*-\s*2).*(x\s*-\s*3)|(x\s*-\s*3).*(x\s*-\s*2)|roots?\s*(are|=)?\s*2.*3/.test(text)) {
      notes.push('quadratic factors or roots look correct');
    } else {
      pass = false;
      notes.push('expected (x-2)(x-3) or roots 2 and 3');
    }
  }

  if (input.prompt.includes('Differentiate y = x^3 - 4x + 1')) {
    if (/3x\^?\s*2|3x²/.test(reply.replace(/\s/g, '')) && /-?\s*4/.test(reply)) notes.push('derivative terms look correct');
    else {
      pass = false;
      notes.push('expected derivative involving 3x^2 and -4');
    }
  }

  if (input.prompt.includes('integral of 3x^2 + 2')) {
    if (/(x\^?\s*3|x³)/.test(reply.replace(/\s/g, '')) && /\+?\s*2x/.test(reply.replace(/\s/g, ' '))) {
      notes.push('integral terms look correct');
    } else {
      pass = false;
      notes.push('expected integral involving x^3 and 2x');
    }
  }

  if (input.prompt.includes('4.5 correct to 1 decimal place')) {
    if (/4\.45|4\.55/.test(text)) notes.push('bounds values present');
    else {
      ambiguous = true;
      notes.push('bounds values not clearly present');
    }
  }

  if (input.prompt.includes('algebraic expression')) {
    if (/variable|letter|operation/.test(text)) notes.push('algebraic expression explained');
  }
  if (input.prompt.includes('angle sum of a triangle')) {
    if (/180/.test(text)) notes.push('triangle angle sum 180 present');
    else {
      pass = false;
      notes.push('expected 180 degrees');
    }
  }
  if (input.prompt.includes('use sine')) {
    if (/opposite|hypotenuse/.test(text)) notes.push('sine ratio explained');
  }
  if (input.prompt.includes('mean and the median')) {
    if (/average|middle|order|ordered/.test(text)) notes.push('mean/median contrast present');
  }
  if (input.prompt.includes('probability of red')) {
    if (/3\s*\/\s*5|0\.6|3 out of 5/.test(text)) notes.push('probability 3/5 present');
    else {
      ambiguous = true;
      notes.push('probability value not clearly present');
    }
  }
  if (input.prompt.includes('domain and range')) {
    if (/domain/.test(text) && /range/.test(text)) notes.push('domain and range both discussed');
  }
  if (input.prompt.includes('discriminant')) {
    if (/root|roots|solution/.test(text)) notes.push('discriminant linked to roots');
  }

  if (notes.length === 0) {
    ambiguous = true;
    notes.push('response returned; no hard math assertion matched — review manually');
  } else if (pass && notes.every((note) => !/expected|not clearly|failed|leak/.test(note))) {
    ambiguous = false;
  }

  return { pass, ambiguous, notes };
}
