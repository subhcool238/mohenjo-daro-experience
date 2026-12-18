import {cardContent, type CardId} from './history/cards'

const get=(id:string)=>document.getElementById(id)!

export function exhibit(id:CardId, index:number) {
  const card=cardContent(id)
  get('counter').textContent=card.type==='architecture'?'Architecture · Zone 03':
    'Object '+String(index+1).padStart(2,'0')+' / 10 · Zone 0'+card.zone
  get('subject').textContent=card.title
  get('known').textContent=card.known.join(' ')
  get('guess').textContent=[...card.interpretations,card.guess].join(' ')

  // One link per publication, retaining the locators for each reviewed claim.
  const sources=new Map<string,{title:string, locations:Set<string>}>()
  for(const {url,title,locator} of card.sources) {
    if(!sources.has(url)) sources.set(url,{title,locations:new Set()})
    sources.get(url)!.locations.add(locator)
  }
  const links=Array.from(sources,([url,{title,locations}])=>{
    const link=document.createElement('a')
    link.href=url
    link.textContent=title
    link.ariaLabel=title+' (opens in a new tab)'
    link.target='_blank'
    link.rel='noopener noreferrer'
    const item=document.createElement('li')
    const locator=document.createElement('small')
    locator.textContent=[...locations].join(' · ')
    item.append(link,locator)
    return item
  })
  get('primary').replaceChildren(...links.slice(0,1))
  get('additional').replaceChildren(...links.slice(1))
  const details=get('references') as HTMLDetailsElement
  details.open=false
  details.hidden=links.length<=1
  get('more').textContent='More sources ('+(links.length-1)+')'
  get('notes').scrollTop=0
}
