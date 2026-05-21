const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

let habits = JSON.parse(localStorage.getItem('habits')) || []
let completions = JSON.parse(localStorage.getItem('completions')) || {}

let currentWeek = new Date()

const habitInput = document.getElementById('habitInput')
const addHabitBtn = document.getElementById('addHabitBtn')
const habitBody = document.getElementById('habitBody')
const tableHead = document.getElementById('tableHead')
const emptyState = document.getElementById('emptyState')

function getStartOfWeek(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day

  d.setDate(d.getDate() + diff)
  d.setHours(0, 0, 0, 0)

  return d
}

function formatDate(date) {
  return date.toISOString().split('T')[0]
}

function getWeekDates(date) {
  const start = getStartOfWeek(date)

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start)
    d.setDate(start.getDate() + i)
    return d
  })
}

function saveData() {
  localStorage.setItem('habits', JSON.stringify(habits))
  localStorage.setItem('completions', JSON.stringify(completions))
}

function calculateStreak(id) {
  let streak = 0
  const today = new Date()

  for (let i = 0; i < 365; i++) {
    const d = new Date(today)
    d.setDate(today.getDate() - i)

    const key = `${id}-${formatDate(d)}`

    if (completions[key]) {
      streak++
    } else {
      break
    }
  }

  return streak
}

function render() {
  const weekDates = getWeekDates(currentWeek)
  const today = formatDate(new Date())

  tableHead.innerHTML = '<th>Habit</th>'

  weekDates.forEach((date, index) => {
    const th = document.createElement('th')

    if (formatDate(date) === today) {
      th.classList.add('today')
    }

    th.innerHTML = `
      ${DAYS[index]}<br>
      <small>${date.getDate()}</small>
    `

    tableHead.appendChild(th)
  })

  const streakHead = document.createElement('th')
  streakHead.textContent = 'Streak'
  tableHead.appendChild(streakHead)

  habitBody.innerHTML = ''

  emptyState.style.display = habits.length === 0 ? 'block' : 'none'

  habits.forEach(habit => {
    const tr = document.createElement('tr')

    const nameTd = document.createElement('td')
    nameTd.className = 'habit-name'

    const input = document.createElement('input')
    input.value = habit.name

    input.addEventListener('input', () => {
      habit.name = input.value
      saveData()
    })

    const delBtn = document.createElement('button')
    delBtn.innerHTML = '✕'
    delBtn.className = 'delete-btn'

    delBtn.onclick = () => {
      habits = habits.filter(h => h.id !== habit.id)
      saveData()
      render()
    }

    nameTd.appendChild(input)
    nameTd.appendChild(delBtn)

    tr.appendChild(nameTd)

    weekDates.forEach(date => {
      const td = document.createElement('td')

      if (formatDate(date) === today) {
        td.classList.add('today')
      }

      const btn = document.createElement('button')
      btn.className = 'check-btn'

      const key = `${habit.id}-${formatDate(date)}`

      if (completions[key]) {
        btn.classList.add('checked')
        btn.innerHTML = '✓'
      }

      btn.onclick = () => {
        completions[key] = !completions[key]
        saveData()
        render()
      }

      td.appendChild(btn)
      tr.appendChild(td)
    })

    const streakTd = document.createElement('td')
    streakTd.innerHTML = `
      <span class="streak">🔥 ${calculateStreak(habit.id)}</span>
    `

    tr.appendChild(streakTd)

    habitBody.appendChild(tr)
  })
}

addHabitBtn.onclick = () => {
  const name = habitInput.value.trim()

  if (!name) return

  habits.push({
    id: Date.now().toString(),
    name,
  })

  habitInput.value = ''

  saveData()
  render()
}

prevWeek.onclick = () => {
  currentWeek.setDate(currentWeek.getDate() - 7)
  render()
}

nextWeek.onclick = () => {
  currentWeek.setDate(currentWeek.getDate() + 7)
  render()
}

todayBtn.onclick = () => {
  currentWeek = new Date()
  render()
}

render()