import {answer} from './demo.js'
// The local runtime deliberately has no remote transport or key reader.
export function route(catalog, group, question, usage, config, provider) {
 const coach=catalog.find(c=>c.kind==='coach'&&c.published&&c.data.group===group)
 if(!coach) throw Error('Disabled coach')
 if(!config?.live || !config.enabledGroups?.includes(group))
  return {...answer(catalog,group,question,config?.profile),provider:'demo',costMicros:0,tokens:0}
 if(!provider || !Number.isSafeInteger(config.maxRequests) || config.maxRequests<=usage.calls ||
    !Number.isSafeInteger(config.maxMicros) || !Number.isSafeInteger(config.reserveMicros) ||
    config.reserveMicros<=0 || config.maxMicros<usage.spend+config.reserveMicros)
   throw Error('Live provider or budget unavailable')
 return provider.complete({
  instructions:coach.data.prompt, question,
  knowledge:catalog.filter(c=>c.published&&c.data.group===group&&['muscle','exercise'].includes(c.kind)).map(c=>c.data),
  maximumCostMicros:config.reserveMicros
 })
}
