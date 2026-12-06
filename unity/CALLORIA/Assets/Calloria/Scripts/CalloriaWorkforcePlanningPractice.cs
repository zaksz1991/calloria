using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Training-only workforce planning and real-time shift-control exercise.
/// It uses a fictional demand snapshot and never reads or changes live rosters,
/// schedules, attendance, breaks, payroll, performance or employee records.
/// </summary>
public sealed class CalloriaWorkforcePlanningPractice : MonoBehaviour
{
    private const string ScenarioId = "workforce-planning-shift-control-v1";
    private const int MaximumScore = 100;
    private const int PassThreshold = 75;
    private const int CriticalCriteriaRequired = 2;

    private enum PanelState { Closed, Briefing, Question, Feedback, Result }

    private sealed class Question
    {
        public readonly string competency;
        public readonly string prompt;
        public readonly string[] choices;
        public readonly int correctChoice;
        public readonly bool critical;
        public readonly string explanation;

        public Question(string competency, string prompt, string[] choices, int correct, bool isCritical, string note)
        {
            this.competency = competency;
            this.prompt = prompt;
            this.choices = choices;
            correctChoice = correct;
            critical = isCritical;
            explanation = note;
        }
    }

    private static readonly string ShiftBrief =
        "FICTIONAL SHIFT SNAPSHOT · TUESDAY · 10:15\n" +
        "INBOUND: 18 waiting contacts · 7-minute longest wait · payment/access contacts rising.\n" +
        "DIGITAL: 11 open chats · 4-minute median first response · two trained chat agents available.\n" +
        "STAFFING: 12 rostered · 2 planned breaks · 1 approved absence · skills differ by channel.\n" +
        "CONSTRAINTS: No overtime has been approved. Breaks must remain protected. Only trained and authorised employees may handle specialist queues.\n\n" +
        "YOUR ROLE: Make a balanced workforce decision using demand, skill coverage, employee wellbeing and service risk. These figures are a fictional exercise, not live CALLORIA workforce data.";

    private static readonly Question[] Questions =
    {
        new Question(
            "Forecast and service risk",
            "What should you review before changing the shift plan?",
            new[]
            {
                "Compare interval-level, channel and skill demand with available capacity, shrinkage, current backlog and the applicable SLA outlook.",
                "Use only the total number of employees on the roster; headcount alone proves every queue is covered.",
                "Wait until every customer has complained, then react to the largest queue."
            }, 0, false,
            "Correct: forecast by interval, channel and required skill. Account for available capacity, planned shrinkage, backlog and response commitments. A single headcount total hides skill and timing gaps."),
        new Question(
            "Skill-based capacity allocation",
            "The payment queue is rising. Which staffing response is appropriate?",
            new[]
            {
                "Move any available employee into the payment queue, even if they have not completed the required training.",
                "Stop all digital support immediately and move every chat employee to voice without checking customer commitments.",
                "Use trained, authorised cross-skilled capacity where available, confirm queue coverage and rebalance without assigning work beyond an employee's verified skill."
            }, 2, false,
            "Correct: allocate by verified skills and authorisation. Cross-skilling can help only where training, access and customer commitments permit it. Preserve coverage across channels."),
        new Question(
            "Fair schedule adherence",
            "An employee appears 12 minutes late from a scheduled break. What is the safest first response?",
            new[]
            {
                "Immediately mark misconduct and remove the employee from the roster without checking context.",
                "Check the factual timeline and approved exceptions, contact the employee privately, restore coverage safely and preserve the record without rewriting actual times.",
                "Change the attendance timestamp so the team's adherence percentage remains high."
            }, 1, true,
            "Critical control: verify the facts and legitimate exceptions before reaching a conclusion. Protect dignity and break entitlements, address coverage, and never manipulate attendance or adherence records."),
        new Question(
            "Intraday queue recovery",
            "A sudden demand spike affects two channels while several employees are approaching planned breaks. What should you do?",
            new[]
            {
                "Use the approved intraday plan: refresh the forecast, protect required breaks, ask eligible cross-skilled staff for a controlled temporary move and escalate capacity gaps through authorised channels.",
                "Cancel all breaks and require unpaid overtime until the queue clears.",
                "Ask untrained employees to handle specialist contacts and correct any mistakes later."
            }, 0, true,
            "Critical control: recover service through an authorised, skill-safe plan. Do not force skipped breaks, invent overtime approval or place employees and customers at risk with untrained assignments."),
        new Question(
            "Performance and career development",
            "How should a team leader turn workforce data into a fair development action?",
            new[]
            {
                "Review balanced evidence such as quality, customer outcomes, skill readiness and employee input; agree a specific coaching or training goal and a review date.",
                "Rank employees only by raw contact count and publicly shame the lowest person.",
                "Promise a promotion or salary increase based on one busy shift."
            }, 0, false,
            "Correct: use balanced evidence, context and employee input. Set a practical learning goal with a review date. A single shift, raw volume or simulation result does not determine promotion or pay.")
    };

