function $(id){return document.getElementById(id)}
function showHome(){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$('home').classList.add('active');window.scrollTo(0,0)}
function openPortal(name){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(name).classList.add('active');window.scrollTo(0,0)}
function calculateUsage(){const prev=Number($('previousKm').value),curr=Number($('currentKm').value),months=Number($('months').value);const box=$('usageResult');if(!Number.isFinite(prev)||!Number.isFinite(curr)||!Number.isFinite(months)||prev<0||curr<prev||months<=0||months>36){box.innerHTML='<div><b>Check your readings</b><p>Enter valid readings, with the current odometer equal to or higher than the previous reading and a period from 1–36 months.</p></div>';return}const diff=curr-prev,annual=Math.round(diff/months*12);const category=annual<6000?'Low':annual<=12000?'Moderate':'High';const suggested=annual<6000?'Servicing Lite':'Full Service';$('annualUsage').innerHTML=annual.toLocaleString('en-IN')+' <small>km/year</small>';$('vehicleOdo').textContent=curr.toLocaleString('en-IN')+' km';$('sinceService').innerHTML=Math.max(0,curr-36000).toLocaleString('en-IN')+' <small>km</small>';$('nextAction').textContent=suggested;box.innerHTML=`<div><span class="rec-icon">✦</span><div><b>${category} usage detected · ${annual.toLocaleString('en-IN')} km/year</b><p>${suggested} is the indicative pathway. Confirm eligibility against the manufacturer's maintenance schedule and vehicle condition.</p></div></div><span class="rec-label">${suggested.toUpperCase()}</span>`;$('bookingService').value=suggested}
function selectService(service){$('bookingService').value=service;$('bookingMessage').classList.add('hidden');document.querySelector('.booking').scrollIntoView({behavior:'smooth',block:'center'})}
function bookService(){const date=$('bookingDate').value;if(!date){showNotice('bookingMessage','Please select a preferred service date.');return}const d=new Date(date+'T00:00:00');if(d<new Date(new Date().toDateString())){showNotice('bookingMessage','Please choose today or a future date.');return}const id='RC360-'+Math.floor(1000+Math.random()*9000);showNotice('bookingMessage',`Demo booking confirmed: ${id} · ${$('bookingService').value} · ${$('location').value} · ${d.toLocaleDateString('en-IN')}. The partner portal is a simulated workflow; no real appointment has been created.`);$('bookingJourney').classList.remove('hidden');$('partnerBookings').textContent=String(Number($('partnerBookings').textContent)+1).padStart(2,'0')}

let loyaltyVisits=4;
function renderLoyalty(){const count=Math.min(loyaltyVisits,6),pct=Math.round(count/6*100);$('loyaltyCount').textContent=`${count} / 6`;$('loyaltyBar').style.width=pct+'%';$('loyaltyBigCount').textContent=count;$('loyaltyPercent').textContent=pct+'%';$('loyaltyBigBar').style.width=pct+'%';$('loyaltySidebarText').textContent=count===6?'Your 7th service reward is unlocked!':`${6-count} more eligible visit${6-count===1?'':'s'} to your reward.`;$('loyaltyLevel').textContent=count<3?'ROAD READY':count<5?'CARE CHAMPION':count<6?'LOYALTY STAR':'LOYALTY LEGEND';$('loyaltyMedal').classList.toggle('unlocked',count===6);const cards=document.querySelectorAll('.milestone');cards.forEach((card,i)=>{card.classList.toggle('done',i<count);card.classList.toggle('next',i===count&&count<6);card.querySelector('span').textContent=i<count?'✓':String(i+1)});const unlocked=count===6;$('rewardStrip').classList.toggle('unlocked',unlocked);$('rewardTitle').textContent=unlocked?'Your 7th service benefit is unlocked!':'Your 7th service reward is in sight';$('rewardCopy').textContent=unlocked?'You have completed 6 eligible visits. Book your 7th eligible service to redeem the programme benefit.':`Complete ${6-count} more eligible visit${6-count===1?'':'s'} to unlock your 7th service benefit.`;$('rewardLock').textContent=unlocked?'🔓':'🔒';$('simulateVisitBtn').disabled=unlocked;$('simulateVisitBtn').textContent=unlocked?'✓ Six visits completed':'＋ Simulate eligible visit';}
function simulateVisit(){if(loyaltyVisits<6){loyaltyVisits++;renderLoyalty();$('loyaltyJourney').classList.remove('celebrate');void $('loyaltyJourney').offsetWidth;$('loyaltyJourney').classList.add('celebrate');} }
function resetLoyalty(){loyaltyVisits=4;renderLoyalty();$('loyaltyJourney').classList.remove('celebrate')}

