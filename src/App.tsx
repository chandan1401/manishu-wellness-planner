import { useEffect, useMemo, useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Activity, Apple, Bell, CalendarDays, Check, ChevronRight, CircleHelp, ClipboardList,
  Droplets, Dumbbell, Heart, Home, Leaf, Menu, Moon, NotebookPen, Plus, Settings,
  ShieldCheck, Sparkles, Sprout, Sun, Target, Trash2, X, Smile, Clock3, Download,
  LogOut, Search, Flower2, Coffee, Pill, CalendarHeart, ChartNoAxesCombined, CheckCircle2
} from 'lucide-react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, BarChart, Bar } from 'recharts'
import { downloadFile, exportJSON, readStore, supabase, today, uid, writeStore } from './lib'

type Item = { id: string; date: string; createdAt: string; [key: string]: any }
type Section = { key: string; title: string; icon: any; description: string; fields: {name:string;label:string;type?:string;options?:string[]}[] }

const sections: Section[] = [
  {key:'tasks',title:'My Routine',icon:ClipboardList,description:'Build a routine that feels good, one small step at a time.',fields:[{name:'title',label:'Activity name'},{name:'time',label:'Time',type:'time'},{name:'category',label:'Category',options:['Morning','Health','Study / Work','Nutrition','Exercise','Evening','Night']},{name:'notes',label:'Notes',type:'textarea'}]},
  {key:'water',title:'Hydration',icon:Droplets,description:'Keep a gentle note of the water you drink.',fields:[{name:'amount',label:'Amount (ml)',type:'number'},{name:'time',label:'Time',type:'time'},{name:'notes',label:'Notes'}]},
  {key:'meals',title:'Nutrition',icon:Apple,description:'Plan meals and keep a personal food diary.',fields:[{name:'name',label:'Food / meal'},{name:'mealType',label:'Meal',options:['Breakfast','Morning snack','Lunch','Evening snack','Dinner']},{name:'portion',label:'Portion'},{name:'calories',label:'Calories (optional)',type:'number'},{name:'notes',label:'Notes',type:'textarea'}]},
  {key:'workouts',title:'Fitness',icon:Dumbbell,description:'Celebrate movement that works for your body.',fields:[{name:'name',label:'Activity',options:['Walking','Running','Yoga','Stretching','Dance','Cycling','Strength training','Meditation','Other']},{name:'duration',label:'Duration (minutes)',type:'number'},{name:'intensity',label:'Intensity',options:['Gentle','Moderate','Vigorous']},{name:'notes',label:'Notes',type:'textarea'}]},
  {key:'sleep',title:'Sleep',icon:Moon,description:'Notice your rest patterns without pressure.',fields:[{name:'bedtime',label:'Bedtime',type:'time'},{name:'wakeTime',label:'Wake-up time',type:'time'},{name:'quality',label:'How did you sleep?',options:['Refreshing','Okay','Restless']},{name:'notes',label:'Notes',type:'textarea'}]},
  {key:'cycles',title:'Period Tracker',icon:CalendarHeart,description:'Private cycle notes. Future dates are estimates only.',fields:[{name:'startDate',label:'Period start date',type:'date'},{name:'endDate',label:'Period end date',type:'date'},{name:'symptoms',label:'Symptoms',options:['Cramps','Headache','Bloating','Fatigue','Acne','Back pain','None']},{name:'notes',label:'Notes',type:'textarea'}]},
  {key:'moods',title:'Mood Journal',icon:Smile,description:'Check in with yourself, without judgement.',fields:[{name:'mood',label:'How are you feeling?',options:['Happy','Relaxed','Excited','Energetic','Neutral','Sad','Anxious','Stressed','Tired']},{name:'intensity',label:'Intensity (1–5)',type:'number'},{name:'notes',label:'A little about today',type:'textarea'}]},
  {key:'journal',title:'Personal Journal',icon:NotebookPen,description:'A private space for thoughts, gratitude and memories.',fields:[{name:'title',label:'Title'},{name:'content',label:'Your thoughts',type:'textarea'},{name:'mood',label:'Mood',options:['Happy','Calm','Reflective','Tired','Other']}]},
  {key:'skincare',title:'Skincare & Self-care',icon:Flower2,description:'Make space for the routines that help you feel cared for.',fields:[{name:'title',label:'Routine / activity'},{name:'timeOfDay',label:'When?',options:['Morning','Evening','Anytime']},{name:'notes',label:'Product or notes',type:'textarea'}]},
  {key:'medicines',title:'Medicine Reminders',icon:Pill,description:'Record reminders based on your existing clinician instructions.',fields:[{name:'name',label:'Medicine name'},{name:'dosage',label:'Dosage as prescribed'},{name:'time',label:'Reminder time',type:'time'},{name:'notes',label:'Instructions / notes',type:'textarea'}]},
  {key:'events',title:'Calendar',icon:CalendarDays,description:'Keep personal plans and appointments in one place.',fields:[{name:'title',label:'Event title'},{name:'date',label:'Date',type:'date'},{name:'time',label:'Time',type:'time'},{name:'notes',label:'Notes',type:'textarea'}]},
]

