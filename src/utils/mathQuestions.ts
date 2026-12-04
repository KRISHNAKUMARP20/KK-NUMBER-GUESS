const recentAngleIndices: number[] = [];
const recentQuestionsByTopic = new Map<string, Set<string>>();

export interface MathQuestion {
  questionText: string;
  answer: string | number;
  options: (string | number)[];
  visualData?: {
    type: 'fraction' | 'shape' | 'graph' | 'angle';
    value?: any;
  };
  explanation?: string;
}

export type MathTopic =
  | 'addition' | 'subtraction' | 'multiplication' | 'division'
  | 'factors' | 'multiples' | 'prime' | 'hcf' | 'lcm'
  | 'fractions' | 'decimals' | 'percentages' | 'ratios'
  | 'shapes' | 'perimeter' | 'area' | 'angles'
  | 'time' | 'money' | 'word-problems';

export function generateQuestion(topic: MathTopic, difficulty: 'easy' | 'medium' | 'hard'): MathQuestion {
  const key = `${topic}:${difficulty}`;
  let seen = recentQuestionsByTopic.get(key);
  if (!seen) {
    seen = new Set<string>();
    recentQuestionsByTopic.set(key, seen);
  }
  if (seen.size >= 40) {
    seen.clear();
  }

  let candidate = buildQuestion(topic, difficulty);
  for (let attempt = 0; attempt < 25 && seen.has(candidate.questionText); attempt++) {
    candidate = buildQuestion(topic, difficulty);
  }
  seen.add(candidate.questionText);
  return candidate;
}