function showNotice(id,msg){$(id).textContent=msg;$(id).classList.remove('hidden')}
function checkIn(btn){const row=btn.closest('tr');row.querySelector('.table-status').textContent='Checked in';row.querySelector('.table-status').classList.add('pending');btn.textContent='Complete job';btn.onclick=function(){completeJob(this)};const n=$('partnerProgress');n.textContent=String(Number(n.textContent)+1).padStart(2,'0')}
function completeJob(btn){const row=btn.closest('tr');row.querySelector('.table-status').textContent='Completed';row.querySelector('.table-status').classList.remove('pending');row.querySelector('.table-status').style.background='#e7f6ef';row.querySelector('.table-status').style.color='#188568';btn.textContent='Completed ✓';btn.disabled=true;btn.style.opacity='.6';showNotice('jobMessage','Service marked complete in this demo. In a live system, this would update the customer service history, loyalty ledger and leadership reporting.')}
function saveJob(){const id=$('jobId').value.trim(),odo=Number($('jobOdo').value);if(!id||!Number.isFinite(odo)||odo<0){showNotice('jobMessage','Enter a valid job card ID and odometer reading.');return}showNotice('jobMessage',`Update saved for ${id}: ${odo.toLocaleString('en-IN')} km · ${$('workDone').value}. Simulated locally for demonstration.`)}
const today=new Date();$('bookingDate').min=today.toISOString().slice(0,10);$('bookingDate').value=today.toISOString().slice(0,10);renderLoyalty();

// Shared live booking layer (Supabase). When credentials are absent, the UI clearly stays in demo mode.
let rc360db = null;
let rc360Realtime = null;
let rc360LastBooking = null;
const rc360Configured = () => window.RAAM_SUPABASE_URL && window.RAAM_SUPABASE_ANON_KEY &&
  !window.RAAM_SUPABASE_URL.includes('PASTE_') && !window.RAAM_SUPABASE_ANON_KEY.includes('PASTE_');