const defaultTasks = [
  {title:'Wake up & freshen up',time:'06:30',category:'Morning'},
  {title:'Drink a glass of water',time:'07:00',category:'Health'},
  {title:'Gentle stretch or walk',time:'07:15',category:'Exercise'},
  {title:'Breakfast',time:'08:00',category:'Nutrition'},
  {title:'Take a mindful break',time:'11:00',category:'Health'},
  {title:'Lunch',time:'13:00',category:'Nutrition'},
  {title:'Evening walk',time:'17:30',category:'Exercise'},
  {title:'Night skincare',time:'21:00',category:'Night'},
]

function useEntries(key:string) {
  const [items,setItems] = useState<Item[]>(() => readStore(key, key==='tasks' ? defaultTasks.map((x:any)=>({...x,id:uid(),date:today(),createdAt:new Date().toISOString(),done:false})) : []))
  useEffect(()=>writeStore(key,items),[key,items])
  const add=(data:any)=>setItems(prev=>[{...data,id:uid(),date:data.date||today(),createdAt:new Date().toISOString()},...prev])
  const update=(id:string,data:any)=>setItems(prev=>prev.map(x=>x.id===id?{...x,...data}:x))
  const remove=(id:string)=>setItems(prev=>prev.filter(x=>x.id!==id))
  return {items,add,update,remove,setItems}
}

