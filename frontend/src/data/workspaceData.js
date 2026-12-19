export const initialProjects = [
  { id:'PRJ-01', name:'Website Redesign', description:'Refresh the marketing site and improve conversion.', status:'In progress', color:'violet', progress:72, due:'Dec 24, 2026', tasks:18, done:13, owner:'You' },
  { id:'PRJ-02', name:'Mobile App Launch', description:'Prepare the first public release for mobile.', status:'In progress', color:'blue', progress:48, due:'Jan 08, 2027', tasks:24, done:11, owner:'You' },
  { id:'PRJ-03', name:'Brand Guidelines', description:'Create a consistent visual language for the product.', status:'Completed', color:'orange', progress:100, due:'Dec 15, 2026', tasks:12, done:12, owner:'You' },
  { id:'PRJ-04', name:'Customer Research', description:'Collect feedback and identify product opportunities.', status:'Planning', color:'green', progress:20, due:'Jan 16, 2027', tasks:10, done:2, owner:'You' },
]

export const initialTasks = [
  { id:'TSK-101', title:'Finalize homepage wireframes', project:'Website Redesign', status:'Done', priority:'High', due:'Dec 18, 2026', tag:'Design' },
  { id:'TSK-102', title:'Build responsive navigation', project:'Website Redesign', status:'In progress', priority:'High', due:'Dec 21, 2026', tag:'Development' },
  { id:'TSK-103', title:'Review landing page copy', project:'Website Redesign', status:'To do', priority:'Medium', due:'Dec 22, 2026', tag:'Content' },
  { id:'TSK-104', title:'Set up app authentication', project:'Mobile App Launch', status:'In progress', priority:'High', due:'Dec 23, 2026', tag:'Development' },
  { id:'TSK-105', title:'Prepare app store assets', project:'Mobile App Launch', status:'To do', priority:'Low', due:'Dec 28, 2026', tag:'Design' },
  { id:'TSK-106', title:'Conduct five user interviews', project:'Customer Research', status:'To do', priority:'Medium', due:'Jan 04, 2027', tag:'Research' },
  { id:'TSK-107', title:'Document brand color tokens', project:'Brand Guidelines', status:'Done', priority:'Low', due:'Dec 15, 2026', tag:'Design' },
]

export const navGroups = [
  { label:'WORKSPACE', items:[['My dashboard','⌂'],['My tasks','▤'],['Projects','▦'],['Calendar','▦']] },
  { label:'PERSONAL', items:[['Inbox','⌑'],['Settings','⚙']] },
]