    private PanelState state = PanelState.Closed;
    private int questionIndex;
    private int correctAnswers;
    private int correctCriticalAnswers;
    private int score;
    private bool resultReported;
    private string feedback = string.Empty;

    public bool IsActive => state != PanelState.Closed;

    public void StartPractice()
    {
        if (state != PanelState.Closed) return;
        questionIndex = 0;
        correctAnswers = 0;
        correctCriticalAnswers = 0;
        score = 0;
        resultReported = false;
        feedback = string.Empty;
        state = PanelState.Briefing;
    }

    private void Update()
    {
        if (state == PanelState.Closed) return;
        var keyboard = Keyboard.current;
        if (keyboard != null && keyboard.escapeKey.wasPressedThisFrame) ClosePractice();
    }

    public void DrawOverlay(float scale)
    {
        if (state == PanelState.Closed) return;
        var compact = Screen.width < 760;
        var panelWidth = compact ? Screen.width - 16f : Mathf.Min(940f * scale, Screen.width - 48f);
        var panelHeight = Mathf.Max(300f, Mathf.Min(Screen.height - 16f, compact ? 820f : 740f * scale));
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);
        var inner = compact ? 12f : 20f * scale;
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var line = compact ? 22f : 28f * scale;
        GUI.Label(new Rect(x, y, width, line), "WORKFORCE & CAREER · SHIFT PLANNING PRACTICE");
        y += line + 8f;

