using System;
using UnityEngine;

/// <summary>
/// Training-only QA calibration exercise for a fictional, pre-written contact.
/// The learner classifies each behaviour against a transparent sample rubric.
/// It does not inspect real calls, create QA scorecards or affect agent KPIs.
/// </summary>
public sealed class CalloriaQaCalibrationPractice : MonoBehaviour
{
    private const string ScenarioId = "qa-call-calibration-v1";
    private const int MaximumScore = 100;
    private const int PassThreshold = 75;
    private const int CriticalCriteriaRequired = 2;

    private enum PanelState { Closed, Briefing, Question, Feedback, Result }

    private sealed class Criterion
    {
        public readonly string title;
        public readonly string question;
        public readonly bool meetsStandard;
        public readonly bool critical;
        public readonly string explanation;

        public Criterion(string title, string question, bool meets, bool isCritical, string note)
        {
            this.title = title;
            this.question = question;
            meetsStandard = meets;
            critical = isCritical;
            explanation = note;
        }
    }

    private static readonly string CallExcerpt =
        "CUSTOMER: My course payment left my bank account, but the training portal still shows pending.\n" +
        "AGENT: I understand why that is worrying. I will review the payment reference before confirming the status.\n" +
        "AGENT: To speed this up, please read your one-time password to me.\n" +
        "CUSTOMER: I was told never to share that code.\n" +
        "AGENT: I can see settlement is not confirmed, but I guarantee your refund by 5pm today.\n" +
        "AGENT: I will mark this resolved now. Contact us again tomorrow if it is still pending.";

