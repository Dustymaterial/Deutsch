import {useState} from 'react'
import type {Card} from './deckImport'
import {articleMnemonicText} from './articleMnemonic.mjs'

export function ArticleMemoryNote({card,onSave,onBusyChange}:{card:Card;onSave:(card:Card,text:string)=>Promise<void>;onBusyChange:(busy:boolean)=>void}) {
  const [editing,setEditing]=useState(false)
  const [draft,setDraft]=useState('')
  const [base,setBase]=useState(card)
  const [busy,setBusy]=useState(false)
  const [error,setError]=useState<string|null>(null)
  const [saved,setSaved]=useState(false)
  const text=articleMnemonicText(card)
  return <section className="article-memory-note" aria-label="Personal memory note">
    {text && <><strong>Your memory note</strong><p>{text}</p></>}
    {editing ? <form onSubmit={async event=>{
      event.preventDefault();if(busy)return
      setBusy(true);onBusyChange(true);setError(null)
      try{await onSave(base,draft);setEditing(false);setSaved(true)}
      catch(reason){setError(reason instanceof Error?reason.message:'Your memory note could not be saved. Try again.')}
      finally{setBusy(false);onBusyChange(false)}
    }}>
      <label className="articles-input-label" htmlFor="article-memory-note">Your memory note</label>
      <textarea id="article-memory-note" value={draft} maxLength={240} rows={3} disabled={busy} onChange={event=>setDraft(event.target.value)}/>
      {error && <p role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="quiet-button" disabled={busy} onClick={()=>setEditing(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?'Saving…':'Save note'}</button></div>
    </form> : <button className="quiet-button" type="button" onClick={()=>{setBase(card);setDraft(text);setError(null);setSaved(false);setEditing(true)}}>{text?'Edit memory note':'Add memory note'}</button>}
    {saved && <p role="status">Memory note saved.</p>}
  </section>
}
