import {CONFIG,MAX_LOVE_TOTAL,DAY_NAMES} from './config.js';
import {levelFor} from './state.js';
const $=s=>document.querySelector(s);
export const scene=()=>$('#scene');
export function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
export function showHUD(s){$('#hud').classList.remove('hidden');const dayIdx=DAY_NAMES.findIndex(d=>d.toLowerCase()===s.day);$('#calendar').textContent=`BULAN ${s.month} · MINGGU ${s.week}\n${DAY_NAMES[Math.max(0,dayIdx)]}`;$('#money').textContent=`Rp ${Number(s.money).toLocaleString('id-ID')}`;$('#love-count').textContent=`❤ ${s.love} / ${MAX_LOVE_TOTAL}`;const l=levelFor(s);$('#level-name').textContent=['','Kenalan','Teman','Gebetan','Pasangan'][l];$('#level-number').textContent=`LEVEL ${l}`;const thresholds=CONFIG.LEVEL_THRESHOLDS, ratio=s.love/MAX_LOVE_TOTAL, start=thresholds[l-1]??0,end=thresholds[l]??1,within=l===4?1:Math.max(0,Math.min(1,(ratio-start)/(end-start)));$('#ring-progress').style.strokeDashoffset=String(169.65*(1-within));const target=s.character==='phi'?'female':'male';$('#target-portrait').src=`character_sprites/${target}/portrait.png`}
export function hideHUD(){$('#hud').classList.add('hidden')}
export function toast(text){const t=document.createElement('div');t.className='toast';t.textContent=text;scene().append(t);setTimeout(()=>t.remove(),1300)}
export function setBackground(kind){return `<div class="backdrop" data-bg="${esc(kind||'skyline')}"></div>`}
export function renderDialog(line,vars){let speaker=line.speaker;const names={narrator:'NARATOR',player:vars.PLAYER,target:vars.TARGET,sfx:'♪'};const face=speaker==='player'?vars.PLAYER_ID:speaker==='target'?vars.TARGET_ID:null;const portrait=face?`<img src="character_sprites/${face}/portrait.png" alt="">`:'';return `<div class="dialog-head">${portrait}<span class="speaker">${esc(names[speaker]||speaker)}</span></div><p class="dialog-text">${esc(line.text.replaceAll('{PLAYER}',vars.PLAYER).replaceAll('{TARGET}',vars.TARGET))}</p><span class="dialog-next">▼</span>`}
export function today(){return new Date().toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'})}