function rc360Connect(){
  if(!rc360Configured() || !window.supabase?.createClient){
    const badge=$('partnerLiveStatus'); if(badge) badge.textContent='DEMO MODE';
    const status=$('slotStatus'); if(status) status.textContent='Demo preview: connect the Supabase project to show shared, live availability and bookings across devices.';
    return false;
  }
  rc360db=window.supabase.createClient(window.RAAM_SUPABASE_URL,window.RAAM_SUPABASE_ANON_KEY);
  const badge=$('partnerLiveStatus'); if(badge) badge.innerHTML='<span class="live-dot"></span>LIVE CONNECTION';
  rc360Subscribe(); rc360RefreshSlots(); rc360LoadBookings();
  return true;
}
async function rc360RefreshSlots(){
  if(!rc360db)return;
  const date=$('bookingDate')?.value, centre=$('location')?.value, select=$('bookingSlot'), status=$('slotStatus');
  if(!date||!centre||!select)return;
  status.textContent='Checking available appointments…';
  const {data,error}=await rc360db.rpc('rc360_get_slots',{p_booking_date:date,p_service_location:centre});
  if(error){status.textContent='Could not load live availability. Check the Supabase setup and try again.';return;}
  const previous=select.value; select.innerHTML=''; let total=0;
  (data||[]).forEach(slot=>{const opt=document.createElement('option');opt.value=slot.slot_time;opt.textContent=`${slot.slot_time} · ${slot.available} of ${slot.capacity} available`;opt.disabled=slot.available<=0;select.appendChild(opt);total+=slot.available;});
  if([...select.options].some(o=>o.value===previous&&!o.disabled))select.value=previous;
  status.innerHTML=total?`<span class="live-dot"></span><strong>Live availability:</strong> ${total} appointments remaining at ${centre} for ${new Date(date+'T00:00:00').toLocaleDateString('en-IN')}. Each slot has limited capacity.`:'<strong>All slots are currently full.</strong> Choose another date or service centre.';
}
async function bookService(){
  if(!rc360db){
    const date=$('bookingDate').value;
    if(!date){showNotice('bookingMessage','Please select a preferred service date.');return;}
    showNotice('bookingMessage','This is currently a local demo only. Add the Supabase project URL and anon key to enable shared live bookings.');
    return;
  }
  const payload={p_customer_name:$('bookingName').value.trim(),p_phone:$('bookingPhone').value.trim(),p_vehicle:$('bookingVehicle').value.trim(),p_registration:$('bookingRegistration').value.trim(),p_service_type:$('bookingService').value,p_service_location:$('location').value,p_booking_date:$('bookingDate').value,p_slot_time:$('bookingSlot').value};
  if(!payload.p_booking_date){showNotice('bookingMessage','Please select a service date.');return;}
  if(!payload.p_customer_name||payload.p_phone.replace(/\D/g,'').length!==10||!payload.p_vehicle||!payload.p_registration){showNotice('bookingMessage','Enter customer name, valid 10-digit mobile, vehicle and registration details.');return;}
  const btn=$('bookNowBtn');btn.disabled=true;btn.textContent='Confirming appointment…';
  const {data,error}=await rc360db.rpc('rc360_create_booking',payload);
  btn.disabled=false;btn.textContent='Find & confirm slot →';
  if(error){showNotice('bookingMessage',error.message||'Booking could not be completed. Please select another slot.');await rc360RefreshSlots();return;}
  rc360LastBooking=data; $('bookingJourney').classList.remove('hidden');
  $('bookingJourney').innerHTML=`<span>✓</span><div><b>Appointment confirmed · ${data.booking_code}</b><small>${data.booking_date} · ${data.slot_time} · ${data.service_location}<br>Your booking is now visible in the service centre schedule.</small></div>`;
  showNotice('bookingMessage',`Confirmed: ${data.booking_code}. Save this booking reference for your visit.`);
  await rc360RefreshSlots(); await rc360LoadBookings();
}
async function rc360LoadBookings(){
  if(!rc360db)return;
  const date=$('calendarDate')?.value || $('bookingDate')?.value || new Date().toISOString().slice(0,10);
  let query=rc360db.from('rc360_bookings').select('*').eq('booking_date',date).order('slot_time');
  if($('calendarCentre')?.value) query=query.eq('service_location',$('calendarCentre').value);
  const {data,error}=await query;
  if(error)return;
  const body=$('jobRows'); if(!body)return;
  body.innerHTML='';
  data.forEach(b=>{
    const tr=document.createElement('tr');
    const cells=[`${b.customer_name}\n${b.vehicle} • ${b.registration}`,b.service_type,b.slot_time,b.status];
    cells.forEach((value,i)=>{const td=document.createElement('td');if(i===0){const strong=document.createElement('b');strong.textContent=b.customer_name;const small=document.createElement('small');small.textContent=`${b.vehicle} • ${b.registration}`;td.append(strong,small);}else if(i===3){const span=document.createElement('span');span.className='table-status '+(b.status==='Completed'?'completed':b.status==='In progress'?'inprogress':b.status==='Checked in'?'pending':'');span.textContent=b.status;td.append(span);}else td.textContent=value;tr.appendChild(td);});
    const action=document.createElement('td');
    if(b.status==='Confirmed'||b.status==='Checked in'||b.status==='In progress'){
      const button=document.createElement('button');button.className='table-btn';button.textContent=b.status==='Confirmed'?'Check in':b.status==='Checked in'?'Start job':'Complete job';button.onclick=()=>rc360UpdateStatus(b.id,b.status);action.appendChild(button);
    }else action.textContent='—';tr.appendChild(action);body.appendChild(tr);
  });
  $('partnerBookings').textContent=String(data.length).padStart(2,'0');
  $('partnerProgress').textContent=String(data.filter(b=>['Checked in','In progress'].includes(b.status)).length).padStart(2,'0');
}
async function rc360UpdateStatus(id,status){
  const next=status==='Confirmed'?'Checked in':status==='Checked in'?'In progress':'Completed';
  const {error}=await rc360db.from('rc360_bookings').update({status:next}).eq('id',id);
  if(error){showNotice('jobMessage','Could not update booking status: '+error.message);return;}
  showNotice('jobMessage','Booking status updated to '+next+'. The customer and partner views will refresh automatically.');
  await rc360LoadBookings();
}
function rc360Subscribe(){
  if(!rc360db||rc360Realtime)return;
  rc360Realtime=rc360db.channel('rc360-live-bookings').on('postgres_changes',{event:'*',schema:'public',table:'rc360_bookings'},()=>{rc360LoadBookings();rc360RefreshSlots();rc360RenderCalendar();}).subscribe();
}
$('bookingDate')?.addEventListener('change',rc360RefreshSlots);
$('location')?.addEventListener('change',rc360RefreshSlots);
$('bookingSlot')?.addEventListener('focus',rc360RefreshSlots);
rc360Connect();

