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
      choice(calc('Ch1', 'domain'), math`What is the domain of $f(x)=\sqrt{${a}x-${a*b}}$`,
        math`[${b},\infty)`, [math`(${b},\infty)`, math`(-\infty,${b}]`, math`[-${b},\infty)`],
        math`A real square root needs $${a}x-${a*b}\ge0$, so $x\ge${b}$. Equality is allowed.`);
      choice(calc('Ch2', 'limit'), math`Evaluate $\lim_{x\to ${b}} \dfrac{x^2-${b*b}}{x-${b}}+${a}$.`,
        2*b+a, [a, b+a, 2*b+a+1], math`Factor the numerator as $(x-${b})(x+${b})$ and cancel before substituting.`);
      choice(calc('Ch2', 'piecewise'), math`Let $f(x)=\begin{cases}${a}x+${b},&x<1\\c,&x=1\\${b}x+${a},&x>1.\end{cases}$ What value of $c$ makes $f$ continuous at $1$?`,
        a+b, [a, 0, a+b+1], 'Both one-sided limits equal the sum of the two coefficients. The point value must equal that limit.');
      choice(calc('Ch3', 'derivative'), math`If $f(x)=${a}x^2+x^${b+2}$, find $f'(1)$.`,
        2*a+b+2, [a+b+2, 2*a+b+1, 2*a+b+3], 'Use the power rule on both terms, then substitute 1.');
      choice(calc('Ch3', 'chain'), math`Find $f'(0)$ when $f(x)=(1+${a}x)^{${b+2}}$.`,
        a*(b+2), [a, a*(b+1), a*(b+2)+1],
        'Use the chain rule on the outer power and multiply by the inner derivative.');
      choice(calc('Ch4', 'minimum'), math`At what $x$ does $f(x)=${a}x^2-${2*a*b}x+1$ achieve its global minimum?`,
        b, [-b, 0, 2*b], math`Set $f'(x)=2\cdot${a}(x-${b})=0$. The leading coefficient is positive, so the critical point is a global minimum.`);
      choice(calc('Ch4', 'inflection'), math`At which $x$ does $f(x)=${a}(x-${b})^3+x$ have an inflection point?`,
        b, [0, -b, b+1], math`The second derivative is $6\cdot${a}(x-${b})$, which changes sign at $x=${b}$.`);
      choice(calc('Ch5', 'integral'), math`Evaluate $\int_0^{${b}} (${2*a}x+1)\,dx$.`,
        a*b*b+b, [a*b*b, 2*a*b*b+b, a*b*b+b+1], math`An antiderivative is $${a}x^2+x$. Evaluate it at both bounds and subtract.`);
      choice(calc('Ch7 §7.1–7.2', 'basic-integral'), math`Evaluate $\int_0^{${b}} (${a}e^x+2)\,dx$.`,
        math`${a}(e^{${b}}-1)+${2*b}`, [math`${a}e^{${b}}+${2*b}`, math`${a}(e^{${b}}-1)+${b}`, math`${a}(e-1)+${2*b+1}`],
        'Use the antiderivative aeˣ + 2x, then subtract its nonzero value at the lower limit.');
      long(calc('Ch7 §7.1–7.2', 'parts'), math`Evaluate $\int_0^{${b}} x e^{${a}x}\,dx$ using integration by parts.`,
        ['Choose $u=x$ and integrate the exponential.', 'Evaluate both terms at the two endpoints.'],
        math`An antiderivative is $\dfrac{x e^{${a}x}}{${a}}-\dfrac{e^{${a}x}}{${a*a}}$. Therefore the result is $\dfrac{${a*b-1}e^{${a*b}}+1}{${a*a}}$.`);
      choice(calc('补充 · 微分方程', 'ode'), math`For $y'=${a}y$ and $y(0)=${b}$, find $y(2)$.`,
        math`${b}e^{${2*a}}`, [math`${b}e^{${a}}`, math`${b}e^{-${2*a}}`, math`${b}+${2*a}`],
        math`The solution is $y(x)=${b}e^{${a}x}$. Set $x=2$.`);
      long(calc('补充 · 微分方程', 'separable'), math`Solve $y'=${2*a}x/y$ with $y(0)=-${b}$ and state the largest interval containing 0.`,
        ['Separate the variables.', 'Use the initial condition to fix the constant and the sign.', 'State the interval of validity.'],
        math`Integrate $y\,dy=${2*a}x\,dx$ to get $y^2=${2*a}x^2+C$. Then $C=${b*b}$ and the negative branch is $y=-\sqrt{${2*a}x^2+${b*b}}$. It never vanishes, so the interval is $\mathbb R$.`);
      choice(algebra('§1.1–1.9', 'system'), math`For $x+y=${a+b}$ and $x-y=${a-b}$, find $x$.`,
        a, [a+b, -a, a+b+1], 'Add the equations and divide by 2.');
      choice(algebra('§1.1–1.9', 'consistency'), math`For which $c$ is the system $x+${a}y=${b}$, $2x+${2*a}y=c$ consistent?`,
        2*b, [b, -b, 2*b+1], 'The second left-hand side is twice the first, so the second right-hand side must also be twice the first.');
      choice(algebra('§2.1–2.3', 'inverse'), math`What is the entry in row 1, column 2 of the inverse of $\begin{bmatrix}1&${a}\\0&${b}\end{bmatrix}$?`,
        math`-\frac{${a}}{${b}}`, [math`\frac{${a}}{${b}}`, 0, math`\frac{${a+b}}{${b}}`], 'Use the 2×2 inverse formula: negate the off-diagonal entry and divide by the determinant.');
      const determinant = 5*a+b;
      questions.push({...algebra('§2.1–2.3', 'inverse-identity'), type:'tf', part:'Part A · 判断题',
        prompt: math`For every invertible matrix $A$ with $\det A=${determinant}$, $\det(A^{-1})=${(a+b)%2 ? math`\frac{1}{${determinant}}` : determinant}$.`,
        answer: Boolean((a+b)%2), explanation:'Take determinants in the identity A times its inverse equals the identity matrix. The two determinants multiply to 1.'});
      choice(algebra('§3.1–3.2', 'determinant'), math`Find the determinant of $\begin{bmatrix}${a}&1\\${b}&2\end{bmatrix}$.`,
        2*a-b, [2*a+b, 2*a-b-1, 2*a-b+1],
        'Multiply the main-diagonal entries and subtract the other diagonal product.');
      choice(algebra('§2.8–2.9', 'column-rank'), math`A $${a+b}\times${a+b+1}$ matrix has nullity $${b}$. What is its column-space dimension?`,
        a+1, [a, a+2, a+3], 'Subtract the nullity from the number of columns to find the rank.');
      const structural = (id, prompt, answer, explanation) => questions.push({
        ...algebra('§3.1–3.2', id), prompt, answer, explanation, part: 'Part A · 判断题', type: 'tf'
      });
      structural('scaling', math`If $A$ is a $${b+2}\times${b+2}$ matrix with $\det A=1$, then $\det(${a}A)=${(a+b)%2 ? a**(b+2) : a}$.`,
        Boolean((a+b)%2), math`Multiplying each of the $${b+2}$ rows by $${a}$ multiplies the determinant by $${a}^{${b+2}}$.`);
      questions.push({...algebra('§2.8–2.9', 'rank'), type:'fill', part:'Part C · 填空',
        prompt: math`A $${a+4}\times${a+b+5}$ matrix has rank $${a}$. Give the dimensions of its null space and column space.`,
        blanks: [{label:'Null space', answer:[String(b+5)]}, {label:'Column space', answer:[String(a)]}],
        explanation: math`The column-space dimension is $${a}$. Rank–nullity gives nullity $${a+b+5}-${a}=${b+5}$.`});
      questions.push({...algebra('§5.1–5.3', 'eigen-fill'), type:'fill', part:'Part C · 填空',
        prompt: math`For $A=\begin{bmatrix}-${a}&${b}\\0&${a+b}\end{bmatrix}$, give both eigenvalues in increasing order and the determinant.`,
        blanks:[{label:'Smaller eigenvalue',answer:[String(-a)]},{label:'Larger eigenvalue',answer:[String(a+b)]},
          {label:'Determinant',answer:[String(-a*(a+b))]}],
        explanation:math`The eigenvalues of a triangular matrix are its diagonal entries. Their product is $${-a*(a+b)}$.`});
      questions.push({...algebra('§5.1–5.3', 'eigen-shift'), type:'tf', part:'Part A · 判断题',
        prompt:math`If $A v=${a}v$ for $v\ne0$, then $(A+${b}I)v=${(a+b)%2 ? a+b : a-b}v$.`,
        answer:Boolean((a+b)%2),
        explanation:math`Distribute the product: $(A+${b}I)v=Av+${b}v=(${a}+${b})v$.`});
      long(algebra('§5.1–5.3', 'eigen'), math`Diagonalize $A=\begin{bmatrix}${a}&${b}\\0&${a+b}\end{bmatrix}$ by finding $P,D$ with $A=PDP^{-1}$.`,
        ['Read the two distinct eigenvalues from the diagonal.', 'Solve both null-space equations.', 'Place matching eigenvectors and eigenvalues in the corresponding order.'],
        math`For $\lambda=${a}$, an eigenvector is $(1,0)^T$. For $\lambda=${a+b}$, the first row of $A-\lambda I$ gives $-x+y=0$, so $(1,1)^T$ works. Take $P=\begin{bmatrix}1&1\\0&1\end{bmatrix}$ and $D=\operatorname{diag}(${a},${a+b})$.`);
    }
  }
  return questions;
}
