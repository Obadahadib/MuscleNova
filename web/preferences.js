import { days } from './planner.js'

export const trainingOptions = {
  goal: ['Consistency', 'General fitness', 'Strength', 'Muscle maintenance', 'Hypertrophy'],
  experience: ['Beginner', 'Intermediate'],
  split: ['Full body', 'Upper / lower', 'Push / pull / legs', 'Body part','Custom'],
  priority: ['Arms', 'Shoulders', 'Chest', 'Back', 'Legs'],
  equipment: ['Bodyweight', 'Band', 'Dumbbells', 'Machine', 'Barbell', 'Kettlebell', 'All'],
  duration: ['21', '28', '35', '42']
}

export function selectedDays(profile) {
  return profile.split ? days.filter(day => profile[day] === 'on') : ['Mon', 'Wed', 'Fri']
}

// Partial edits leave the other sections intact. A schedule replaces all
// seven checkbox values because unchecked days are omitted from FormData.
export function updateProfile(user, input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null
  const current = JSON.parse(user.profile)
  const schedule = Object.hasOwn(input, 'split')
  const allowed = ['name', 'preferences', 'updates', 'allergies','layout',...trainingOptions.priority.map(g=>'avatar'+g)]
  if (schedule) {
    allowed.push(...Object.keys(trainingOptions), 'avoid','prefer','place',...days.map(day=>'focus'+day), ...days)
    for (const [key, choices] of Object.entries(trainingOptions)) {
      if (!choices.includes(input[key])) return null
    }
    if (!selectedDays(input).length) return null
    for (const day of days) {
      if (day in input && input[day] !== 'on') return null
      if(input.split==='Custom'&&!['All',...trainingOptions.priority].includes(input['focus'+day]||'All'))return null
      delete current[day]
    }
  }
  for (const [key, value] of Object.entries(input)) {
    if (!allowed.includes(key) || typeof value !== 'string' || value.length > 500) return null
  }
  if ('updates' in input && !['Yes', 'No'].includes(input.updates)) return null
  const name = (input.name ?? user.name).trim()
  if (!name || name.length > 60) return null
  return { ...current, ...input, name }
}
