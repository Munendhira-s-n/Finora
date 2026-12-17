type AnalyticsTransaction = {
  id: number
  title: string
  category: string
  amount: number
  date: string
  type: 'income' | 'expense'
}

type Props = {
  transactions: AnalyticsTransaction[]
  isKollywood: boolean
}

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const shortMoney = (amount: number) => {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`
  }

  if (amount >= 1000) {
    return `₹${(amount / 1000).toFixed(1)}k`
  }

  return `₹${amount}`
}

const monthNames = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const chartColors = [
  '#176b4d',
  '#e5a52e',
  '#648bd8',
  '#b184c9',
  '#dc6464',
  '#87958b',
]

function Analytics({ transactions, isKollywood }: Props) {
  const now = new Date()

  // LAST SIX MONTHS
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - 5 + index,
      1
    )

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1
    ).padStart(2, '0')}`

    return {
      key,
      label: monthNames[date.getMonth()],
      income: 0,
      expenses: 0,
    }
  })

  transactions.forEach((item) => {
    const month = months.find(
      (entry) => entry.key === item.date.slice(0, 7)
    )

    if (month) {
      if (item.type === 'income') {
        month.income += item.amount
      } else {
        month.expenses += item.amount
      }
    }
  })

  // ALL-TIME FINANCIAL TOTALS
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  const savings = totalIncome - totalExpenses

  const savingsRate = totalIncome > 0
    ? Math.round((savings / totalIncome) * 100)
    : 0

  const progressRate = Math.max(
    0,
    Math.min(100, savingsRate)
  )

  // EXPENSE CATEGORY BREAKDOWN
  const expenseCategories = transactions
    .filter((item) => item.type === 'expense')
    .reduce<Record<string, number>>((result, item) => {
      result[item.category] =
        (result[item.category] || 0) + item.amount

      return result
    }, {})

  const categoryList = Object.entries(expenseCategories)
    .sort((a, b) => b[1] - a[1])

  const totalCategoryExpense = categoryList.reduce(
    (sum, item) => sum + item[1],
    0
  )

  const highestCategory = categoryList[0]
  const highestCategoryShare = totalCategoryExpense > 0 && highestCategory
    ? Math.round((highestCategory[1] / totalCategoryExpense) * 100)
    : 0

  // Six-month average includes months with zero recorded expenses.
  const averageMonthlyExpenses = Math.round(
    months.reduce((sum, month) => sum + month.expenses, 0) / months.length
  )

  // HIGHEST SPENDING MONTH
  const highestMonth = [...months]
    .filter((month) => month.expenses > 0)
    .sort((a, b) => b.expenses - a.expenses)[0]

  // CHART SCALE
  const maxValue = Math.max(
    ...months.flatMap((item) => [
      item.income,
      item.expenses,
    ]),
    1
  )

  // INSIGHTS
  const insight = totalExpenses === 0
    ? 'No expenses recorded yet. Add a transaction to unlock your spending insights.'
    : savings < 0
      ? 'Your expenses are higher than your income. Review your spending and make a plan.'
      : savingsRate >= 30
        ? 'Great progress! You are saving a healthy portion of your recorded income.'
        : savingsRate >= 10
          ? 'You are saving some money. A little more expense control could improve your progress.'
          : 'Most of your recorded income is being spent. Look for categories where you can reduce costs.'

  const cinemaInsight = totalExpenses === 0
    ? 'Innum spending scene aarambikkala pola!'
    : savings < 0
      ? 'Aiyayo! Selavu hero-va maariduchu. Konjam control pannunga!'
      : savingsRate >= 30
        ? 'Thalaivaa! Savings-la vera level performance!'
        : savingsRate >= 10
          ? 'Nalla pogudhu... innum konjam save pannalaam!'
          : 'Kaasu vandha speed-ah vida pogura speed adhigama irukku!'

  // DONUT CHART DATA
  let accumulated = 0

  const donutSegments = categoryList.map(([name, value], index) => {
    const percentage =
      (value / (totalCategoryExpense || 1)) * 100

    const segment = {
      name,
      value,
      color: chartColors[index % chartColors.length],
      percentage,
      offset: accumulated,
    }

    accumulated += percentage
    return segment
  })

  const circumference = 2 * Math.PI * 65

  return (
    <section className="analytics-section">

      {/* ANALYTICS HEADER */}

      <div className="analytics-heading">
        <div>
          <span className="eyebrow">
            {isKollywood
              ? 'KANAKKU PAARKKURA SCENE'
              : 'FINANCIAL REPORT'}
          </span>

          <h2>
            {isKollywood
              ? 'Panathoda Full Story!'
              : 'Financial Analytics'}
          </h2>

          <p>
            {isKollywood
              ? 'Vandhadhu evlo? Ponadhu evlo?'
              : 'Understand your income, expenses and savings.'}
          </p>
        </div>

        <span className="analytics-period">
          Last 6 months
        </span>
      </div>

      {/* FINANCIAL SUMMARY */}

      <div className="analytics-summary">
        <div className="analytics-stat">
          <span>All-time recorded income</span>
          <strong>{money(totalIncome)}</strong>
        </div>

        <div className="analytics-stat">
          <span>All-time recorded expenses</span>
          <strong>{money(totalExpenses)}</strong>
        </div>

        <div className="analytics-stat">
          <span>Net savings</span>
          <strong className={
            savings >= 0
              ? 'analytics-positive'
              : 'analytics-negative'
          }>
            {money(savings)}
          </strong>
        </div>
      </div>

      {/* CHARTS */}

      <div className="analytics-grid">

        {/* INCOME VS EXPENSES */}

        <div className="dashboard-card analytics-card">
          <div className="section-heading">
            <div>
              <h3>
                {isKollywood
                  ? 'Vandhadhu vs Ponadhu'
                  : 'Income vs Expenses'}
              </h3>

              <p>
                Monthly financial comparison
              </p>
            </div>
          </div>

          <div className="analytics-chart-wrapper">
            <svg
              viewBox="0 0 600 270"
              role="img"
              aria-label="Income and expenses comparison for the last six months"
              className="analytics-svg-chart"
            >
              {/* GRID LINES */}

              {[0, 1, 2, 3].map((line) => (
                <line
                  key={line}
                  x1="35"
                  y1={210 - line * 50}
                  x2="585"
                  y2={210 - line * 50}
                  stroke={isKollywood ? '#49372c' : '#e8ede9'}
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
              ))}

              {/* MONTHLY BARS */}

              {months.map((month, index) => {
                const center = 85 + index * 88

                const incomeHeight =
                  (month.income / maxValue) * 175

                const expenseHeight =
                  (month.expenses / maxValue) * 175

                const incomeY = 210 - incomeHeight
                const expenseY = 210 - expenseHeight

                return (
                  <g key={month.key}>

                    {/* INCOME BAR */}

                    {month.income > 0 && (
                      <>
                        <rect
                          x={center - 19}
                          y={incomeY}
                          width="23"
                          height={incomeHeight}
                          rx="4"
                          fill="#176b4d"
                        >
                          <title>
                            {month.label} Income: {money(month.income)}
                          </title>
                        </rect>

                        <text
                          x={center - 8}
                          y={Math.max(18, incomeY - 8)}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill={isKollywood ? '#fff2d0' : '#176b4d'}
                        >
                          {shortMoney(month.income)}
                        </text>
                      </>
                    )}

                    {/* EXPENSE BAR */}

                    {month.expenses > 0 && (
                      <>
                        <rect
                          x={center + 9}
                          y={expenseY}
                          width="23"
                          height={expenseHeight}
                          rx="4"
                          fill="#e5b65d"
                        >
                          <title>
                            {month.label} Expenses: {money(month.expenses)}
                          </title>
                        </rect>

                        <text
                          x={center + 20}
                          y={Math.max(18, expenseY - 8)}
                          textAnchor="middle"
                          fontSize="10"
                          fontWeight="600"
                          fill={isKollywood ? '#fff2d0' : '#a97817'}
                        >
                          {shortMoney(month.expenses)}
                        </text>
                      </>
                    )}

                    {/* MONTH LABEL */}

                    <text
                      x={center + 6}
                      y="235"
                      textAnchor="middle"
                      fontSize="12"
                      fill={isKollywood ? '#c4b8a4' : '#87928b'}
                    >
                      {month.label}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-dot income-dot" />
              Income
            </span>

            <span>
              <i className="legend-dot expense-dot" />
              Expenses
            </span>
          </div>

          {/* EXACT MONTHLY AMOUNTS */}

          <div className="monthly-values">
            {months.map((month) => (
              <div className="monthly-value-item" key={month.key}>
                <strong>{month.label}</strong>

                <span className="monthly-income">
                  Income: {money(month.income)}
                </span>

                <span className="monthly-expense">
                  Expenses: {money(month.expenses)}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-side-column">

        {/* EXPENSE BREAKDOWN */}

        <div className="dashboard-card analytics-card">
          <div className="section-heading">
            <div>
              <h3>
                {isKollywood
                  ? 'Kaasu Enga Pochu?'
                  : 'Expense Breakdown'}
              </h3>

              <p>Spending by category</p>
            </div>
          </div>

          {categoryList.length === 0 ? (
            <div className="empty-transactions">
              {isKollywood
                ? 'Innum selavu records varala boss!'
                : 'No expense data available yet.'}
            </div>
          ) : (
            <div className="analytics-donut-area">

              <svg
                viewBox="0 0 180 180"
                role="img"
                aria-label="Expense breakdown by category"
                className="analytics-donut-svg"
              >
                <circle
                  cx="90"
                  cy="90"
                  r="65"
                  fill="none"
                  stroke={isKollywood ? '#49372c' : '#e8ede9'}
                  strokeWidth="25"
                />

                {donutSegments.map((segment) => (
                  <circle
                    key={segment.name}
                    cx="90"
                    cy="90"
                    r="65"
                    fill="none"
                    stroke={segment.color}
                    strokeWidth="25"
                    strokeDasharray={`${
                      (segment.percentage / 100) * circumference
                    } ${circumference}`}
                    strokeDashoffset={
                      -(segment.offset / 100) * circumference
                    }
                    transform="rotate(-90 90 90)"
                  >
                    <title>
                      {segment.name}: {money(segment.value)}
                    </title>
                  </circle>
                ))}

                <text
                  x="90"
                  y="86"
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill={isKollywood ? '#fff2d0' : '#172b24'}
                >
                  {money(totalCategoryExpense)}
                </text>

                <text
                  x="90"
                  y="105"
                  textAnchor="middle"
                  fontSize="10"
                  fill={isKollywood ? '#c4b8a4' : '#87928b'}
                >
                  Total spent
                </text>
              </svg>

              <div className="analytics-category-list">
                {categoryList.map(([name, value], index) => (
                  <div className="analytics-category" key={name}>
                    <span>
                      <i
                        style={{
                          background: chartColors[
                            index % chartColors.length
                          ],
                        }}
                      />
                      {name}
                    </span>

                    <strong>{money(value)}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

          <div className="analytics-side-metrics">
            <div className="dashboard-card analytics-mini-card">
              <span className="analytics-mini-label">
                {isKollywood ? 'Adhiga Selavu Category' : 'Top Spending Category'}
              </span>
              {highestCategory ? (
                <>
                  <strong>{highestCategory[0]}</strong>
                  <span className="analytics-mini-value">{money(highestCategory[1])}</span>
                  <div className="analytics-mini-track">
                    <div style={{ width: `${highestCategoryShare}%` }} />
                  </div>
                  <small>{highestCategoryShare}% of recorded expenses</small>
                </>
              ) : (
                <p>{isKollywood ? 'Innum data varala boss!' : 'No expense data yet.'}</p>
              )}
            </div>

            <div className="dashboard-card analytics-mini-card">
              <span className="analytics-mini-label">
                {isKollywood ? 'Maasa Average Selavu' : 'Average Monthly Spending'}
              </span>
              <strong className="analytics-mini-value">
                {money(averageMonthlyExpenses)}
              </strong>
              <small>Monthly average across the last 6 months</small>
              {highestMonth && (
                <p className="analytics-mini-note">
                  Highest: {highestMonth.label} · {money(highestMonth.expenses)}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* SAVINGS PERFORMANCE */}

      <div className="dashboard-card analytics-card savings-performance">
        <div className="section-heading">
          <div>
            <h3>
              {isKollywood
                ? 'Savings-la Namma Performance!'
                : 'Savings Performance'}
            </h3>

            <p>Income saved after recorded expenses</p>
          </div>

          <strong className="savings-percentage">
            {savingsRate}%
          </strong>
        </div>

        <div className="analytics-progress">
          <div
            style={{
              width: `${progressRate}%`,
            }}
          />
        </div>

        <p className="analytics-insight">
          {isKollywood ? cinemaInsight : insight}
        </p>
      </div>

      {/* FINANCIAL INSIGHT */}

      <div className="dashboard-card analytics-card financial-insight">
        <h3>
          {isKollywood
            ? 'Innaiku Oru Dialogue!'
            : 'Financial Insight'}
        </h3>

        <p>
          {isKollywood ? cinemaInsight : insight}
        </p>

        {highestCategory && (
          <p className="insight-detail">
            {isKollywood
              ? `Indha records-la ${highestCategory[0]} dhaan adhiga selavu!`
              : `Your highest recorded expense category is ${highestCategory[0]} (${money(highestCategory[1])}).`}
          </p>
        )}

        {highestMonth && (
          <p className="insight-detail">
            {isKollywood
              ? `${highestMonth.label} maasam dhaan adhiga selavu scene!`
              : `${highestMonth.label} has the highest expenses among the six displayed months.`}
          </p>
        )}
      </div>

    </section>
  )
}

export default Analytics