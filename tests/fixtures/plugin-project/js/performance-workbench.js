function renderDashboard() {}
function loadTeam() {}
function buildQaRubric() {}
function renderExam(questions, attempt) {}
$id('perf-scorecard-dialog').showModal()
$id('perf-review-dialog').showModal()
$id('perf-qa-form').addEventListener('submit', handler)
api('my_dashboard')
api('team_snapshot', {})
api('save_qa_review', {})
api('save_scorecard', {})
api('review_scorecard', {})
api('add_coaching', {})
api('start_exam', {})