// Calendar-first service-centre operations view. Uses the same Supabase booking records as customer booking.
let rc360CalendarView='day';
let rc360SelectedSlot=null;
function rc360CalendarToday(){const d=new Date();$('calendarDate').value=d.toISOString().slice(0,10);rc360RenderCalendar();}
function rc360SetCalendarView(view){rc360CalendarView=view;$('dayViewBtn').classList.toggle('active',view==='day');$('weekViewBtn').classList.toggle('active',view==='week');$('calendarDay').classList.toggle('hidden',view!=='day');$('calendarWeek').classList.toggle('hidden',view!=='week');rc360RenderCalendar();}
function rc360DateAdd(date,days){const d=new Date(date+'T00:00:00');d.setDate(d.getDate()+days);return d.toISOString().slice(0,10);}
function rc360DateLabel(date,opts={weekday:'short',day:'numeric',month:'short'}){return new Date(date+'T00:00:00').toLocaleDateString('en-IN',opts);}
async function rc360RenderCalendar(){
 if(!rc360db){$('calendarFeedback').textContent='Demo preview: connect Supabase to show shared appointment capacity.';return;}
 const date=$('calendarDate').value||new Date().toISOString().slice(0,10),centre=$('calendarCentre').value;
 $('calendarDayTitle').textContent=`${rc360DateLabel(date,{weekday:'long',day:'numeric',month:'long'})} · Slot availability`;
 $('calendarSlots').innerHTML='<p class="muted">Refreshing live slots…</p>';
 const {data:slots,error}=await rc360db.rpc('rc360_get_slots',{p_booking_date:date,p_service_location:centre});
 if(error){$('calendarSlots').innerHTML='<div class="calendar-empty">Could not load slot capacity: '+error.message+'</div>';return;}
 const {data:bookings}=await rc360db.from('rc360_bookings').select('*').eq('booking_date',date).eq('service_location',centre).order('slot_time');
 const list=bookings||[];let totalCap=0,totalAvail=0;
 (slots||[]).forEach(s=>{totalCap+=Number(s.capacity)||0;totalAvail+=Number(s.available)||0;});
 $('calendarBooked').textContent=String(totalCap-totalAvail);$('calendarAvailable').textContent=String(totalAvail);$('calendarCapacity').textContent=String(totalCap);$('calendarUtilisation').textContent=totalCap?Math.round((totalCap-totalAvail)/totalCap*100)+'%':'—';
 $('calendarSlots').innerHTML='';
 (slots||[]).forEach(s=>{const booked=list.filter(b=>b.slot_time===s.slot_time);const cap=Number(s.capacity)||0,avail=Number(s.available)||0,used=Math.max(0,cap-avail);const card=document.createElement('button');card.className='calendar-slot'+(avail===0?' full':'')+(rc360SelectedSlot===s.slot_time?' selected':'');card.innerHTML=`<strong>${s.slot_time}</strong><span>${avail===0?'Fully booked':`${avail} of ${cap} spaces available`}</span><div class="slot-meter"><i style="width:${cap?used/cap*100:0}%"></i></div>`;card.onclick=()=>{rc360SelectedSlot=s.slot_time;document.querySelectorAll('.calendar-slot').forEach(x=>x.classList.remove('selected'));card.classList.add('selected');rc360ShowCalendarBookings(booked,s.slot_time);};$('calendarSlots').appendChild(card);});
 if(!slots?.length)$('calendarSlots').innerHTML='<div class="calendar-empty">No configured slots returned for this date.</div>';
 $('calendarFeedback').textContent=`Live data · ${list.length} bookings at ${centre} on ${rc360DateLabel(date,{day:'numeric',month:'short',year:'numeric'})}. Select a time slot to inspect its appointments.`;
 await rc360LoadBookings();
 if(rc360CalendarView==='week')await rc360RenderWeek(date,centre);
 if(rc360SelectedSlot){const s=(slots||[]).find(x=>x.slot_time===rc360SelectedSlot);if(s)rc360ShowCalendarBookings(list.filter(b=>b.slot_time===s.slot_time),s.slot_time);}
}
function rc360ShowCalendarBookings(bookings,time){let box=$('calendarBookingDetails');if(!box){box=document.createElement('div');box.id='calendarBookingDetails';box.className='calendar-booking-list';$('calendarDay').appendChild(box);}box.innerHTML=`<h4>${time} · ${bookings.length} appointment${bookings.length===1?'':'s'}</h4>`+(bookings.length?bookings.map(b=>`<div class="calendar-booking-item"><div><strong>${rc360Escape(b.customer_name)}</strong><small>${rc360Escape(b.vehicle)} · ${rc360Escape(b.registration)} · ${rc360Escape(b.service_type)}</small></div><span class="booking-time">${rc360Escape(b.status)}</span></div>`).join(''):'<div class="calendar-empty">No bookings in this slot yet.</div>');}
function rc360Escape(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
async function rc360RenderWeek(anchor,centre){const start=rc360DateAdd(anchor,-((new Date(anchor+'T00:00:00').getDay()+6)%7));const end=rc360DateAdd(start,6);const {data,error}=await rc360db.from('rc360_bookings').select('booking_date,status').eq('service_location',centre).gte('booking_date',start).lte('booking_date',end);if(error){$('calendarWeek').innerHTML='<div class="calendar-empty">Could not load week view.</div>';return;}const rows=data||[];$('calendarWeek').innerHTML='';for(let i=0;i<7;i++){const day=rc360DateAdd(start,i),count=rows.filter(r=>r.booking_date===day).length,btn=document.createElement('button');btn.className='calendar-week-day'+(day===anchor?' active':'');btn.innerHTML=`<small>${rc360DateLabel(day,{weekday:'short'})}</small><b>${new Date(day+'T00:00:00').getDate()}</b><span>${count} booking${count===1?'':'s'}</span><em>${count?'Scheduled':'Open day'}</em>`;btn.onclick=()=>{$('calendarDate').value=day;rc360SelectedSlot=null;rc360RenderCalendar();};$('calendarWeek').appendChild(btn);}}
$('calendarDate')?.addEventListener('change',()=>{rc360SelectedSlot=null;rc360RenderCalendar();});
$('calendarCentre')?.addEventListener('change',()=>{rc360SelectedSlot=null;rc360RenderCalendar();});
const rc360OriginalOpenPortal=window.openPortal;
window.openPortal=function(name){rc360OriginalOpenPortal(name);if(name==='partner'){const d=new Date();$('calendarDate').value=d.toISOString().slice(0,10);rc360RenderCalendar();}};
