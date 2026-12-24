import { COMPOSER_AREAS, useComposerSession } from '@hermes/plugin-sdk'
import { useLayoutEffect, useState, useRef } from 'react'
import { jsx } from 'react/jsx-runtime'
function Caption(){
 const scope=useComposerSession(),ref=useRef(null),[title,set]=useState('')
 useLayoutEffect(()=>{
  let frame=0
  function read(){
   frame=0
   const group=ref.current?.closest('[data-tree-group]')
   const tab=group?.querySelector('[data-tree-tab][aria-selected="true"]') || document.querySelector('[data-tree-tab^="workspace"][aria-selected="true"]')
   const side=Array.from(document.querySelectorAll('[data-session-key]')).find(el=>{try{return JSON.parse(el.dataset.sessionKey)[2]===scope?.storedSessionId}catch{return false}})
   const name=side?.querySelector('[data-slot="session-title"]')?.textContent || document.querySelector('.portal-session-tab-title')?.textContent || tab?.getAttribute('aria-label') || tab?.querySelector('[data-slot="pane-tab-label"]')?.textContent || ''
   set(name.trim())
  }
  read()
  const watch=new MutationObserver(records=>{if(!frame && records.some(r=>r.type==='childList' || r.target.parentElement?.closest('[data-tree-tab],.portal-session-tab,[data-session-key]')))frame=requestAnimationFrame(read)})
  watch.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-selected','aria-label','data-active']})
  return ()=>{watch.disconnect();cancelAnimationFrame(frame)}
 },[scope?.sessionId,scope?.storedSessionId])
 return jsx('div',{ref,title,'data-wc-caption':'',children:title,style:{display:title?'block':'none',width:'100%',minWidth:0,boxSizing:'border-box',textAlign:'right',padding:'2px 12px 5px',fontSize:13,lineHeight:'18px',fontWeight:550,color:'var(--wc-caption,var(--ui-text-secondary))',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}})
}
export default {id:'composer-caption',name:'Session title above composer',register(ctx){ctx.register({id:'caption',area:COMPOSER_AREAS.top,order:999,render:()=>jsx(Caption,{})})}}