function buildQuestion(topic: MathTopic, difficulty: 'easy' | 'medium' | 'hard'): MathQuestion {
  let questionText = '';
  let answer: string | number = '';
  let options: (string | number)[] = [];
  let visualData: any = undefined;
  let explanation = '';

  const shuffleArray = (arr: any[]) => {
    return arr.sort(() => Math.random() - 0.5);
  };

  switch (topic) {
    case 'addition': {
      const max = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 100 : 1000;
      const a = Math.floor(Math.random() * max) + 1;
      const b = Math.floor(Math.random() * max) + 1;
      answer = a + b;
      questionText = `What is ${a} + ${b}?`;
      options = [answer, answer + 5, answer - 3, answer + (Math.random() > 0.5 ? 10 : -10)];
      explanation = `${a} plus ${b} makes ${answer}.`;
      break;
    }
    case 'subtraction': {
      const max = difficulty === 'easy' ? 20 : difficulty === 'medium' ? 100 : 1000;
      const a = Math.floor(Math.random() * max) + 10;
      const b = Math.floor(Math.random() * a);
      answer = a - b;
      questionText = `What is ${a} - ${b}?`;
      options = [answer, answer + 4, Math.max(0, answer - 2), answer + 10];
      explanation = `${a} minus ${b} is equal to ${answer}.`;
      break;
    }
    case 'multiplication': {
      const maxA = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 12 : 20;
      const maxB = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 10 : 12;
      const a = Math.floor(Math.random() * maxA) + 2;
      const b = Math.floor(Math.random() * maxB) + 2;
      answer = a * b;
      questionText = `What is ${a} × ${b}?`;
      options = [answer, answer + a, answer - b, answer + 8];
      explanation = `Adding ${a} to itself ${b} times is ${answer}.`;
      break;
    }
    case 'division': {
      const divisor = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 9 : 12;
      const b = Math.floor(Math.random() * divisor) + 2;
      const answerVal = Math.floor(Math.random() * 10) + 1;
      const a = b * answerVal;
      answer = answerVal;
      questionText = `What is ${a} ÷ ${b}?`;
      options = [answer, answer + 1, answer + 2, Math.max(1, answer - 1)];
      explanation = `${a} split into ${b} equal parts gives ${answer} in each.`;
      break;
    }
    case 'factors': {
      const nums = difficulty === 'easy' ? [12, 16, 20] : difficulty === 'medium' ? [24, 36, 40] : [72, 84, 96];
      const a = nums[Math.floor(Math.random() * nums.length)];
      // Choose factor or non-factor
      const allFactors = [];
      for (let i = 1; i <= a; i++) {
        if (a % i === 0) allFactors.push(i);
      }
      const fact = allFactors[Math.floor(Math.random() * (allFactors.length - 2)) + 1]; // avoid 1 and itself
      answer = fact;
      questionText = `Which of the following is a factor of ${a}?`;

      const nonFactors: number[] = [];
      while (nonFactors.length < 3) {
        const candidate = Math.floor(Math.random() * (a - 1)) + 2;
        if (a % candidate !== 0 && !nonFactors.includes(candidate)) {
          nonFactors.push(candidate);
        }
      }
      options = [answer, ...nonFactors];
      explanation = `A factor divides a number completely. ${fact} divides ${a} cleanly.`;
      break;
    }
    case 'multiples': {
      const a = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 7 : 12;
      const multiplier = Math.floor(Math.random() * 8) + 2;
      answer = a * multiplier;
      questionText = `Which of the following is a multiple of ${a}?`;

      const nonMultiples: number[] = [];
      while (nonMultiples.length < 3) {
        const candidate = a * (Math.floor(Math.random() * 8) + 2) + (Math.floor(Math.random() * (a - 1)) + 1);
        if (candidate % a !== 0 && !nonMultiples.includes(candidate)) {
          nonMultiples.push(candidate);
        }
      }
      options = [answer, ...nonMultiples];
      explanation = `${answer} is ${a} multiplied by ${multiplier}.`;
      break;
    }
    case 'prime': {
      const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];
      const composites = [4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 21, 22, 24, 25];
      const askForPrime = Math.random() > 0.5;

      if (askForPrime) {
        answer = primes[Math.floor(Math.random() * primes.length)];
        questionText = `Which number is a Prime Number?`;
        const compSelect = shuffleArray(composites).slice(0, 3);
        options = [answer, ...compSelect];
        explanation = `A prime number has only 2 factors: 1 and itself. ${answer} is prime.`;
      } else {
        answer = composites[Math.floor(Math.random() * composites.length)];
        questionText = `Which number is a Composite (Not Prime) Number?`;
        const primeSelect = shuffleArray(primes).slice(0, 3);
        options = [answer, ...primeSelect];
        explanation = `Composite numbers have more than 2 factors. ${answer} is composite.`;
      }
      break;
    }
    case 'hcf': {
      const common = difficulty === 'easy' ? 2 : difficulty === 'medium' ? 4 : 6;
      const num1 = common * (difficulty === 'easy' ? 3 : 5);
      const num2 = common * (difficulty === 'easy' ? 4 : 6);
      answer = common;
      questionText = `What is the Highest Common Factor (HCF) of ${num1} and ${num2}?`;
      options = [answer, answer * 2, 1, Math.max(3, answer - 1)];
      explanation = `The largest number that divides both ${num1} and ${num2} is ${answer}.`;
      break;
    }
    case 'lcm': {
      const a = difficulty === 'easy' ? 3 : difficulty === 'medium' ? 6 : 8;
      const b = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 8 : 12;
      // Calculate LCM
      const gcd = (x: number, y: number): number => (!y ? x : gcd(y, x % y));
      answer = (a * b) / gcd(a, b);
      questionText = `What is the Least Common Multiple (LCM) of ${a} and ${b}?`;
      options = [answer, a * b, answer * 2, answer + 6];
      explanation = `The smallest multiple shared by ${a} and ${b} is ${answer}.`;
      break;
    }
    case 'fractions': {
      const den = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
      const num = Math.floor(Math.random() * (den - 1)) + 1;
      answer = `${num}/${den}`;
      questionText = `What fraction of the circle is highlighted?`;
      visualData = { type: 'fraction', value: { numerator: num, denominator: den } };

      const opt2 = `${Math.min(den, num + 1)}/${den}`;
      const opt3 = `${Math.max(1, num - 1)}/${den}`;
      const opt4 = `1/${den}`;
      options = Array.from(new Set([answer, opt2, opt3, opt4])).slice(0, 4);
      while (options.length < 4) {
        options.push(`${Math.floor(Math.random() * 5) + 1}/10`);
      }
      explanation = `The shape is split into ${den} slices, and ${num} are colored.`;
      break;
    }
    case 'decimals': {
      const raw = Math.floor(Math.random() * 90) + 10;
      const a = raw / 100;
      questionText = `Convert the fraction ${raw}/100 to a decimal.`;
      answer = a.toFixed(2);
      options = [answer, (a * 10).toFixed(2), (a / 10).toFixed(3), '0.0' + raw];
      explanation = `Dividing ${raw} by 100 moves the decimal place twice to the left, giving ${answer}.`;
      break;
    }
    case 'percentages': {
      const rates = [10, 20, 25, 50, 75];
      const rate = rates[Math.floor(Math.random() * rates.length)];
      const total = difficulty === 'easy' ? 40 : difficulty === 'medium' ? 120 : 250;
      answer = (rate / 100) * total;
      questionText = `What is ${rate}% of ${total}?`;
      options = [answer, answer + 5, answer * 2, Math.max(2, answer - 10)];
      explanation = `${rate}% means ${rate}/100. So ${rate}/100 × ${total} = ${answer}.`;
      break;
    }
    case 'ratios': {
      const unit = Math.floor(Math.random() * 4) + 2;
      const rA = Math.floor(Math.random() * 3) + 1;
      const rB = Math.floor(Math.random() * 3) + 2;
      const countA = rA * unit;
      const countB = rB * unit;
      answer = `${rA}:${rB}`;
      questionText = `If there are ${countA} blue balls and ${countB} red balls, what is their simplest ratio?`;
      options = [answer, `${rA * 2}:${rB * 2}`, `${rB}:${rA}`, '1:2'];
      explanation = `Divide both ${countA} and ${countB} by their greatest common divisor ${unit} to get ${answer}.`;
      break;
    }
    case 'shapes': {
      const shapeList = [
        { name: 'Triangle', sides: 3 },
        { name: 'Square', sides: 4 },
        { name: 'Pentagon', sides: 5 },
        { name: 'Hexagon', sides: 6 },
        { name: 'Octagon', sides: 8 },
      ];
      const sel = shapeList[Math.floor(Math.random() * shapeList.length)];
      answer = sel.sides;
      questionText = `How many sides does a ${sel.name} have?`;
      options = [answer, answer - 1, answer + 1, answer + 2];
      explanation = `A ${sel.name} has ${answer} straight sides.`;
      break;
    }
    case 'perimeter': {
      const length = Math.floor(Math.random() * 8) + 3;
      const width = Math.floor(Math.random() * 5) + 2;
      answer = 2 * (length + width);
      questionText = `What is the perimeter of a rectangle with length ${length} cm and width ${width} cm?`;
      options = [answer, length * width, length + width, answer + 4];
      explanation = `Perimeter = 2 × (Length + Width) = 2 × (${length} + ${width}) = ${answer} cm.`;
      break;
    }
    case 'area': {
      const shapeType = Math.random() > 0.5 ? 'rectangle' : 'triangle';
      if (shapeType === 'rectangle') {
        const length = Math.floor(Math.random() * 8) + 3;
        const width = Math.floor(Math.random() * 5) + 2;
        answer = length * width;
        questionText = `What is the area of a rectangle with length ${length} cm and width ${width} cm?`;
        options = [answer, 2 * (length + width), answer + 5, answer - 3];
        explanation = `Area = Length × Width = ${length} × ${width} = ${answer} cm².`;
      } else {
        const base = (Math.floor(Math.random() * 5) + 2) * 2; // Even base
        const height = Math.floor(Math.random() * 6) + 3;
        answer = 0.5 * base * height;
        questionText = `What is the area of a triangle with base ${base} cm and height ${height} cm?`;
        options = [answer, base * height, answer * 2, answer + 3];
        explanation = `Area = 0.5 × Base × Height = 0.5 × ${base} × ${height} = ${answer} cm².`;
      }
      break;
    }
    case 'angles': {
      const anglePool: Array<{ q: string; a: string; opts: string[]; exp: string }> = [
        { q: 'An angle of 35° is a/an:', a: 'Acute Angle', opts: ['Acute Angle', 'Right Angle', 'Obtuse Angle', 'Straight Angle'], exp: 'An angle less than 90° is called an Acute Angle.' },
        { q: 'An angle of 62° is a/an:', a: 'Acute Angle', opts: ['Acute Angle', 'Right Angle', 'Obtuse Angle', 'Reflex Angle'], exp: '62° is less than 90°, so it is an Acute Angle.' },
        { q: 'An angle of 90° is a/an:', a: 'Right Angle', opts: ['Acute Angle', 'Right Angle', 'Obtuse Angle', 'Straight Angle'], exp: 'An angle of exactly 90° is called a Right Angle.' },
        { q: 'An angle of 125° is a/an:', a: 'Obtuse Angle', opts: ['Acute Angle', 'Right Angle', 'Obtuse Angle', 'Straight Angle'], exp: 'An angle between 90° and 180° is called an Obtuse Angle.' },
        { q: 'An angle of 160° is a/an:', a: 'Obtuse Angle', opts: ['Acute Angle', 'Right Angle', 'Obtuse Angle', 'Reflex Angle'], exp: '160° is between 90° and 180°, so it is an Obtuse Angle.' },
        { q: 'An angle of 180° is a/an:', a: 'Straight Angle', opts: ['Right Angle', 'Obtuse Angle', 'Straight Angle', 'Reflex Angle'], exp: 'An angle of exactly 180° forms a straight line and is called a Straight Angle.' },
        { q: 'An angle of 240° is a/an:', a: 'Reflex Angle', opts: ['Obtuse Angle', 'Straight Angle', 'Reflex Angle', 'Full Rotation'], exp: 'An angle greater than 180° and less than 360° is a Reflex Angle.' },
        { q: 'An angle of 360° is a/an:', a: 'Full Rotation', opts: ['Straight Angle', 'Reflex Angle', 'Full Rotation', 'Right Angle'], exp: 'A complete turn of 360° is called a Full Rotation.' },
        { q: 'What is the complement of a 30° angle?', a: '60°', opts: ['60°', '150°', '90°', '45°'], exp: 'Complementary angles add up to 90°: 90° - 30° = 60°.' },
        { q: 'What is the supplement of a 110° angle?', a: '70°', opts: ['70°', '20°', '80°', '90°'], exp: 'Supplementary angles add up to 180°: 180° - 110° = 70°.' },
        { q: 'If two angles of a triangle are 50° and 60°, what is the third angle?', a: '70°', opts: ['70°', '80°', '60°', '90°'], exp: 'Angles in a triangle sum to 180°: 180° - (50° + 60°) = 70°.' },
        { q: 'What is the sum of angles in a quadrilateral?', a: '360°', opts: ['180°', '270°', '360°', '540°'], exp: 'The interior angles of any quadrilateral always add up to 360°.' },
      ];
      if (recentAngleIndices.length >= anglePool.length) {
        recentAngleIndices.length = 0;
      }
      const available = anglePool
        .map((_, idx) => idx)
        .filter(idx => !recentAngleIndices.includes(idx));
      const pickedIdx = available[Math.floor(Math.random() * available.length)];
      recentAngleIndices.push(pickedIdx);
      const picked = anglePool[pickedIdx];
      questionText = picked.q;
      answer = picked.a;
      options = picked.opts;
      explanation = picked.exp;
      break;
    }
    case 'time': {
      const hours = Math.floor(Math.random() * 12) + 1;
      const mins = [0, 15, 30, 45][Math.floor(Math.random() * 4)];
      const minStr = mins === 0 ? 'o\'clock' : mins === 15 ? 'quarter past' : mins === 30 ? 'half past' : 'quarter to';
      const displayHours = mins === 45 ? (hours === 12 ? 1 : hours + 1) : hours;
      answer = `${hours}:${mins.toString().padStart(2, '0')}`;

      questionText = `If the big hand points to ${mins === 0 ? '12' : mins === 15 ? '3' : mins === 30 ? '6' : '9'} and the hour hand is near ${displayHours}, what time is it?`;

      options = [
        answer,
        `${hours === 12 ? 1 : hours + 1}:${mins === 0 ? '30' : '00'}`,
        `${hours === 1 ? 12 : hours - 1}:${mins === 30 ? '15' : '30'}`,
        `${hours}:05`,
      ];
      explanation = `${minStr} ${hours === 12 && mins === 45 ? 1 : displayHours} corresponds to ${answer}.`;
      break;
    }
    case 'money': {
      const coins = [0.05, 0.10, 0.25, 1.00];
      const count = Math.floor(Math.random() * 5) + 2;
      const coin = coins[Math.floor(Math.random() * coins.length)];
      const names = { 0.05: 'Nickels', 0.10: 'Dimes', 0.25: 'Quarters', 1.00: 'One-Dollar Coins' };
      answer = `$${(count * coin).toFixed(2)}`;
      questionText = `How much money is ${count} ${names[coin as keyof typeof names]}?`;
      options = [
        answer,
        `$${((count + 1) * coin).toFixed(2)}`,
        `$${((count - 1) * coin).toFixed(2)}`,
        `$0.50`,
      ];
      explanation = `${count} multiplied by the coin value $${coin.toFixed(2)} equals ${answer}.`;
      break;
    }
    case 'word-problems': {
      const names = ['Sam', 'Mia', 'Leo', 'Zoe'];
      const fruits = ['apples', 'oranges', 'bananas', 'peaches'];
      const p1 = names[Math.floor(Math.random() * names.length)];
      const f1 = fruits[Math.floor(Math.random() * fruits.length)];
      const start = Math.floor(Math.random() * 15) + 10;
      const shared = Math.floor(Math.random() * 8) + 2;
      answer = start - shared;
      questionText = `${p1} had ${start} ${f1}. They gave ${shared} to a friend. How many ${f1} does ${p1} have now?`;
      options = [answer, start + shared, answer + 2, Math.max(0, answer - 3)];
      explanation = `Subtract the shared fruit: ${start} - ${shared} = ${answer}.`;
      break;
    }
  }

  // Ensure unique option list and shuffle
  options = Array.from(new Set(options));
  while (options.length < 4) {
    const val = typeof answer === 'number' ? (answer as number) + Math.floor(Math.random() * 10) + 1 : `Option ${options.length}`;
    if (!options.includes(val)) options.push(val);
  }
  options = shuffleArray(options);

  return {
    questionText,
    answer,
    options,
    visualData,
    explanation,
  };
}
