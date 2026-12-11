import {CONFIG,MAX_LOVE_TOTAL} from './config.js';
export function freshState(){return{version:CONFIG.VERSION,character:null,month:1,week:1,day:'senin',phase:'title',money:0,love:0,lifetimeMoney:0,seen:{},history:[],endingsUnlocked:[],workDay:0,weekDone:false,paused:false};}
export function loadState(){try{const raw=localStorage.getItem(CONFIG.SAVE_KEY);if(!raw)return null;const s=JSON.parse(raw);if(s.version!==CONFIG.VERSION||!Number.isFinite(s.love)||!Array.isArray(s.history))return{invalid:true};return{...freshState(),...s};}catch{return{invalid:true};}}
export function saveState(s){try{localStorage.setItem(CONFIG.SAVE_KEY,JSON.stringify(s));return true}catch{return false}}
export function resetSave(){try{localStorage.removeItem(CONFIG.SAVE_KEY)}catch{}}
export function addLove(s,n){s.love=Math.min(MAX_LOVE_TOTAL,Math.max(0,s.love+n));}
export function levelFor(s){let i=0;CONFIG.LEVEL_THRESHOLDS.forEach((t,n)=>{if(s.love/MAX_LOVE_TOTAL>=t)i=n});return i+1;}
export function endingFor(s){const r=s.love/MAX_LOVE_TOTAL;return r>=CONFIG.ENDING_THRESHOLDS.happy?'happy':r>=CONFIG.ENDING_THRESHOLDS.gebetan?'gebetan':r>=CONFIG.ENDING_THRESHOLDS.teman?'teman':'kenalan';}
export function gradeFor(n){const r=n/CONFIG.SATURDAY_MAX_LOVE;return r>=CONFIG.GRADE_THRESHOLDS.S?'S':r>=CONFIG.GRADE_THRESHOLDS.B?'B':'C'}
