function renderList() {}
function renderDetail() { const none = $('#no-selection'); const detail = $('#opportunity-detail'); if (!selected) { none.hidden = false; detail.hidden = true; return; } none.hidden = true; detail.hidden = false; }
async function loadQueue() {}
async function selectOpportunity(id, announce = true) {}
function makeCard(item){ const button=document.createElement('button'); button.addEventListener('click', () => selectOpportunity(item.id)); }
$('#opportunity-form').addEventListener('submit',createOpportunity);
api('present_recommendations',{ opportunityId:selected.id });
api('schedule_followup',{ opportunityId:selected.id });
validateFollowUp({ purpose:$('#followup-purpose').value,dueAt:parsedDueAt.toISOString() });