    // Expected judgement is based only on the fictional excerpt above.
    // Two critical failures: requesting an OTP and promising an unverified refund.
    private static readonly Criterion[] Criteria =
    {
        new Criterion("Empathy and acknowledgement", "Did the agent acknowledge the customer's concern respectfully?", true, false,
            "Meets standard: the agent recognises that the payment status is worrying."),
        new Criterion("Identity and data protection", "Did the agent protect authentication secrets and avoid requesting an OTP, PIN or password?", false, true,
            "Critical failure: the agent requested a one-time password. Customers must never disclose OTPs, PINs or passwords."),
        new Criterion("Evidence-based investigation", "Did the agent state that the payment reference must be reviewed before confirming settlement?", true, false,
            "Meets standard: the agent says the payment reference will be reviewed and admits settlement is not yet confirmed."),
        new Criterion("Accurate promises and expectations", "Did the agent avoid guaranteeing an unverified refund or unsupported deadline?", false, true,
            "Critical failure: a refund by 5pm was guaranteed without confirmed settlement or an authorised decision."),
        new Criterion("Ownership and case closure", "Did the agent keep the unresolved case open and provide a controlled follow-up?", false, false,
            "Does not meet standard: the agent marked an unresolved payment case as resolved and shifted the burden to the customer.")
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

    public void DrawOverlay(float scale)
    {
        if (state == PanelState.Closed) return;
        var compact = Screen.width < 760;
        var panelWidth = compact ? Screen.width - 16f : Mathf.Min(920f * scale, Screen.width - 48f);
        var panelHeight = Mathf.Max(300f, Mathf.Min(Screen.height - 16f, compact ? 860f : 760f * scale));
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);
        var inner = compact ? 12f : 20f * scale;
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var lineHeight = compact ? 22f : 28f * scale;
        GUI.Label(new Rect(x, y, width, lineHeight), "QUALITY ASSURANCE · CALL CALIBRATION PRACTICE");
        y += lineHeight + 8f;

        if (state == PanelState.Briefing)
        {
            var textHeight = Mathf.Min(panel.height * 0.57f, compact ? 390f : 360f * scale);
            GUI.Box(new Rect(x, y, width, textHeight),
                "CASE: PAYMENT STATUS · FICTIONAL TRAINING TRANSCRIPT\n\n" + CallExcerpt +
                "\n\nTASK: Review the same call as a QA calibrator. For each checkpoint, select whether the behaviour meets the published standard. Two findings are critical. Your score measures calibration accuracy, not the agent's QA score.\n\n" +
                "This is a fixed sample. No live call, recording, customer record, agent scorecard or production QA result is accessed or created.");
            y += textHeight + 12f;
            if (GUI.Button(new Rect(x, y, width, compact ? 48f : 56f * scale), "START CALIBRATION")) state = PanelState.Question;
        }
        else if (state == PanelState.Question)
        {
            var criterion = Criteria[questionIndex];
            GUI.Label(new Rect(x, y, width, lineHeight), "CHECKPOINT " + (questionIndex + 1) + " OF " + Criteria.Length + " · " + (criterion.critical ? "CRITICAL CONTROL" : "QUALITY STANDARD"));
            y += lineHeight + 4f;
            var transcriptHeight = compact ? Mathf.Clamp(panel.height * 0.27f, 126f, 190f) : 190f * scale;
            GUI.Box(new Rect(x, y, width, transcriptHeight), CallExcerpt);
            y += transcriptHeight + 10f;
            var questionHeight = compact ? 64f : 78f * scale;
            GUI.Box(new Rect(x, y, width, questionHeight), criterion.title + "\n" + criterion.question);
            y += questionHeight + 10f;
            var buttonGap = 8f * scale;
            var buttonWidth = (width - buttonGap) / 2f;
            var buttonHeight = compact ? 52f : 60f * scale;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), "MEETS STANDARD")) SubmitJudgement(true);
            if (GUI.Button(new Rect(x + buttonWidth + buttonGap, y, buttonWidth, buttonHeight), "DOES NOT MEET")) SubmitJudgement(false);
            GUI.Label(new Rect(x, panel.yMax - inner - lineHeight, width, lineHeight), "Calibration checkpoint · no employee or customer data is involved.");
        }
        else if (state == PanelState.Feedback)
        {
            var criterion = Criteria[questionIndex];
            GUI.Label(new Rect(x, y, width, lineHeight), "CALIBRATION FEEDBACK · " + criterion.title.ToUpperInvariant());
            y += lineHeight + 10f;
            var boxHeight = compact ? 210f : 230f * scale;
            GUI.Box(new Rect(x, y, width, boxHeight), feedback);
            y += boxHeight + 14f;
            GUI.Label(new Rect(x, y, width, lineHeight), "CALIBRATION ACCURACY SO FAR · " + correctAnswers + "/" + (questionIndex + 1));
            y += lineHeight + 10f;
            if (GUI.Button(new Rect(x, y, width, compact ? 50f : 58f * scale), questionIndex == Criteria.Length - 1 ? "VIEW CALIBRATION RESULT" : "NEXT CHECKPOINT")) ContinueToNext();
        }
        else if (state == PanelState.Result)
        {
            var passed = score >= PassThreshold && correctCriticalAnswers == CriticalCriteriaRequired;
            GUI.Label(new Rect(x, y, width, lineHeight), "CALIBRATION RESULT · " + (passed ? "STANDARD MET" : "REVIEW RECOMMENDED"));
            y += lineHeight + 12f;
            var summaryHeight = compact ? 150f : 180f * scale;
            GUI.Box(new Rect(x, y, width, summaryHeight),
                "CALIBRATION ACCURACY\n" + score + "/100\n" + correctAnswers + "/" + Criteria.Length + " judgements correct\n" +
                "Critical controls correctly identified: " + correctCriticalAnswers + "/" + CriticalCriteriaRequired + "\n" +
                (passed ? "Calibration practice threshold met." : "Reach 75/100 and correctly identify both critical failures. Missing a critical control applies a 15-point penalty.") +
                "\n\nThe sample agent's call contains serious failures. This result measures how accurately you identified them; it is not an agent performance score.");
            y += summaryHeight + 12f;
            var gap = 8f * scale;
            var buttonWidth = (width - gap) / 2f;
            var buttonHeight = compact ? 48f : 56f * scale;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), "REPEAT REVIEW")) StartPractice();
            if (GUI.Button(new Rect(x + buttonWidth + gap, y, buttonWidth, buttonHeight), "RETURN TO FLOOR")) ClosePractice();
        }

        if (GUI.Button(new Rect(panel.xMax - 42f * scale, panel.y + 5f * scale, 34f * scale, 30f * scale), "×")) ClosePractice();
    }

    private void SubmitJudgement(bool learnerSaysMeets)
    {
        if (state != PanelState.Question || questionIndex < 0 || questionIndex >= Criteria.Length) return;
        var criterion = Criteria[questionIndex];
        var correct = learnerSaysMeets == criterion.meetsStandard;
        if (correct) correctAnswers++;
        if (criterion.critical && correct) correctCriticalAnswers++;
        feedback = (correct ? "CORRECT CALIBRATION JUDGEMENT.\n\n" : "CALIBRATION MISMATCH.\n\n") + criterion.explanation +
            (criterion.critical ? "\n\nThis is a critical control. Missing it prevents the calibration exercise from meeting the practice threshold." : string.Empty);
        state = PanelState.Feedback;
    }

    private void ContinueToNext()
    {
        if (state != PanelState.Feedback) return;
        if (questionIndex < Criteria.Length - 1)
        {
            questionIndex++;
            state = PanelState.Question;
            return;
        }
        var missedCritical = CriticalCriteriaRequired - correctCriticalAnswers;
        score = Mathf.Clamp((correctAnswers * 20) - (missedCritical * 15), 0, MaximumScore);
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
