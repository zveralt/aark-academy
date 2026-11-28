import fs from 'node:fs';
import katex from 'katex';

const prompts = JSON.parse(fs.readFileSync(new URL('../lib/tutor/agent-prompts.json', import.meta.url), 'utf8'));
const cases = JSON.parse(fs.readFileSync(new URL('../lib/tutor/eval-cases.json', import.meta.url), 'utf8'));
let failed = 0;

function check(name, condition) {
  console.log(condition ? 'pass' : 'fail', name);
  if (!condition) failed += 1;
}

const expected = ['o-level-4024', 'igcse-0580', 'a-level-9709'];
for (const id of expected) {
  const chat = prompts[id]?.chat?.general_prompt ?? '';
  const voice = prompts[id]?.voice?.general_prompt ?? '';
  check(`${id} chat exists`, chat.includes('mathematics for this qualification only'));
  check(`${id} voice exists`, voice.includes('Speak in turns'));
  check(`${id} chat writes markdown`, chat.includes('Write in Markdown'));
  check(`${id} voice does not ask to write markdown`, !voice.includes('Write in Markdown'));
  check(`${id} chat waits`, prompts[id].chat.begin_message === '');
  check(`${id} voice greeting`, prompts[id].voice.begin_message.includes('{{topic_name}}'));
}
check('o-level boundary', prompts['o-level-4024'].chat.general_prompt.includes('O Level Mathematics 4024'));
check('igcse boundary', prompts['igcse-0580'].chat.general_prompt.includes('IGCSE Mathematics 0580'));
check('a-level boundary', prompts['a-level-9709'].chat.general_prompt.includes('9709'));

const expressions = ['\\frac{1}{2}', 'x^{2}', '\\sqrt{x}', '\\int x\\,dx', '\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}', '\\frac{'];
for (const expression of expressions) {
  let threw = false;
  let html = '';
  try {
    html = katex.renderToString(expression, { throwOnError: false, displayMode: true });
  } catch {
    threw = true;
  }
  check(`katex ${expression}`, !threw && html.includes('katex'));
}

console.log('live-cases-not-run', cases.cases.length);
if (failed) process.exit(1);