function App() {
  const [mobileOpen,setMobileOpen]=useState(false)
  const [profile,setProfile]=useState(()=>readStore('profile',{name:'Beautiful',waterGoal:2000}))
  const [dark,setDark]=useState(()=>readStore('dark',false))
  const [notice,setNotice]=useState('')
  const location=useLocation()
  useEffect(()=>{writeStore('profile',profile)},[profile])
  useEffect(()=>{writeStore('dark',dark);document.documentElement.classList.toggle('dark',dark)},[dark])
  useEffect(()=>setMobileOpen(false),[location.pathname])
  const nav=[
    {to:'/',label:'Overview',icon:Home},
    ...sections.map(s=>({to:`/${s.key}`,label:s.title,icon:s.icon})),
    {to:'/analytics',label:'Progress',icon:ChartNoAxesCombined},
    {to:'/settings',label:'Settings',icon:Settings},
  ]
  const displayName=profile.name?.trim()||'Beautiful'
  return <div className="app-shell">
    <aside className={`sidebar ${mobileOpen?'open':''}`}>
      <div className="brand"><div className="brand-mark"><Heart size={22} fill="currentColor"/></div><div><b>manishu</b><small>your wellness space</small></div><button className="icon-btn mobile-close" onClick={()=>setMobileOpen(false)}><X/></button></div>
      <div className="nav-label">YOUR SPACE</div>
      <nav>{nav.map(n=><NavLink key={n.to} to={n.to} end={n.to==='/'} className={({isActive})=>`nav-link ${isActive?'active':''}`}><n.icon size={18}/><span>{n.label}</span></NavLink>)}</nav>
      <div className="sidebar-bottom"><div className="support-card"><Sparkles size={18}/><b>A gentle reminder</b><p>You don't have to do it all. Just take one small step.</p></div><div className="privacy-note"><ShieldCheck size={15}/> Your entries stay on this device in demo mode.</div></div>
    </aside>
    {mobileOpen&&<div className="scrim" onClick={()=>setMobileOpen(false)}/>}
    <main className="main-area">
      <header className="topbar"><button className="icon-btn menu-btn" onClick={()=>setMobileOpen(true)}><Menu/></button><div className="crumb">Your personal wellness companion</div><div className="top-actions"><span className="today-label">{new Date().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}</span><button className="icon-btn" title="Notifications" onClick={()=>setNotice('You are all caught up. Take a mindful breath.')}><Bell size={18}/></button><div className="avatar">{displayName.charAt(0).toUpperCase()}</div></div></header>
      {notice&&<div className="toast" role="status">{notice}<button onClick={()=>setNotice('')}><X size={14}/></button></div>}
      <div className="page-wrap"><Routes>
        <Route path="/" element={<Dashboard profile={profile} setProfile={setProfile}/>}/>
        {sections.map(s=><Route key={s.key} path={`/${s.key}`} element={<Tracker section={s}/>}/>)}
        <Route path="/analytics" element={<Analytics/>}/>
        <Route path="/settings" element={<SettingsPage profile={profile} setProfile={setProfile} dark={dark} setDark={setDark}/>}/>
        <Route path="*" element={<Dashboard profile={profile} setProfile={setProfile}/>}/>
      </Routes></div>
      <footer>Made with care <Heart size={12} fill="currentColor"/> Manishu · Your health, your happiness, your everyday.</footer>
    </main>
  </div>
}

function PageHeading({eyebrow,title,desc,action}:{eyebrow?:string,title:string,desc?:string,action?:any}) {
  return <div className="page-heading"><div>{eyebrow&&<div className="eyebrow">{eyebrow}</div>}<h1>{title}</h1>{desc&&<p>{desc}</p>}</div>{action}</div>
}

