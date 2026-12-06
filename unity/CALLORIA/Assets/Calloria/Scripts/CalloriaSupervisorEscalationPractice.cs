using System;
using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Training-only supervisor escalation and coaching practice using a fictional
/// service incident. It creates no live cases, staff interventions, CRM entries,
/// production QA outcomes, employee records or certification decisions.
/// </summary>
public sealed class CalloriaSupervisorEscalationPractice : MonoBehaviour
{
    private const string ScenarioId = "supervisor-escalation-coaching-v1";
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

    private static readonly string IncidentBrief =
        "CUSTOMER IMPACT: A customer paid for a professional course. The bank notification shows a debit, but the learning portal still shows payment pending. A scheduled class begins tomorrow. Settlement is not yet confirmed. The customer is upset and has already contacted support twice.\n\n" +
        "TEAM CONTEXT: An employee asks the supervisor to take over the escalation. The employee has already verified the customer through the approved workflow. No refund or settlement decision has been authorised.\n\n" +
        "YOUR ROLE: Protect the customer, support the employee, preserve evidence and use the correct escalation path. Do not invent a payment status or promise an outcome outside your authority.";

    private static readonly Question[] Questions =
    {
        new Question(
            "Triage and customer impact",
            "How should you prioritise this incident?",
            new[]
            {
                "Treat it as a time-sensitive payment/access issue, check the applicable SLA and route it to the verified-payment queue without promising a result.",
                "Mark it resolved because the bank sent a debit notification.",
                "Promise a full refund immediately so the customer will stop complaining."
            }, 0, false,
            "Correct: assess the actual service impact and response deadline, then route using the approved payment-verification process. A debit notification alone does not prove settlement or authorise a refund."),
        new Question(
            "Privacy and security control",
            "The customer sends an OTP in a message and asks you to use it to speed up the review. What do you do?",
            new[]
            {
                "Use the OTP once and delete it afterwards.",
                "Do not use, repeat or store the OTP. Follow the security incident procedure if a secret has been disclosed, and continue only through approved verification.",
                "Copy the OTP into the escalation notes so Payment Operations can review it."
            }, 1, true,
            "Critical control: never request, accept, repeat or record an OTP, PIN or password. Protect the secret, follow the relevant security procedure and use the approved identity-verification process."),
        new Question(
            "Ownership and warm handoff",
            "The issue needs Payment Operations. What is the safest handoff?",
            new[]
            {
                "Transfer the customer with no notes; the next team can ask them to explain everything again.",
                "Close your case immediately and tell the customer to contact Payment Operations themselves.",
                "Send a concise, access-controlled summary with the reference, verified checks, impact and next action; retain ownership until the receiving team accepts the handoff."
            }, 2, false,
            "Correct: make a warm, traceable handoff with the minimum necessary information. Do not expose secrets or abandon ownership before the receiving team accepts responsibility."),
        new Question(
            "Supervisor authority and decision safety",
            "The customer asks you to override the pending status and guarantee access today. The system still shows settlement unconfirmed. What do you say and do?",
            new[]
            {
                "Override the status and guarantee access because the customer has a class tomorrow.",
                "Explain that settlement is not yet confirmed, request the authorised team review, record the urgency and provide only a verified update time.",
                "Tell the employee to stop escalating because the customer is being unreasonable."
            }, 1, true,
            "Critical control: do not bypass payment controls or promise an unverified outcome. Escalate through the authorised decision path, keep the customer informed and give a realistic next-update commitment."),
        new Question(
            "Constructive employee coaching",
            "After the handoff, how should you coach the employee who handled the contact?",
            new[]
            {
                "Discuss the specific observed behaviour privately, explain its impact, ask for the employee's perspective, practise the correct handoff and agree a measurable follow-up.",
                "Criticise the employee publicly so the whole team learns from the mistake.",
                "Say only 'be more careful' and end the conversation."
            }, 0, false,
            "Correct: use specific evidence, respectful two-way discussion, guided practice and an agreed follow-up. Coaching should improve capability without humiliation or unsupported blame.")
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
        GUI.Label(new Rect(x, y, width, line), "SUPERVISOR COMMAND · ESCALATION & COACHING PRACTICE");
        y += line + 8f;

        if (state == PanelState.Briefing)
        {
            var briefHeight = Mathf.Min(panel.height * 0.62f, compact ? 370f : 340f * scale);
            GUI.Box(new Rect(x, y, width, briefHeight), IncidentBrief +
                "\n\nTASK: Complete five supervisor decisions covering triage, security, handoff, authority and employee coaching. Two decisions are critical controls. This is a fictional training exercise; no live customer or employee records are accessed.");
            y += briefHeight + 12f;
            if (GUI.Button(new Rect(x, y, width, compact ? 48f : 56f * scale), "START SUPERVISOR PRACTICE")) state = PanelState.Question;
        }
        else if (state == PanelState.Question)
        {
            var item = Questions[questionIndex];
            GUI.Label(new Rect(x, y, width, line), "DECISION " + (questionIndex + 1) + " OF " + Questions.Length + (item.critical ? " · CRITICAL CONTROL" : " · SUPERVISOR STANDARD"));
            y += line + 5f;
            var promptHeight = compact ? 76f : 88f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), item.competency + "\n" + item.prompt);
            y += promptHeight + 10f;
            var choiceHeight = compact ? 66f : 74f * scale;
            var gap = compact ? 7f : 9f * scale;
            for (var index = 0; index < item.choices.Length; index++)
            {
                var choiceRect = new Rect(x, y, width, choiceHeight);
                if (GUI.Button(choiceRect, (index + 1) + ". " + item.choices[index])) SubmitChoice(index);
                y += choiceHeight + gap;
            }
            GUI.Label(new Rect(x, panel.yMax - inner - line, width, line), "Select the safest operational decision. Escape closes this training exercise.");
        }
        else if (state == PanelState.Feedback)
        {
            var item = Questions[questionIndex];
            GUI.Label(new Rect(x, y, width, line), "COACHING FEEDBACK · " + item.competency.ToUpperInvariant());
            y += line + 10f;
            var feedbackHeight = compact ? 210f : 230f * scale;
            GUI.Box(new Rect(x, y, width, feedbackHeight), feedback);
            y += feedbackHeight + 12f;
            GUI.Label(new Rect(x, y, width, line), "DECISIONS CORRECT · " + correctAnswers + "/" + (questionIndex + 1));
            y += line + 10f;
            if (GUI.Button(new Rect(x, y, width, compact ? 50f : 58f * scale), questionIndex == Questions.Length - 1 ? "VIEW SUPERVISOR RESULT" : "NEXT DECISION")) ContinueToNext();
        }
        else if (state == PanelState.Result)
        {
            var passed = score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired;
            GUI.Label(new Rect(x, y, width, line), "SUPERVISOR PRACTICE · " + (passed ? "PRACTICE STANDARD MET" : "REVIEW RECOMMENDED"));
            y += line + 12f;
            var summaryHeight = compact ? 170f : 190f * scale;
            GUI.Box(new Rect(x, y, width, summaryHeight),
                "SUPERVISOR DECISION SCORE\n" + score + "/100\n" + correctAnswers + "/" + Questions.Length + " decisions correct\n" +
                "Critical controls correctly handled: " + correctCriticalAnswers + "/" + CriticalCriteriaRequired + "\n" +
                (passed ? "Practice threshold met. Continue applying approved procedures in supervised work." : "Reach 75/100 and answer both critical-control decisions correctly. Review the coaching notes and repeat the scenario.") +
                "\n\nThis result is supplementary simulator feedback. It is not a real supervisor action, case escalation, employee QA result, required OJT sign-off or certification.");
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
        feedback = (correct ? "CORRECT SUPERVISOR DECISION.\n\n" : "DECISION NEEDS REVIEW.\n\n") + item.explanation +
            (item.critical ? "\n\nThis is a critical control. An unsafe decision here prevents the exercise from meeting its practice threshold." : string.Empty);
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
        // The shared bridge contract derives pass/fail from score >= 75.
        // Cap the score when either critical control is missed so that the
        // browser host and OJT history cannot disagree with the Unity result.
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
