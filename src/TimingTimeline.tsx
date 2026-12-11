import {timingDetails,timingChoices} from './timingContrasts'
export function TimingChoices({scenarioId,onChange}:{scenarioId:string;onChange:(id:string)=>void}){
 if(!timingDetails(scenarioId))return null
 return <div className="sentences-options" role="group" aria-label="Compare timing">{timingChoices().map(choice=><button type="button" key={choice.value} aria-pressed={scenarioId===choice.value} onClick={()=>onChange(choice.value)}><strong lang="de">{choice.label}</strong><span>{choice.detail}</span></button>)}</div>
}
export function TimingTimeline({scenarioId}:{scenarioId:string}){
 const example=timingDetails(scenarioId)
 if(!example)return null
 return <section className="expression-timeline" aria-label="Example timeline"><p>Example times</p><ol>{example.events.map((event,index)=><li key={index} data-kind={event.kind}><time dateTime={event.time}>{event.time}</time><span>{event.label}</span></li>)}</ol></section>
}
