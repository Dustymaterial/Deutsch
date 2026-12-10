import {pluralPhraseTasks} from './articlePluralTasks.ts'
import {formTasks,type ArticleTask} from './articleCurriculum.ts'
import {articleScenario,type ExplorationNumber} from './articleExploration.ts'
export function explorationPractice(nounId:string,grammaticalCase:string,family:string,number:ExplorationNumber='singular'):{task:ArticleTask;help:['contrast']}|null{
 const shown=articleScenario(nounId,grammaticalCase,family,0,number)
 if(!shown)return null
 const key=number==='singular'?`form:v2:${nounId}:${grammaticalCase}:${family}:1`:`form:v4:plural-phrase:${nounId}:${grammaticalCase}:${family}:1`
 const task=(number==='plural'?pluralPhraseTasks:formTasks).find(candidate=>candidate.key===key)
 if(!task||!task.sentence||task.sentence===shown.de)return null
 return {task:structuredClone(task),help:['contrast']}
}
