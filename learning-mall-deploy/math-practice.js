'use strict';

function buildMathPractice() {
  const questions = [];
  const example = (id, course, chapter) => ({id: 'generated-' + id, course, chapter, generated: true});
  function choice(meta, prompt, answer, distractors, explanation) {
    // Option order is stable per variant, so reloading preserves the answer position.
    const options = [answer, ...distractors];
    const shift = [...meta.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % options.length;
    options.push(...options.splice(0, shift));
    questions.push({...meta, prompt, type: 'mcq', part: meta.course === 'MTH026' ? 'Part A · 单选题' : 'Part B · 单选题',
      options: options.map(s => '$' + s + '$'), answer: options.indexOf(answer), explanation});
  }
  function long(meta, prompt, rubric, explanation) {
    questions.push({...meta, prompt, type: 'long', part: meta.course === 'MTH026' ? 'Part B · 综合题' : 'Part D · 综合题', rubric, explanation});
  }
  for (let a = 2; a <= 9; a++) {
    for (let b = 1; b <= 4; b++) {
      const calc = (chapter, kind) => example('m26-' + kind + '-' + a + '-' + b, 'MTH026', chapter);
      const algebra = (chapter, kind) => example('m28-' + kind + '-' + a + '-' + b, 'MTH028', chapter);
      const math = String.raw;
      choice(calc('Ch1', 'inverse'), math`If $f(x)=${a}x+${b}$, solve $f(x)=${a+b}$ for $x$.`,
        1, [0, a, a+b], 'Subtract the constant term and divide by the slope.');
      choice(calc('Ch2', 'limit'), math`Evaluate $\lim_{x\to ${b}} \dfrac{x^2-${b*b}}{x-${b}}+${a}$.`,
        2*b+a, [a, b+a, 2*b+a+1], math`Factor the numerator as $(x-${b})(x+${b})$ and cancel before substituting.`);
      choice(calc('Ch3', 'derivative'), math`If $f(x)=${a}x^2+x^${b+2}$, find $f'(1)$.`,
        2*a+b+2, [a+b+2, 2*a+b+1, 2*a+b+3], 'Use the power rule on both terms, then substitute 1.');
      choice(calc('Ch4', 'minimum'), math`At what $x$ does $f(x)=${a}x^2-${2*a*b}x+1$ achieve its global minimum?`,
        b, [-b, 0, 2*b], math`Set $f'(x)=2\cdot${a}(x-${b})=0$. The leading coefficient is positive, so the critical point is a global minimum.`);
      choice(calc('Ch5', 'integral'), math`Evaluate $\int_0^{${b}} (${2*a}x+1)\,dx$.`,
        a*b*b+b, [a*b*b, 2*a*b*b+b, a*b*b+b+1], math`An antiderivative is $${a}x^2+x$. Evaluate it at both bounds and subtract.`);
      long(calc('Ch5', 'parts'), math`Evaluate $\int_0^{${b}} x e^{${a}x}\,dx$ using integration by parts.`,
        ['Choose $u=x$ and integrate the exponential.', 'Evaluate both terms at the two endpoints.'],
        math`An antiderivative is $\dfrac{x e^{${a}x}}{${a}}-\dfrac{e^{${a}x}}{${a*a}}$. Therefore the result is $\dfrac{${a*b-1}e^{${a*b}}+1}{${a*a}}$.`);
      choice(calc('Ch7 §7.1–7.2', 'ode'), math`For $y'=${a}y$ and $y(0)=${b}$, find $y(2)$.`,
        math`${b}e^{${2*a}}`, [math`${b}e^{${a}}`, math`${b}e^{-${2*a}}`, math`${b}+${2*a}`],
        math`The solution is $y(x)=${b}e^{${a}x}$. Set $x=2$.`);
      long(calc('Ch7 §7.1–7.2', 'separable'), math`Solve $y'=${2*a}x/y$ with $y(0)=-${b}$ and state the largest interval containing 0.`,
        ['Separate the variables.', 'Use the initial condition to fix the constant and the sign.', 'State the interval of validity.'],
        math`Integrate $y\,dy=${2*a}x\,dx$ to get $y^2=${2*a}x^2+C$. Then $C=${b*b}$ and the negative branch is $y=-\sqrt{${2*a}x^2+${b*b}}$. It never vanishes, so the interval is $\mathbb R$.`);
      choice(algebra('§1.1–1.9', 'system'), math`For $x+y=${a+b}$ and $x-y=${a-b}$, find $x$.`,
        a, [a+b, -a, 2*a], 'Add the equations and divide by 2.');
      choice(algebra('§2.1–2.3', 'inverse'), math`What is the entry in row 1, column 2 of the inverse of $\begin{bmatrix}1&${a}\\0&${b}\end{bmatrix}$?`,
        math`-\frac{${a}}{${b}}`, [math`\frac{${a}}{${b}}`, 0, math`\frac{${a+b}}{${b}}`], 'Use the 2×2 inverse formula: negate the off-diagonal entry and divide by the determinant.');
      const structural = (id, prompt, answer, explanation) => questions.push({
        ...algebra('§3.1–3.2', id), prompt, answer, explanation, part: 'Part A · 判断题', type: 'tf'
      });
      structural('scaling', math`If $A$ is a $${b+2}\times${b+2}$ matrix with $\det A=1$, then $\det(${a}A)=${(a+b)%2 ? a**(b+2) : a}$.`,
        Boolean((a+b)%2), math`Multiplying each of the $${b+2}$ rows by $${a}$ multiplies the determinant by $${a}^{${b+2}}$.`);
      questions.push({...algebra('§2.8–2.9', 'rank'), type:'fill', part:'Part C · 填空',
        prompt: math`A $${a+4}\times${a+b+5}$ matrix has rank $${a}$. Give the dimensions of its null space and column space.`,
        blanks: [{label:'Null space', answer:[String(b+5)]}, {label:'Column space', answer:[String(a)]}],
        explanation: math`The column-space dimension is $${a}$. Rank–nullity gives nullity $${a+b+5}-${a}=${b+5}$.`});
      long(algebra('§5.1–5.3', 'eigen'), math`Diagonalize $A=\begin{bmatrix}${a}&${b}\\0&${a+b}\end{bmatrix}$ by finding $P,D$ with $A=PDP^{-1}$.`,
        ['Read the two distinct eigenvalues from the diagonal.', 'Solve both null-space equations.', 'Place matching eigenvectors and eigenvalues in the corresponding order.'],
        math`For $\lambda=${a}$, an eigenvector is $(1,0)^T$. For $\lambda=${a+b}$, the first row of $A-\lambda I$ gives $-x+y=0$, so $(1,1)^T$ works. Take $P=\begin{bmatrix}1&1\\0&1\end{bmatrix}$ and $D=\operatorname{diag}(${a},${a+b})$.`);
    }
  }
  return questions;
}
