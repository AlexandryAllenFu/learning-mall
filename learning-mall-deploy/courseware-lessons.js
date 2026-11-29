'use strict';

// References use physical PDF page numbers. Worked examples are authored here.
const coursewareLessons = [
  {
    title:'复合函数的定义域与反函数', course:'mth026', chapter:'m26-ch1',
    match:/function composition|composite function|domain and range|inverse function|复合函数|定义域|反函数/i,
    concept:'先问输入能不能进入内层，再检查内层输出能不能进入外层。求反函数时，还要单独证明输出能唯一确定输入。',
    steps:[
      ['定义',String.raw`若 $h=g\circ f$，则 $h(x)=g(f(x))$，它的定义域是 $\{x\in D_f:f(x)\in D_g\}$。外层定义域约束的是 $f(x)$。`],
      ['算例',String.raw`取 $f(x)=x^2-1$、$g(t)=\sqrt t$。内层处处有定义，外层要求 $x^2-1\ge0$，所以 $D_h=(-\infty,-1]\cup[1,\infty)$。`],
      ['为什么要限制分支',String.raw`$h(2)=h(-2)$，因此在整个定义域没有反函数。限制到 $x\ge1$ 后，$y=\sqrt{x^2-1}$ 可唯一解为 $x=\sqrt{y^2+1}$，其中 $y\ge0$。最后代回两种复合，检查各自的定义域。`]],
    check:['若外层改成 g(t)=1/t，x=±1 能保留吗？','不能。外层现在要求 t≠0，内层输出在 x=±1 恰好为零。'],
    read:'做复合函数有两道门。先判断横坐标能不能输入内层，再把算出的内层结果交给外层。平方减一后开根号，需要平方至少等于一，所以有左、右两个分支。不同的输入可能给出同一个结果，整个定义域上就不能反解。只取右侧后，结果才能唯一对应回原输入。',
    sources:[['../materials/book/original.pdf',13,'Varberg 等《Calculus》Ch1 §1.5–1.6（PDF 第 13 页为章首页）'],['../materials/a1/original.pdf',1,'Assignment 1 第 2 题 · 自然定义域']]
  },
  {
    title:'两侧极限、点值与连续性', course:'mth026', chapter:'m26-ch2',
    match:/\blimits?\b|continuity|continuous function|epsilon|derivative limit|极限|连续性|左右极限/i,
    concept:'极限约束点附近的函数值，点值只参与连续性的最后一步。先区分趋近方式，再决定能否代入或约分。',
    steps:[
      ['定义与判据',String.raw`$\lim_{x\to a} f(x)=L$ 意味着任给 $\varepsilon>0$，可取 $\delta>0$ 使得 $0<|x-a|<\delta$ 时 $|f(x)-L|<\varepsilon$。若有左右两侧，有限双侧极限存在当且仅当两边趋于同一个值。`],
      ['把约分的条件写出来',String.raw`当 $x\ne2$，$\frac{x^2-4}{x-2}=x+2$。所以趋近 2 时它趋于 4。若令 $f(2)=7$，极限仍是 4；函数在 2 不连续。若填 $f(2)=4$，这个洞就补上了。`],
      ['从算例走回定义',String.raw`同一算例有 $|f(x)-4|=|x-2|$（$x\ne2$）。给定任意 $\varepsilon$，取 $\delta=\varepsilon$ 即可。这里无需用到 $f(2)$。`]],
    check:['若左极限为 3、右极限为 4，改变 f(a) 能让它连续吗？','不能。两侧不等，双侧极限就不存在。单改点值不会改变两侧邻域。'],
    read:'想象在目标点两侧分别向它靠近。只有两侧看到同一个数，双侧极限才存在。分式能约去横坐标减二，是因为我们只在靠近二、还没到二的位置讨论。两侧都靠近四。点值填七，极限依然是四；填四才连续。要把这件事写成严谨证明，误差恰好等于横坐标离二的距离，把允许距离取成允许误差即可。',
    sources:[['../materials/book/original.pdf',83,'Varberg 等《Calculus》Ch2 §2.1–2.3、§2.7（章首页）'],['../materials/l2/original.pdf',1,'Lecture 2 · Limits'],['../materials/a2/original.pdf',1,'Assignment 2 第 1 题 · 左右极限和图像']]
  },
  {
    title:'链式法则与隐式求导', course:'mth026', chapter:'m26-ch3',
    match:/chain rule|implicit differentiation|related rates|differentiation rules|链式法则|隐函数求导|相关变化率|复合函数求导/i,
    concept:'复合变化率等于外层对中间量的变化率乘上中间量自身的变化率。隐式方程里的 y 是 x 的局部函数。',
    steps:[
      ['拆层',String.raw`令 $u=g(x)$、$y=f(u)$。在 $g$ 于 $x$ 可导、$f$ 于 $g(x)$ 可导时，$y'=f'(g(x))g'(x)$。例如 $\frac{d}{dx}(1+x^2)^3=3(1+x^2)^2\cdot2x$。`],
      ['隐式例题',String.raw`若 $x^2+y^2=25$，对 $x$ 求导得 $2x+2yy'=0$，因为 $y^2$ 外层求导是 $2y$，内层是 $y'$。在 $y\ne0$ 的支上，$y'=-x/y$。`],
      ['检验限制',String.raw`在 $(3,4)$，切线斜率是 $-3/4$；在 $(5,0)$ 不能除以 $y$，此处圆的切线竖直。也可直接将上半圆写成 $y=\sqrt{25-x^2}$，求导核对。`]],
    check:['相关变化率题里，已知 r=5，何时应把 5 代进 A=πr²？','如果半径随时间变化，应先对时间求导得 dA/dt=2πr·dr/dt，再代入该时刻的 r=5。'],
    read:'链式法则的核心是拆层。先看外层量怎样随中间量变化，再乘上中间量怎样随自变量变化。圆的方程里，纵坐标也在变化。对纵坐标的平方求导，除了两倍纵坐标，还要乘纵坐标本身的导数。因此在三、四这个点，切线斜率是负四分之三。在五、零这个点不能照搬这个除法，因为切线是竖直的。',
    sources:[['../materials/book/original.pdf',131,'Varberg 等《Calculus》Ch3 §3.5（章首页）'],['../materials/l5/original.pdf',1,'Lecture 5 · Derivatives'],['../materials/a5/original.pdf',1,'Assignment 5 第 1–2 题 · 切线与变化率']]
  },
  {
    title:'闭区间最值与导数判别', course:'mth026', chapter:'m26-ch4',
    match:/extrema|extremum|maxima|minima|optimization|concavity|critical points?|最值|极值|凹凸性|驻点|优化/i,
    concept:'闭区间的全局最值要比较全部候选点。导数为零只能给出候选，不能单凭这个等式下结论。',
    steps:[
      ['为什么只查这些点',String.raw`$f$ 在 $[a,b]$ 上连续，保证绝对最值存在。若最值点位于内部且 $f$ 在该点可导，费马定理给出 $f'=0$。因此要查端点、内部驻点以及 $f$ 有定义但不可导的内部点。`],
      ['逐一列候选',String.raw`令 $f(x)=x^3-3x$，区间为 $[-2,3]$。$f'(x)=3(x-1)(x+1)$，内部候选为 $-1,1$，端点为 $-2,3$。`],
      ['比较并验算',String.raw`对应函数值为 $f(-2)=-2$、$f(-1)=2$、$f(1)=-2$、$f(3)=18$。最大值 18 只在右端点取得，最小值 $-2$ 同时在 $-2$ 与 $1$ 取得。`]],
    check:['f(x)=x³ 在 x=0 导数为零。能断定是局部最值吗？','不能。导数 3x² 在零点两侧同号，函数穿过零点继续增长。'],
    read:'先用连续性保证最值确实能取到。然后列候选：左右端点、内部导数为零的点，以及内部有定义却不可导的点。最后比较原函数的值，不是比较导数大小。算例里右端点给出十八，比两个驻点都高。如果只找导数等于零，会直接漏掉最大值。',
    sources:[['../materials/book/original.pdf',201,'Varberg 等《Calculus》Ch4 §4.1–4.4（章首页）'],['../materials/l7/original.pdf',2,'Lecture 7 · Extrema']]
  },
  {
    title:'定积分、累积函数与微积分基本定理', course:'mth026', chapter:'m26-ch5',
    match:/riemann|fundamental theorem of calculus|definite integral|accumulation function|黎曼|定积分|微积分基本定理|变上限/i,
    concept:'定积分是有符号累积。基本定理把累积的变化率和原函数计算联系起来，这是两个互补方向。',
    steps:[
      ['由和到积分',String.raw`把 $[a,b]$ 切成小段，对 $f(x_i^*)\Delta x_i$ 求和。对连续函数，当网格最大长度趋于零时，这些和趋于 $\int_a^b f(x)\,dx$。函数在横轴下方的区间贡献负值。`],
      ['基本定理为什么成立',String.raw`令 $F(x)=\int_a^x f(t)\,dt$。差商 $\frac{F(x+h)-F(x)}h=\frac1h\int_x^{x+h} f(t)\,dt$ 是一小段上的平均值。$f$ 在 $x$ 连续使该平均值趋于 $f(x)$；于是 $F'(x)=f(x)$。`],
      ['用原函数计算定积分',String.raw`设 $H$ 是 $f$ 的任意原函数。由于 $(H-F)'=0$，中值定理说明 $H-F$ 是常数。由 $F(a)=0$ 可知常数等于 $H(a)$，所以 $\int_a^b f(t)dt=H(b)-H(a)$。`],
      ['同一步骤解决变上限',String.raw`$G(x)=\int_0^{x^2}(1+t^2)dt$。令 $F(u)=\int_0^u(1+t^2)dt$，则 $G=F\circ(x^2)$，所以 $G'(x)=(1+x^4)\cdot 2x$。核对：积分先算成 $x^2+x^6/3$，求导得同一结果。`]],
    check:['为什么从 −1 到 1 的积分 ∫x dx 为 0，但图形总面积不是 0？','奇函数的两段积分彼此抵消。求几何面积要积分 |x|，结果为 1。'],
    read:'定积分首先是将每小段的高度乘宽度，再把它们加起来。横轴下方的贡献是负的。把上限向前挪一点，增加的积分除以挪动的距离，就是那一小段的平均高度。连续性保证这段平均高度趋向当前位置的高度。反过来，任何一个原函数减去这个累积函数，导数都为零，所以相差常数。这个常数正是原函数在下限的值，定积分因此等于原函数上限减下限。现在看例题：被积函数是一加变量的平方，上限是横坐标的平方。先把上限代回被积函数，得到一加横坐标的四次方，再乘上上限自身的导数，也就是两倍横坐标。把积分先算成横坐标的平方加上六次方除以三，求导后会得到同一个结果。',
    sources:[['../materials/book/original.pdf',304,'Varberg 等《Calculus》§5.3 · 第一基本定理'],['../materials/book/original.pdf',322,'§5.4 Problem Set · 定积分计算与代换']]
  },
  {
    title:'分部积分从乘积法则推出', course:'mth026', chapter:'m26-ch7',
    match:/integration by parts|tabular integration|product rule for integration|分部积分/i,
    concept:'目的不是套口诀。把乘积的两个微分项换位，让剩下的积分比原题更容易。',
    steps:[
      ['公式的来源',String.raw`乘积法则给出 $(uv)'=u'v+uv'$。两边在 $[a,b]$ 积分并移项，就有 $\int_a^b u\,dv=[uv]_a^b-\int_a^b v\,du$，这里可取 $u,v$ 连续可微。`],
      ['拆项并计算',String.raw`计算 $\int_0^1 xe^{2x}dx$。取 $u=x$ 与 $dv=e^{2x}dx$，于是 $du=dx,v=\tfrac12e^{2x}$。代入为 $[\tfrac12 xe^{2x}]_0^1-\tfrac12\int_0^1 e^{2x}dx=\tfrac14(e^2+1)$。`],
      ['核对边界项',String.raw`原函数为 $\tfrac12xe^{2x}-\tfrac14e^{2x}$。求导后两个附加项抵消，得到 $xe^{2x}$。下限处第一项为零，第二项仍为 $-1/4$，必须整体代入再相减。`]],
    check:['对 ∫x·cos(x) dx，为什么通常把 u 选成 x？','x 求导变成 1，cos 的原函数 sin 易得。剩余积分因此比原题简单。'],
    read:'分部积分来自乘积法则。积分两个乘积项，再移项，就把原先那个难积分换成了一个边界项和另一个积分。看这道从零到一的积分，被积函数是横坐标乘以自然指数的两倍横坐标次方。选横坐标当作要微分的因子，它微分后只剩一。指数那一项积分以后要除以二。代回公式，先计算乘积的边界项，再减去剩余的指数积分。把上下限整体代入，下限处只有边界项为零，指数的原函数仍要代入。最终答案是自然常数的平方加一，再除以四。最后求导验算：两项指数贡献互相抵消，留下的正好是原来的被积函数。',
    sources:[['../materials/book/original.pdf',402,'Varberg 等《Calculus》§7.2 · 从乘积法则推出分部积分'],['../materials/book/original.pdf',406,'Problem Set 7.2 · 分部积分原题']]
  },
  {
    title:'行消元、主元与方程是否相容',course:'mth028',chapter:'m28-s1',
    match:/row reduc|gaussian elimination|echelon|augmented matrix|pivot columns?|linear systems?|行消元|阶梯形|增广矩阵|线性方程组|主元/i,
    concept:'把行操作理解为改写同一组约束。行操作同时施加给系数和常数项，所以解集保持不变。',
    steps:[
      ['为什么等价',String.raw`交换两行只改顺序；乘非零常数可用倒数撤回；把一行的倍数加到另一行，可通过减回相同倍数撤回。每一步都有逆操作，因而不丢解，也不添解。`],
      ['算一遍相容性',String.raw`方程 $x+2y=3$ 与 $2x+4y=b$。把第二行减去第一行的两倍，得到 $0=b-6$。若 $b\ne6$ 无解；若 $b=6$，设 $y=t$，就有 $x=3-2t$，因此无穷多解。`],
      ['从行看列',String.raw`最右侧的矛盾行只是在增广列出现主元，所以判为不相容。若相容，系数列无主元的变量是自由变量；不能直接凭矩阵中非零行数判唯一解。`]],
    check:['若三个未知量对应三个系数主元，且系统相容，解有几个？','恰好一个。每个未知量都被主元约束，没有自由变量。'],
    read:'每一次行操作都能撤回，所以方程组的解集没有变化。第二行减去第一行的两倍之后，左边全是零。右边如果不是零，就是矛盾；右边如果也是零，这一行没有增加约束。于是第二个变量可以任意取值，第一个变量用第一条方程表示。判断唯一解之前，先判断有没有矛盾。',
    sources:[['../algebra/materials/a2/original.pdf',1,'MTH028 Assignment 2 §1.2 第 1 题 · 行化简及主元']]
  },
  {
    title:'矩阵逆为什么能解多组右端项',course:'mth028',chapter:'m28-s2',
    match:/inverse matr|inverse of a matrix|invertible matrix|matrix invert|matrix multiplication|逆矩阵|矩阵求逆|矩阵乘法/i,
    concept:'若 A 可逆，逆矩阵是撤回线性变换的算子。对于同一系数矩阵的多组右端项，只须构造一次逆矩阵。',
    steps:[
      ['从矩阵等式推导',String.raw`同一个行操作序列相当于左乘可逆矩阵 $E$。若把 $[A\mid I]$ 化成 $[I\mid E]$，则 $EA=I$，右半部就是 $A^{-1}$。这解释了为什么必须对两半做相同行操作。`],
      ['计算并核对',String.raw`令 $A=\begin{pmatrix}5&3\\7&4\end{pmatrix}$；$\det A=20-21=-1$，所以 $A^{-1}=\begin{pmatrix}-4&3\\7&-5\end{pmatrix}$。相乘得 $AA^{-1}=I$。这是 Assignment 7 第 1 题的系数矩阵。`],
      ['把逆矩阵用于第一组右端项',String.raw`对 $b_1=(3,-2)^\mathsf T$，$x=A^{-1}b_1=(-18,31)^\mathsf T$。代回第一行得到 $-90+93=3$，第二行得到 $-126+124=-2$。练习第二组时无需重新求逆。`]],
    check:['若增广左半部化简后出现零行，能继续读取右半部当作 A⁻¹ 吗？','不能。左半部达不到单位矩阵，A 不可逆。'],
    read:'逆矩阵的含义是把原变换撤回。左边把系数矩阵化成单位矩阵时，右边同步记录了所有行操作。左边达到单位矩阵，右边记录的整体操作就是逆矩阵。练习里先核对两个矩阵相乘得到单位矩阵，再将逆矩阵乘右端向量。计算结束应代回原方程的每一行。',
    sources:[['../algebra/materials/l7/original.pdf',2,'MTH028 Lecture 7 · 矩阵运算与乘法'],['../algebra/materials/a7/original.pdf',1,'MTH028 Assignment 7 §2.2 第 1 题 · 两组右端项']]
  },
  {
    title:'列空间、零空间和秩—零化度',course:'mth028',chapter:'m28-s28',
    match:/column space|null space|nullity|rank.nullity|subspaces?|列空间|零空间|零化度|子空间|矩阵的秩/i,
    concept:'列空间问能到达哪些输出，零空间问哪些输入被送到零。两者是不同空间，常常连向量的长度都不同。',
    steps:[
      ['先写维数',String.raw`对 $A\in\mathbb R^{m\times n}$，$\operatorname{Col}A\subseteq\mathbb R^m$，$\operatorname{Nul}A\subseteq\mathbb R^n$。若有 $r$ 个系数主元，便有 $n-r$ 个自由变量，所以 $\dim\operatorname{Col}A+\dim\operatorname{Nul}A=n$。`],
      ['同时构造两组基',String.raw`取 $A=\begin{pmatrix}1&2&1\\2&4&2\end{pmatrix}$。只在第 1 列有主元，因此列空间基取原矩阵的列 $(1,2)^\mathsf T$。方程 $x_1+2x_2+x_3=0$ 给出 $x=x_2(-2,1,0)^\mathsf T+x_3(-1,0,1)^\mathsf T$。这两向量构成零空间基。`],
      ['为什么用原列',String.raw`行化简把 $A$ 变为 $EA$，会改变列向量本身，甚至改变列空间的位置。可逆的 $E$ 保留列间依赖关系，所以可从化简矩阵读主元列号，再回去取原列。`]],
    check:['上例的列空间基向量为何有 2 个分量，而零空间基向量有 3 个？','前者是输出空间的向量，后者是输入空间的向量。矩阵将三维输入映成二维输出。'],
    read:'先区分空间。矩阵有几列，就吃进几个分量；有几行，就给出几个分量。列空间属于输出，零空间属于输入。列空间的基不能直接抄行化简后的列。只能抄主元所在的列号，然后回原矩阵取列。零空间则用化简后的方程，令每个自由变量轮流取一，其余取零来得到基向量。',
    sources:[['../algebra/materials/a8/original.pdf',1,'MTH028 Assignment 8 §2.8 第 1–2 题 · Col A 与 Nul A']]
  },
  {
    title:'行列式的行操作与三角矩阵',course:'mth028',chapter:'m28-s3',
    match:/determinant|cofactor|行列式|余子式/i,
    concept:'用消元算行列式时，既要得到三角形，也要记账。三种行操作对行列式的影响各不相同。',
    steps:[
      ['记账规则',String.raw`交换两行变号；某行乘 $c$ 使行列式乘 $c$；把一行的倍数加到另一行不改变行列式。最后的三角矩阵，行列式是对角元素乘积。`],
      ['实算一题',String.raw`对 $A=\begin{pmatrix}0&2\\3&4\end{pmatrix}$，只交换两行便成上三角矩阵 $U=\begin{pmatrix}3&4\\0&2\end{pmatrix}$，$\det U=6$。因为交换了一次，$\det A=-6$。用二阶公式核对：$0\cdot4-2\cdot3=-6$。`],
      ['推广到倍乘',String.raw`若每一行都乘 $c$，共 $n$ 行，累积因子为 $c^n$，因此 $\det(cA)=c^n\det A$。不能把整矩阵倍乘误认为只放大一行。`]],
    check:['用加倍数操作化三角后，一个对角元为 0，能否判断原矩阵不可逆？','能。三角矩阵行列式为零，加倍数操作保持行列式，所以原矩阵也不可逆。'],
    read:'用行操作算行列式，每一步都要记账。交换行，符号翻转；一行乘常数，行列式也乘它；行与行的倍数相加，则不用记因子。算例只交换一次，三角阵的主对角线乘起来是六，所以原答案是负六。整个方阵乘常数，相当于每一行都乘一次。',
    sources:[['../algebra/materials/a4/original.pdf',1,'MTH028 Assignment 4 §3.1 第 1 题 · 三角矩阵行列式'],['../algebra/materials/a9/original.pdf',1,'MTH028 Assignment 9 · 行列式练习']]
  },
  {
    title:'特征空间与对角化为什么需要独立向量',course:'mth028',chapter:'m28-s5',
    match:/eigenvalue|eigenvector|eigenspace|diagonali[sz]|characteristic polynomial|特征值|特征向量|特征空间|对角化/i,
    concept:'命中特征值只是起点。能否对角化，要看能否用独立特征向量组成完整的一组基。',
    steps:[
      ['由特征方程推导',String.raw`$Av=\lambda v$ 且 $v\ne0$，等价于 $(A-\lambda I)v=0$ 有非零解，所以 $\det(A-\lambda I)=0$。求出 $\lambda$ 后，还要对每个 $\lambda$ 单独求零空间。`],
      ['可对角化的算例',String.raw`令 $A=\begin{pmatrix}2&1\\0&3\end{pmatrix}$，特征值为 2、3。分别解零空间可取 $v_2=(1,0)^\mathsf T$ 与 $v_3=(1,1)^\mathsf T$。令 $P=[v_2,v_3]$，$D=\operatorname{diag}(2,3)$，则逐列有 $AP=PD$，且 $P$ 可逆，故 $A=PDP^{-1}$。`],
      ['反例说明限制',String.raw`若改成 $B=\begin{pmatrix}2&1\\0&2\end{pmatrix}$，唯一特征值 2 的代数重数为 2，但 $(B-2I)v=0$ 要求第二坐标为零，特征空间只有一维。找不到两条独立特征向量，因此 $B$ 不能对角化。`]],
    check:['如果把 P 的两列对调，要怎样修改 D？','同时对调 D 的两个对角元。AP=PD 的逐列等式要求一一对应。'],
    read:'第一步用特征方程找特征值。第二步才是决定能否对角化的关键：每个特征值都要解一套齐次方程，求出特征空间。要把这些特征向量拼成一个可逆的矩阵。一个特征值即使重复两次，对应的空间也可能只有一个方向。验算时，用原矩阵乘每一列，必须得到这列向量乘相应的特征值。',
    sources:[['math-mth028-a5',1,'MTH028 Assignment 5 §5.1 第 1 题 · λ = 3 的特征空间']]
  }
];
