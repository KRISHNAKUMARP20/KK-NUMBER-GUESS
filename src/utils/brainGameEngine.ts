export interface BrainGameQuestion {
  questionText: string;
  answer: string | number;
  options: (string | number)[];
  instructions?: string;
}

export type BrainGameType =
  | 'sequence'
  | 'missing'
  | 'oddeven'
  | 'greaterless'
  | 'truefalse'
  | 'memory'
  | 'quick';

export function generateBrainQuestion(type: BrainGameType, level: number = 1): BrainGameQuestion {
  let questionText = '';
  let answer: string | number = '';
  let options: (string | number)[] = [];
  let instructions = '';

  const shuffleArray = (arr: any[]) => arr.sort(() => Math.random() - 0.5);

  switch (type) {
    case 'sequence': {
      // Create arithmetic or geometric sequence
      const isGeometric = Math.random() > 0.7 && level > 3;
      const length = 5;
      const start = Math.floor(Math.random() * 10) + 1;
      const diff = Math.floor(Math.random() * 5) + 2;
      const seq: number[] = [];

      for (let i = 0; i < length; i++) {
        if (isGeometric) {
          seq.push(start * Math.pow(2, i));
        } else {
          seq.push(start + i * diff);
        }
      }

      const missingIdx = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
      answer = seq[missingIdx];
      
      const displaySeq = [...seq];
      displaySeq[missingIdx] = -1; // -1 represents '?' in UI

      questionText = `Find the missing number in the pattern: ${displaySeq.map(n => (n === -1 ? '?' : n)).join(', ')}`;
      instructions = 'Sequence Game';
      
      const distractors = [
        answer + (isGeometric ? start : diff),
        answer - (isGeometric ? start : diff),
        answer + 1,
        answer - 1
      ];
      options = Array.from(new Set([answer, ...distractors])).slice(0, 4);
      break;
    }
    case 'missing': {
      const a = Math.floor(Math.random() * 20) + 5;
      const b = Math.floor(Math.random() * 15) + 2;
      const sum = a + b;
      
      const hidden = Math.random() > 0.5 ? 'a' : 'b';
      if (hidden === 'a') {
        answer = a;
        questionText = `? + ${b} = ${sum}. What is ?`;
      } else {
        answer = b;
        questionText = `${a} + ? = ${sum}. What is ?`;
      }
      instructions = 'Fill in the Blank';
      options = [answer, answer + 2, Math.max(1, answer - 3), answer + 5];
      break;
    }
    case 'oddeven': {
      const askForOdd = Math.random() > 0.5;
      const nums = Array.from({ length: 4 }, () => Math.floor(Math.random() * 90) + 10);
      
      let odd = nums.find(n => n % 2 !== 0);
      let even = nums.find(n => n % 2 === 0);

      // Make sure we have exactly one odd or one even
      if (askForOdd) {
        const odds = [11, 23, 35, 47, 59, 71, 83, 95];
        const evens = [12, 24, 36, 48, 60, 72, 84, 96];
        answer = odds[Math.floor(Math.random() * odds.length)];
        const comps = shuffleArray(evens).slice(0, 3);
        options = [answer, ...comps];
        questionText = 'Which of these numbers is ODD?';
      } else {
        const odds = [11, 23, 35, 47, 59, 71, 83, 95];
        const evens = [12, 24, 36, 48, 60, 72, 84, 96];
        answer = evens[Math.floor(Math.random() * evens.length)];
        const comps = shuffleArray(odds).slice(0, 3);
        options = [answer, ...comps];
        questionText = 'Which of these numbers is EVEN?';
      }
      instructions = 'Odd vs Even';
      break;
    }
    case 'greaterless': {
      const a = Math.floor(Math.random() * 100) + 1;
      const b = Math.floor(Math.random() * 100) + 1;
      if (a === b) {
        answer = '=';
      } else {
        answer = a > b ? '>' : '<';
      }
      questionText = `Compare: ${a} _____ ${b}`;
      options = ['>', '<', '='];
      instructions = 'Comparison Match';
      break;
    }
    case 'truefalse': {
      const a = Math.floor(Math.random() * 10) + 2;
      const b = Math.floor(Math.random() * 10) + 2;
      const product = a * b;
      
      const isCorrect = Math.random() > 0.5;
      const displayVal = isCorrect ? product : product + (Math.random() > 0.5 ? a : -b);
      
      questionText = `Statement: ${a} × ${b} = ${displayVal}`;
      answer = isCorrect ? 'True' : 'False';
      options = ['True', 'False'];
      instructions = 'Verify the Equation';
      break;
    }
    case 'memory': {
      // Memory game generates a sequence of 4 to 8 digits
      const digitsCount = 3 + Math.min(5, Math.floor(level / 2));
      const sequenceArr = Array.from({ length: digitsCount }, () => Math.floor(Math.random() * 10));
      const sequenceString = sequenceArr.join('');
      
      questionText = sequenceString; // Checked/flashed in the UI
      answer = sequenceString;
      
      // Options are generated dynamically in components, but let's provide fallback here
      options = [
        answer,
        sequenceArr.map((d, i) => (i === 1 ? (d + 1) % 10 : d)).join(''),
        sequenceArr.map((d, i) => (i === digitsCount - 1 ? (d + 9) % 10 : d)).join(''),
        shuffleArray([...sequenceArr]).join('')
      ];
      instructions = 'Memorize the flashed sequence!';
      break;
    }
    case 'quick': {
      const a = Math.floor(Math.random() * 9) + 1;
      const b = Math.floor(Math.random() * 9) + 1;
      const op = Math.random() > 0.5 ? '+' : '-';
      
      if (op === '+') {
        answer = a + b;
        questionText = `${a} + ${b}`;
      } else {
        const valA = Math.max(a, b);
        const valB = Math.min(a, b);
        answer = valA - valB;
        questionText = `${valA} - ${valB}`;
      }
      options = [answer, answer + 1, answer - 1, answer + 2];
      instructions = 'Quick calculations!';
      break;
    }
  }

  options = Array.from(new Set(options));
  while (options.length < 4 && type !== 'greaterless' && type !== 'truefalse') {
    const val = typeof answer === 'number' ? (answer as number) + Math.floor(Math.random() * 5) + 1 : 'Distractor';
    if (!options.includes(val)) options.push(val);
  }
  options = shuffleArray(options);

  return {
    questionText,
    answer,
    options,
    instructions,
  };
}
export const BRAIN_GAMES_LIST = [
  { id: 'sequence', name: '🔢 Number Sequence', desc: 'Find the hidden rule and complete the chain!' },
  { id: 'missing', name: '🧩 Missing Number', desc: 'Find the secret integer to solve the equation.' },
  { id: 'oddeven', name: '🔴 Odd / Even', desc: 'Pick the odd or even numbers quickly.' },
  { id: 'greaterless', name: '⚖️ Greater / Less', desc: 'Compare amounts with arithmetic symbols.' },
  { id: 'truefalse', name: '✅ True / False', desc: 'Inspect math statements for errors.' },
  { id: 'memory', name: '🧠 Memory Numbers', desc: 'Train your brain by memorizing numbers!' },
  { id: 'quick', name: '⚡ Quick Math', desc: 'Race against time to solve basic calculations.' },
];
export const MATHS_ACADEMY_CATEGORIES = [
  { id: 'addition', name: '➕ Addition', cat: 'Arithmetic' },
  { id: 'subtraction', name: '➖ Subtraction', cat: 'Arithmetic' },
  { id: 'multiplication', name: '✖️ Multiplication', cat: 'Arithmetic' },
  { id: 'division', name: '➗ Division', cat: 'Arithmetic' },
  { id: 'factors', name: '🔢 Factors', cat: 'Number Theory' },
  { id: 'multiples', name: '🔢 Multiples', cat: 'Number Theory' },
  { id: 'prime', name: '🔢 Prime Numbers', cat: 'Number Theory' },
  { id: 'hcf', name: '🔢 HCF', cat: 'Number Theory' },
  { id: 'lcm', name: '🔢 LCM', cat: 'Number Theory' },
  { id: 'fractions', name: '🍕 Fractions', cat: 'Visual & Advanced' },
  { id: 'decimals', name: '🔢 Decimals', cat: 'Visual & Advanced' },
  { id: 'percentages', name: '💯 Percentages', cat: 'Visual & Advanced' },
  { id: 'ratios', name: '⚖️ Ratios', cat: 'Visual & Advanced' },
  { id: 'shapes', name: '📐 Shapes', cat: 'Visual & Advanced' },
  { id: 'perimeter', name: '📏 Perimeter', cat: 'Visual & Advanced' },
  { id: 'area', name: '📐 Area', cat: 'Visual & Advanced' },
  { id: 'angles', name: '📐 Angles', cat: 'Visual & Advanced' },
  { id: 'time', name: '⏰ Time', cat: 'Practical Math' },
  { id: 'money', name: '💰 Money', cat: 'Practical Math' },
  { id: 'word-problems', name: '📝 Word Problems', cat: 'Practical Math' },
];