        if (state == PanelState.Briefing)
        {
            var briefHeight = Mathf.Min(panel.height * 0.61f, compact ? 360f : 350f * scale);
            GUI.Box(new Rect(x, y, width, briefHeight), ShiftBrief +
                "\n\nTASK: Complete five decisions covering forecasting, skill-based capacity, fair adherence, intraday recovery and employee development. Two decisions are critical controls. No real employee or roster is accessed.");
            y += briefHeight + 12f;
            if (GUI.Button(new Rect(x, y, width, compact ? 48f : 56f * scale), "START WORKFORCE PRACTICE")) state = PanelState.Question;
        }
        else if (state == PanelState.Question)
        {
            var item = Questions[questionIndex];
            GUI.Label(new Rect(x, y, width, line), "DECISION " + (questionIndex + 1) + " OF " + Questions.Length + (item.critical ? " · CRITICAL CONTROL" : " · WORKFORCE STANDARD"));
            y += line + 5f;
            var promptHeight = compact ? 78f : 88f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), item.competency + "\n" + item.prompt);
            y += promptHeight + 10f;
            var choiceHeight = compact ? 64f : 72f * scale;
            var gap = compact ? 7f : 9f * scale;
            for (var index = 0; index < item.choices.Length; index++)
            {
                if (GUI.Button(new Rect(x, y, width, choiceHeight), (index + 1) + ". " + item.choices[index])) SubmitChoice(index);
                y += choiceHeight + gap;
            }
            GUI.Label(new Rect(x, panel.yMax - inner - line, width, line), "Choose the fair, evidence-led workforce action. Escape closes practice.");
        }
        else if (state == PanelState.Feedback)
        {
            var item = Questions[questionIndex];
            GUI.Label(new Rect(x, y, width, line), "COACHING FEEDBACK · " + item.competency.ToUpperInvariant());
            y += line + 10f;
            var feedbackHeight = compact ? 205f : 230f * scale;
            GUI.Box(new Rect(x, y, width, feedbackHeight), feedback);
            y += feedbackHeight + 12f;
            GUI.Label(new Rect(x, y, width, line), "DECISIONS CORRECT · " + correctAnswers + "/" + (questionIndex + 1));
            y += line + 10f;
            if (GUI.Button(new Rect(x, y, width, compact ? 50f : 58f * scale), questionIndex == Questions.Length - 1 ? "VIEW WORKFORCE RESULT" : "NEXT DECISION")) ContinueToNext();
        }
        else if (state == PanelState.Result)
        {
            var passed = score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired;
            GUI.Label(new Rect(x, y, width, line), "WORKFORCE PRACTICE · " + (passed ? "PRACTICE STANDARD MET" : "REVIEW RECOMMENDED"));
            y += line + 12f;
            var summaryHeight = compact ? 170f : 190f * scale;
            GUI.Box(new Rect(x, y, width, summaryHeight),
                "SHIFT PLANNING DECISION SCORE\n" + score + "/100\n" + correctAnswers + "/" + Questions.Length + " decisions correct\n" +
                "Critical employee-protection controls met: " + correctCriticalAnswers + "/" + CriticalCriteriaRequired + "\n" +
                (passed ? "Practice threshold met. Apply approved workforce procedures in supervised operations." : "Reach 75/100 and correctly handle both critical controls. Review the coaching notes and repeat the exercise.") +
                "\n\nThis result is supplementary simulator feedback. It is not an attendance, adherence, schedule, performance, promotion or payroll decision.");
            y += summaryHeight + 12f;
            var gap = 8f * scale;
            var buttonWidth = (width - gap) / 2f;
            var buttonHeight = compact ? 48f : 56f * scale;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), "REPEAT PRACTICE")) StartPractice();
            if (GUI.Button(new Rect(x + buttonWidth + gap, y, buttonWidth, buttonHeight), "RETURN TO FLOOR")) ClosePractice();
        }

        if (GUI.Button(new Rect(panel.xMax - 42f * scale, panel.y + 5f * scale, 34f * scale, 30f * scale), "×")) ClosePractice();
    }

    private void SubmitChoice(int selectedChoice)
    {
        if (state != PanelState.Question || questionIndex < 0 || questionIndex >= Questions.Length) return;
        var item = Questions[questionIndex];
        if (selectedChoice < 0 || selectedChoice >= item.choices.Length) return;
        var correct = selectedChoice == item.correctChoice;
        if (correct) correctAnswers++;
        if (item.critical && correct) correctCriticalAnswers++;
        feedback = (correct ? "CORRECT WORKFORCE DECISION.\n\n" : "DECISION NEEDS REVIEW.\n\n") + item.explanation +
            (item.critical ? "\n\nThis is a critical employee-protection control. Missing it prevents this exercise from meeting its practice threshold." : string.Empty);
        state = PanelState.Feedback;
    }

    private void ContinueToNext()
    {
        if (state != PanelState.Feedback) return;
        if (questionIndex < Questions.Length - 1)
        {
            questionIndex++;
            state = PanelState.Question;
            return;
        }
        score = Mathf.Clamp(correctAnswers * 20, 0, MaximumScore);
        // The browser and supplementary OJT contracts derive pass/fail from >=75.
        // Cap the score if either critical employee-protection control is missed.
        if (correctCriticalAnswers != CriticalCriteriaRequired) score = Mathf.Min(score, PassThreshold - 1);
        state = PanelState.Result;
        if (!resultReported)
        {
            resultReported = true;
            CalloriaBridge.EmitPracticeCompleted(ScenarioId, score, MaximumScore);
        }
    }

    private void ClosePractice()
    {
        state = PanelState.Closed;
        feedback = string.Empty;
    }

    private void OnDisable() { ClosePractice(); }
}
