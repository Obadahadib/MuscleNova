export const extras=[]
function article(pmid,doi,name,author,topics,detail,limitations,application,group='All',type='Systematic review and meta-analysis'){
  extras.push(['article',{name,doi,author,topics,type,detail,limitations,application,group,url:'https://pubmed.ncbi.nlm.nih.gov/'+pmid+'/'}])
}
article(27433992,'10.1080/02640414.2016.1210197','Weekly training volume and muscle growth',
  'Schoenfeld, Ogborn & Krieger · Journal of Sports Sciences · June 2017','Hypertrophy, Training volume, Exercise physiology',
  'Groups doing more weekly resistance training sets tended to show larger increases in muscle size.',
  'A trend across study groups cannot establish an ideal number of sets for a person.',
  'Count weekly sets when comparing two programs. More work is not automatically better.')
article(29470825,'10.1007/s40279-018-0872-x','Does training frequency affect strength?',
  'Grgic et al. · Sports Medicine · May 2018','Training frequency, Strength development, Training volume',
  'With similar total training volume, strength changes did not differ significantly by session frequency.',
  'The studies could not fully separate scheduling from the amount of work performed.',
  'Compare total work as well as days per week.')
article(37582807,'10.1186/s13102-023-00713-4','Machines and free weights in strength training',
  'Haugen et al. · BMC Sports Science, Medicine and Rehabilitation · August 2023','Strength development, Exercise technique, Resistance training',
  'Strength test results depended partly on whether participants practiced with the equipment used in the test.',
  'Results on one test may not transfer to another task.',
  'Compare progress on the same exercise with the same equipment.')
article(33144349,'10.1136/bjsports-2020-102025','Sleep and the athlete',
  'Walsh et al. · British Journal of Sports Medicine · November 2020 online','Recovery, Sports science',
  'The authors describe sleep challenges in sport and performance changes after sleep deprivation.',
  'The effects of a few nights of partial sleep loss were less clear. This review focuses on athletes.',
  'Consider sleep and schedule when reviewing recovery.','All','Narrative review and consensus')
article(28698222,'10.1136/bjsports-2017-097608','Protein supplementation during resistance training in adults',
  'Morton et al. · British Journal of Sports Medicine · March 2018','Nutrition, Protein, Supplements, Hypertrophy',
  'Supplementation produced modest additional average gains in some measures of strength and lean mass during training in healthy adults.',
  'Adult study results do not establish need or safety for minors. Responses varied with participant characteristics.',
  'Consider the whole diet when interpreting these results. The study does not show that supplements are necessary.')
article(34170576,'10.1111/sms.14006','Range of motion and resistance training adaptations',
  'Pallarés et al. · Scandinavian Journal of Medicine & Science in Sports · October 2021','Biomechanics, Exercise technique, Resistance training',
  'In the pooled studies, full range movements generally favored strength and lower limb muscle growth over partial movements.',
  'Results depend on the exercises and ranges compared. These findings do not establish a safe range for any particular joint.',
  'Record the range used when comparing a leg exercise over time. Do not force a painful movement.','Legs')

for(const [name,kcal,protein,carbs,fat,fiber,record] of [
  ['Lentils, boiled',116,9.02,20.13,0.38,7.9,'FDC 172421'],
  ['Carrot, raw',41,0.93,9.58,0.24,2.8,'NDB 11124'],
  ['Chickpeas, boiled',164,8.86,27.42,2.59,7.6,'NDB 16057'],
  ['Blueberries, raw',57,0.74,14.49,0.33,2.4,'NDB 09050'],
  ['Strawberries, raw',32,0.67,7.68,0.3,2,'NDB 09316'],
  ['Broccoli, raw',34,2.82,6.64,0.37,2.6,'NDB 11090'],
  ['Cucumber with peel, raw',15,0.65,3.63,0.11,0.5,'NDB 11205'],
  ['Tomato, raw',18,0.88,3.89,0.2,1.2,'NDB 11529']
])extras.push(['food',{name,kcal,protein,carbs,fat,fiber,source:'USDA Standard Reference · '+record+' · approximate per 100 g'}])
for(const [name,ingredients,detail] of [
  ['Berry porridge','40 g Oats, dry\n180 g Milk, whole\n60 g Blueberries, raw','Cook oats in milk following the packet directions. Rinse the berries and fold them into the warm porridge. Contains milk.'],
  ['Crunchy lentil salad','120 g Lentils, boiled\n60 g Carrot, raw\n80 g Cucumber with peel, raw','Rinse the vegetables. Grate the carrot, chop the cucumber and toss with cooled cooked lentils.'],
  ['Chickpea and tomato bowl','120 g Chickpeas, boiled\n100 g Tomato, raw\n70 g Cucumber with peel, raw','Rinse and dice the vegetables. Fold into drained, cooked chickpeas. Serve chilled.'],
  ['Three-fruit cup','80 g Banana, raw\n60 g Strawberries, raw\n40 g Blueberries, raw','Rinse the berries, hull the strawberries and peel the banana. Slice and combine just before serving.']
])extras.push(['recipe',{name,ingredients,detail}])
