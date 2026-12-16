import { days } from './planner.js'

export const trainingOptions = {
  goal: ['Consistency', 'General fitness', 'Strength', 'Muscle maintenance', 'Hypertrophy'],
  experience: ['Beginner', 'Intermediate'],
  split: ['Full body', 'Upper / lower', 'Push / pull / legs', 'Body part'],
  priority: ['Arms', 'Shoulders', 'Chest', 'Back', 'Legs'],
  equipment: ['Bodyweight', 'Band', 'Dumbbells', 'All'],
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
  const allowed = ['name', 'preferences', 'updates', 'allergies']
  if (schedule) {
    allowed.push(...Object.keys(trainingOptions), 'avoid', ...days)
    for (const [key, choices] of Object.entries(trainingOptions)) {
      if (!choices.includes(input[key])) return null
    }
    if (!selectedDays(input).length) return null
    for (const day of days) {
      if (day in input && input[day] !== 'on') return null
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