function Dashboard({profile,setProfile}:{profile:any,setProfile:any}) {
  const tasks=useEntries('tasks'), water=useEntries('water'), meals=useEntries('meals'), workouts=useEntries('workouts'), moods=useEntries('moods')
  const day=today()
  const todaysTasks=tasks.items.filter(x=>x.date===day)
  const done=todaysTasks.filter(x=>x.done).length
  const waterTotal=water.items.filter(x=>x.date===day).reduce((n,x)=>n+Number(x.amount||0),0)
  const goal=Number(profile.waterGoal)||2000
  const pct=Math.min(100,Math.round(waterTotal/goal*100))
  const todayMood=moods.items.find(x=>x.date===day)
  const hour=new Date().getHours()
  const greeting=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening'
  const [quick,setQuick]=useState(false)
  const [waterAmt,setWaterAmt]=useState('250')
  const [taskText,setTaskText]=useState('')
  const addWater=()=>{water.add({amount:Number(waterAmt),time:new Date().toTimeString().slice(0,5)});setQuick(false)}
  const quotes=['Small steps create beautiful changes.','You deserve the same care you give to others.','Progress can be gentle. Keep showing up for yourself.','Today is another chance to care for you.']
  const quote=quotes[new Date().getDate()%quotes.length]
  return <div className="page-content">
    <div className="welcome-banner"><div><div className="eyebrow light">A LITTLE SPACE JUST FOR YOU</div><h1>{greeting}, {profile.name||'Beautiful'} <span>♡</span></h1><p>Take a breath. This is your time to feel good, one day at a time.</p><div className="banner-date"><Sun size={15}/> {new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'})}</div></div><div className="banner-art"><div className="sun-disc"><Flower2 size={72}/></div><span className="spark s1">✦</span><span className="spark s2">✧</span><span className="spark s3">♡</span></div></div>
    <div className="section-title-row"><div><div className="eyebrow">YOUR DAY AT A GLANCE</div><h2>A little progress goes a long way</h2></div><span className="soft-chip"><Sparkles size={14}/> Today</span></div>
    <div className="stats-grid">
      <div className="stat-card pink"><div className="stat-top"><span>Routine</span><ClipboardList size={18}/></div><div className="stat-value">{done}<small> / {todaysTasks.length}</small></div><div className="mini-progress"><i style={{width:`${todaysTasks.length?done/todaysTasks.length*100:0}%`}}/></div><small className="stat-foot">activities completed</small></div>
      <div className="stat-card lilac"><div className="stat-top"><span>Hydration</span><Droplets size={18}/></div><div className="stat-value">{waterTotal}<small> ml</small></div><div className="mini-progress"><i style={{width:`${pct}%`}}/></div><small className="stat-foot">{pct}% of your {goal} ml goal</small></div>
      <div className="stat-card peach"><div className="stat-top"><span>Meals logged</span><Apple size={18}/></div><div className="stat-value">{meals.items.filter(x=>x.date===day).length}<small> meals</small></div><div className="stat-note">Nourish yourself gently</div></div>
      <div className="stat-card mint"><div className="stat-top"><span>Movement</span><Activity size={18}/></div><div className="stat-value">{workouts.items.filter(x=>x.date===day).reduce((n,x)=>n+Number(x.duration||0),0)}<small> min</small></div><div className="stat-note">Every movement counts</div></div>
    </div>
    <div className="dashboard-grid">
      <section className="panel routine-panel"><div className="panel-head"><div><div className="eyebrow">YOUR PLAN</div><h3>Today's routine</h3></div><a href="/tasks" className="text-link">See all <ChevronRight size={15}/></a></div>
        {todaysTasks.length===0?<Empty text="No activities yet. Add a little plan for today."/>:<div className="task-list">{[...todaysTasks].sort((a,b)=>(a.time||'').localeCompare(b.time||'')).slice(0,6).map(t=><div className={`task-row ${t.done?'completed':''}`} key={t.id}><button className="check-circle" onClick={()=>tasks.update(t.id,{done:!t.done})}>{t.done&&<Check size={14}/>}</button><div className="task-info"><b>{t.title}</b><small>{t.category||'Personal'} · {t.time||'Anytime'}</small></div><span className="task-status">{t.done?'Done':'Planned'}</span></div>)}</div>}
        <div className="inline-add"><input value={taskText} onChange={e=>setTaskText(e.target.value)} placeholder="Add a small task for today…"/><button className="round-add" onClick={()=>{if(taskText.trim()){tasks.add({title:taskText,time:'',category:'Personal'});setTaskText('')}}}><Plus size={18}/></button></div>
      </section>
      <section className="panel hydration-panel"><div className="panel-head"><div><div className="eyebrow">A MOMENT TO HYDRATE</div><h3>Water tracker</h3></div><Droplets className="panel-icon blue"/></div><div className="water-display"><div className="water-ring" style={{'--progress':`${pct}%`} as any}><div><Droplets size={24}/><b>{pct}%</b><small>of daily goal</small></div></div><div><div className="water-big">{waterTotal}<small> ml</small></div><p>of {goal.toLocaleString()} ml goal</p><span className="muted">{Math.max(goal-waterTotal,0).toLocaleString()} ml to go</span></div></div><div className="water-buttons">{[150,250,500].map(n=><button key={n} onClick={()=>water.add({amount:n,time:new Date().toTimeString().slice(0,5)})}>+{n} ml</button>)}</div><button className="subtle-button full" onClick={()=>setQuick(true)}>Custom amount <Plus size={15}/></button></section>
      <section className="panel mood-panel"><div className="panel-head"><div><div className="eyebrow">CHECK IN WITH YOURSELF</div><h3>How are you feeling?</h3></div><Smile className="panel-icon"/></div><div className="mood-options">{[{m:'Happy',e:'😊'},{m:'Calm',e:'😌'},{m:'Okay',e:'🙂'},{m:'Tired',e:'😴'},{m:'Stressed',e:'😟'}].map(x=><button className={todayMood?.mood===x.m?'selected':''} key={x.m} onClick={()=>moods.add({mood:x.m,intensity:3,notes:''})}><span>{x.e}</span><small>{x.m}</small></button>)}</div>{todayMood&&<div className="success-line"><CheckCircle2 size={15}/> Today's mood: {todayMood.mood}</div>}</section>
      <section className="quote-card"><div className="quote-mark">“</div><p>{quote}</p><span>A LITTLE LOVE NOTE FOR YOU</span><Heart size={19} className="quote-heart"/></section>
    </div>
    {quick&&<Modal title="Add water" onClose={()=>setQuick(false)}><label>Amount in ml<input type="number" min="1" value={waterAmt} onChange={e=>setWaterAmt(e.target.value)}/></label><button className="primary-btn full" onClick={addWater}>Save water entry</button></Modal>}
  </div>
}

function Empty({text}:{text:string}) { return <div className="empty"><Sprout size={24}/><p>{text}</p></div> }

function Modal({title,onClose,children}:{title:string,onClose:()=>void,children:any}) {
  return <div className="modal-backdrop" onMouseDown={onClose}><motion.div initial={{opacity:0,y:12,scale:.98}} animate={{opacity:1,y:0,scale:1}} className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-head"><h3>{title}</h3><button className="icon-btn" onClick={onClose}><X size={18}/></button></div>{children}</motion.div></div>
}

function Tracker({section}:{section:Section}) {
  const store=useEntries(section.key)
  const [modal,setModal]=useState(false),[editing,setEditing]=useState<Item|null>(null),[search,setSearch]=useState('')
  const [form,setForm]=useState<Record<string,string>>({})
  const open=(item?:Item)=>{setEditing(item||null);setForm(item?Object.fromEntries(section.fields.map(f=>[f.name,String(item[f.name]??'')])):{date:today()});setModal(true)}
  const save=()=>{const payload={...form};if(section.key==='water'&&(!payload.amount||Number(payload.amount)<=0))return alert('Enter a valid amount.');if(editing)store.update(editing.id,payload);else store.add(payload);setModal(false)}
  const filtered=store.items.filter(x=>JSON.stringify(x).toLowerCase().includes(search.toLowerCase())).sort((a,b)=>(b.date||'').localeCompare(a.date||''))
  const Icon=section.icon
  return <div className="page-content"><PageHeading eyebrow="YOUR WELLNESS SPACE" title={section.title} desc={section.description} action={<button className="primary-btn" onClick={()=>open()}><Plus size={17}/> Add new</button>}/>
    {section.key==='water'&&<WaterSummary items={store.items}/>}
    {section.key==='cycles'&&<><div className="info-banner"><ShieldCheck size={18}/><span>Only you should access these personal records. Dates you mark are recorded period days; any future estimates are not medical predictions.</span></div><PeriodCalendar store={store}/></>}
    {section.key==='medicines'&&<div className="info-banner"><CircleHelp size={18}/><span>Enter only medicines and instructions already provided by your healthcare professional. Manishu does not recommend treatment or doses.</span></div>}
    <div className="panel list-panel"><div className="panel-head"><div><h3>Your entries</h3><small>{filtered.length} saved record{filtered.length===1?'':'s'}</small></div><div className="searchbox"><Search size={16}/><input placeholder="Search entries…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      {filtered.length===0?<Empty text="Nothing here yet. Add your first entry to get started."/>:<div className="entry-list">{filtered.map(item=><div className="entry-card" key={item.id}><div className="entry-icon"><Icon size={19}/></div><div className="entry-main"><b>{item.title||item.name||item.mood||item.mealType||item.amount+' ml'||section.title}</b><p>{item.date||today()} {item.time?`· ${item.time}`:''} {item.duration?`· ${item.duration} min`:''} {item.amount?`· ${item.amount} ml`:''}</p>{item.notes&&<small>{item.notes}</small>}{item.content&&<small>{item.content}</small>}</div><div className="entry-actions">{section.key==='tasks'&&<button className={`tiny-check ${item.done?'is-done':''}`} onClick={()=>store.update(item.id,{done:!item.done})}>{item.done?<Check size={15}/>:<CheckCircle2 size={15}/>}</button>}<button className="icon-btn" title="Edit" onClick={()=>open(item)}><Settings size={16}/></button><button className="icon-btn danger" title="Delete" onClick={()=>{if(confirm('Delete this entry?'))store.remove(item.id)}}><Trash2 size={16}/></button></div></div>)}</div>}
    </div>
    {modal&&<Modal title={editing?'Edit entry':`Add ${section.title.toLowerCase()} entry`} onClose={()=>setModal(false)}><div className="form-grid">{section.fields.map(f=><label className={f.type==='textarea'?'span-2':''} key={f.name}>{f.label}{f.options?<select value={form[f.name]||''} onChange={e=>setForm({...form,[f.name]:e.target.value})}><option value="">Choose…</option>{f.options.map(o=><option key={o}>{o}</option>)}</select>:f.type==='textarea'?<textarea rows={3} value={form[f.name]||''} onChange={e=>setForm({...form,[f.name]:e.target.value})}/>:<input type={f.type||'text'} value={form[f.name]||''} onChange={e=>setForm({...form,[f.name]:e.target.value})}/>}</label>)}</div><div className="modal-actions"><button className="subtle-button" onClick={()=>setModal(false)}>Cancel</button><button className="primary-btn" onClick={save}>Save entry</button></div></Modal>}
  </div>
}


function PeriodCalendar({store}:{store:{items:Item[];add:(data:any)=>void;remove:(id:string)=>void}}) {
  const [month,setMonth]=useState(()=>new Date(new Date().getFullYear(),new Date().getMonth(),1))
  const [selected,setSelected]=useState(today())
  const year=month.getFullYear(), monthIndex=month.getMonth()
  const firstDay=new Date(year,monthIndex,1).getDay()
  const daysInMonth=new Date(year,monthIndex+1,0).getDate()
  const marked=new Set(store.items.filter(x=>x.kind==='period-day').map(x=>x.date))
  const selectedMarked=marked.has(selected)
  const cells=[...Array(firstDay).fill(null),...Array.from({length:daysInMonth},(_,i)=>i+1)]
  while(cells.length%7) cells.push(null)
  const markedCount=[...marked].filter(d=>d.startsWith(`${year}-${String(monthIndex+1).padStart(2,'0')}-`)).length
  const changeMonth=(offset:number)=>setMonth(new Date(year,monthIndex+offset,1))
  const toggleSelected=()=>{
    const existing=store.items.find(x=>x.kind==='period-day'&&x.date===selected)
    if(existing) store.remove(existing.id)
    else store.add({kind:'period-day',date:selected,title:'Period day',recordedAt:new Date().toISOString()})
  }
  return <section className="panel period-calendar-panel">
    <div className="panel-head period-calendar-head">
      <div><div className="eyebrow">YOUR CYCLE CALENDAR</div><h3>Mark your period dates</h3><small>Tap a date, then mark or unmark it as a period day.</small></div>
      <CalendarHeart className="panel-icon"/>
    </div>
    <div className="calendar-toolbar">
      <button className="icon-btn" aria-label="Previous month" onClick={()=>changeMonth(-1)}>‹</button>
      <b>{month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b>
      <button className="icon-btn" aria-label="Next month" onClick={()=>changeMonth(1)}>›</button>
    </div>
    <div className="period-calendar-grid">
      {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d=><div className="calendar-weekday" key={d}>{d}</div>)}
      {cells.map((day,i)=>{
        if(day===null)return <div className="calendar-empty" key={`empty-${i}`}/>
        const dateKey=`${year}-${String(monthIndex+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`
        const isMarked=marked.has(dateKey), isSelected=selected===dateKey, isToday=dateKey===today()
        return <button key={dateKey} className={`calendar-day ${isMarked?'period-marked':''} ${isSelected?'day-selected':''} ${isToday?'day-today':''}`} onClick={()=>setSelected(dateKey)} aria-pressed={isSelected} title={isMarked?'Recorded period day':'Select date'}>
          <span>{day}</span>{isMarked&&<i/>}
        </button>
      })}
    </div>
    <div className="calendar-legend"><span><i className="legend-period"/> Recorded period day</span><span><i className="legend-today"/> Today</span></div>
    <div className="calendar-selection">
      <div><small>SELECTED DATE</small><b>{new Date(`${selected}T12:00:00`).toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'})}</b><span>{selectedMarked?'Marked as a period day':'Not marked'}</span></div>
      <button className={selectedMarked?'subtle-button':'primary-btn'} onClick={toggleSelected}>{selectedMarked?'Unmark date':'Mark as period day'}</button>
    </div>
    <div className="calendar-month-summary"><b>{markedCount}</b><span>period day{markedCount===1?'':'s'} recorded this month</span></div>
    <p className="calendar-note">Only dates you mark are recorded. Manishu does not diagnose conditions or guarantee cycle predictions.</p>
  </section>
}

function WaterSummary({items}:{items:Item[]}) {
  const total=items.filter(x=>x.date===today()).reduce((n,x)=>n+Number(x.amount||0),0)
  return <div className="water-summary"><div><Droplets size={21}/><span><b>{total.toLocaleString()} ml</b><small>logged today</small></span></div><span className="muted">Every sip counts. Your goal can be changed in Settings.</span></div>
}

function Analytics() {
  const tasks=useEntries('tasks').items, water=useEntries('water').items, workouts=useEntries('workouts').items, sleep=useEntries('sleep').items
  const last7=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const key=d.toISOString().slice(0,10);return {day:d.toLocaleDateString(undefined,{weekday:'short'}),water:water.filter(x=>x.date===key).reduce((n,x)=>n+Number(x.amount||0),0),minutes:workouts.filter(x=>x.date===key).reduce((n,x)=>n+Number(x.duration||0),0),tasks:tasks.filter(x=>x.date===key&&x.done).length}})
  const totalDone=tasks.filter(x=>x.done).length
  return <div className="page-content"><PageHeading eyebrow="YOUR LITTLE WINS" title="Progress & insights" desc="A gentle look at the habits and moments you've recorded."/>
    <div className="stats-grid analytics-stats"><div className="stat-card pink"><div className="stat-top">Tasks completed</div><div className="stat-value">{totalDone}</div><small className="stat-foot">All-time recorded tasks</small></div><div className="stat-card lilac"><div className="stat-top">Water logged</div><div className="stat-value">{water.reduce((n,x)=>n+Number(x.amount||0),0).toLocaleString()}<small> ml</small></div><small className="stat-foot">All-time recorded</small></div><div className="stat-card mint"><div className="stat-top">Movement</div><div className="stat-value">{workouts.reduce((n,x)=>n+Number(x.duration||0),0)}<small> min</small></div><small className="stat-foot">Workout time recorded</small></div><div className="stat-card peach"><div className="stat-top">Sleep entries</div><div className="stat-value">{sleep.length}</div><small className="stat-foot">Personal logs</small></div></div>
    <div className="charts-grid"><div className="panel chart-panel"><div className="panel-head"><div><h3>Hydration this week</h3><small>Recorded water in ml</small></div><Droplets className="panel-icon blue"/></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={last7}><defs><linearGradient id="waterFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#9bc7e9" stopOpacity={.55}/><stop offset="100%" stopColor="#9bc7e9" stopOpacity={.03}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee7ed"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false} width={42}/><Tooltip/><Area type="monotone" dataKey="water" stroke="#85b9df" fill="url(#waterFill)" strokeWidth={3}/></AreaChart></ResponsiveContainer></div></div>
    <div className="panel chart-panel"><div className="panel-head"><div><h3>Movement this week</h3><small>Workout minutes</small></div><Activity className="panel-icon"/></div><div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={last7}><CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee7ed"/><XAxis dataKey="day" axisLine={false} tickLine={false}/><YAxis axisLine={false} tickLine={false}/><Tooltip/><Bar dataKey="minutes" fill="#c5b1e5" radius={[7,7,0,0]}/></BarChart></ResponsiveContainer></div></div></div>
    <div className="info-banner"><ChartNoAxesCombined size={18}/><span>Charts are calculated from your saved entries. Empty days mean no data has been recorded, not zero activity.</span></div>
  </div>
}

function SettingsPage({profile,setProfile,dark,setDark}:{profile:any,setProfile:any,dark:boolean,setDark:any}) {
  const [name,setName]=useState(profile.name||''),[goal,setGoal]=useState(String(profile.waterGoal||2000))
  const save=()=>{setProfile({...profile,name:name.trim()||'Beautiful',waterGoal:Math.max(1,Number(goal)||2000)});alert('Your settings have been saved.')}
  const clear=()=>{if(confirm('This permanently clears all Manishu demo data stored in this browser. Continue?')){Object.keys(localStorage).filter(k=>k.startsWith('manishu:')).forEach(k=>localStorage.removeItem(k));location.reload()}}
  const exportCSV=()=>{const rows=['section,date,details'];Object.keys(localStorage).filter(k=>k.startsWith('manishu:')).forEach(k=>{const key=k.slice(8);try{const val=JSON.parse(localStorage.getItem(k)||'null');if(Array.isArray(val))val.forEach(x=>rows.push([key,x.date||'',JSON.stringify(x).replaceAll('"','""')].map(v=>`"${v}"`).join(',')))}catch{}});downloadFile('manishu-export.csv',rows.join('\n'),'text/csv')}
  return <div className="page-content"><PageHeading eyebrow="MAKE IT YOURS" title="Settings" desc="Your space, your preferences, your choices."/>
    <div className="settings-layout"><div className="panel settings-panel"><div className="settings-title"><div className="entry-icon"><Heart/></div><div><h3>Your profile</h3><p>Personalize your Manishu experience.</p></div></div><label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="What should we call you?"/></label><label>Daily water goal (ml)<input type="number" min="1" value={goal} onChange={e=>setGoal(e.target.value)}/></label><button className="primary-btn" onClick={save}>Save preferences</button></div>
    <div className="panel settings-panel"><div className="settings-title"><div className="entry-icon lilac-bg"><Moon/></div><div><h3>Appearance</h3><p>Choose a comfortable look.</p></div></div><div className="setting-row"><div><b>Dark mode</b><small>Switch to a softer dark theme.</small></div><button className={`toggle ${dark?'on':''}`} onClick={()=>setDark(!dark)}><i/></button></div></div>
    <div className="panel settings-panel"><div className="settings-title"><div className="entry-icon mint-bg"><ShieldCheck/></div><div><h3>Privacy & your data</h3><p>Export your records or clear local demo data.</p></div></div><div className="button-stack"><button className="subtle-button" onClick={exportJSON}><Download size={16}/> Export all data (JSON)</button><button className="subtle-button" onClick={exportCSV}><Download size={16}/> Export entries (CSV)</button><button className="danger-button" onClick={clear}><Trash2 size={16}/> Delete all demo data</button></div><div className="privacy-copy"><ShieldCheck size={16}/> Demo mode stores data in this browser's local storage. It is not synced or backed up to a server.</div></div></div>
    <div className="info-banner"><CircleHelp size={18}/><span>Supabase is optional in this starter build. Follow README.md and database/schema.sql to configure authenticated cloud storage before using real personal health data.</span></div>
  </div>
}

export default App
