import type {ReactNode} from 'react'
export type PeerFeedbackDraft={context:string;answer:string}
export type FeedbackRenderer=(draft:PeerFeedbackDraft)=>ReactNode
export function feedbackMessage(draft:PeerFeedbackDraft){
 if(!draft||typeof draft.context!=='string'||typeof draft.answer!=='string'||!draft.context.trim()||!draft.answer.trim()||draft.context.length>900||draft.answer.length>200)return null
 return `Could you give me feedback?\n\nContext: ${draft.context.trim()}\nMy sentence: ${draft.answer.trim()}`
}
export function feedbackRecipients(value:unknown,owner:string):{id:string;username:string}[]{
 if(!Array.isArray(value))return []
 return value.flatMap(item=>item&&typeof item==='object'&&typeof item.id==='string'&&/^[a-f\d]{24}$/.test(item.id)&&item.id!==owner&&item.status==='connected'&&typeof item.username==='string'&&item.username.trim()&&item.username.length<=80?[{id:item.id,username:item.username}]:[])
}
export function feedbackSendInput(owner:string,recipients:readonly {id:string}[],recipientId:string,text:string,isCurrent:()=>boolean){
 if(!isCurrent())throw Error('The account changed. Reopen sharing from your current account.')
 if(!/^[a-f\d]{24}$/.test(owner)||!recipients.some(item=>item.id===recipientId)||recipientId===owner)throw Error('Choose a connected companion.')
 if(!text.trim()||text.length>2000)throw Error('Enter a message, up to 2000 characters.')
 return {kind:'private' as const,chatId:'opening:'+recipientId,recipientId,text:text.trim()}
}
