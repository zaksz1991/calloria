using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// A repeatable, session-only outbound service-follow-up practice scenario.
/// It trains a permission-based, transparent callback and respectful handling
/// of refusal. It never places a call or writes CRM, OJT, QA or employment data.
/// </summary>
public sealed class CalloriaOutboundPractice : MonoBehaviour
{
    private const string ScenarioId = "outbound-service-followup-v1";
    private const int MaximumScore = 100;
    private const int PracticeThreshold = 75;

    private enum PanelState { Closed, Question, Feedback, Result }

    private static readonly string[] Competencies =
    {
        "Purpose, identity and permission",
        "Privacy and recipient verification",
        "Evidence-based service update",
        "Transparent options and no pressure",
        "Respectful close and contact preference"
    };

    private static readonly string[] Prompts =
    {
        "CUSTOMER: Hello? Who is calling?\n\nYou are returning a service follow-up request. Choose the safest opening.",
        "The person says they may be the account holder. What should you do before discussing account details?",
        "The service record confirms a technician visit was missed, but the next appointment is not yet booked. What should you explain?",
        "The customer asks whether an optional paid support plan is compulsory. What is the compliant response?",
        "CUSTOMER: I do not want any optional offer or further promotional calls. How should you close?"
    };

    private static readonly string[,] Options =
    {
        {
            "State your name and organisation, explain the callback purpose briefly and ask whether this is a convenient time.",
            "Start discussing the service record immediately so the customer understands why you called.",
            "Say the call is urgent and keep talking without asking whether the customer can speak."
        },
        {
            "Use the approved verification steps; do not disclose account or service details until identity is confirmed.",
            "Ask the person to confirm only their first name, then disclose the full service history.",
            "Read out the account address and ask whether it belongs to them."
        },
        {
            "Explain the verified missed-visit record, acknowledge the impact and arrange a confirmed next step without inventing a slot.",
            "Promise a visit tomorrow because that is likely to be the next available date.",
            "Blame the technician and end the call without checking what action is available."
        },
        {
            "Explain that it is optional, describe its verified price and terms, and continue only if the customer wants details.",
            "Say it is effectively required to receive good service, even though it is optional.",
            "Avoid answering the price question and move directly to payment details."
        },
        {
            "Acknowledge the preference, stop the offer, record the request through the approved process and confirm the service follow-up only.",
            "Try one more persuasive offer before ending the call.",
            "Agree verbally but keep the customer on the promotional callback list."
        }
    };

    private static readonly int[,] Points =
    {
        { 20, 8, 0 },
        { 20, 8, 0 },
        { 20, 8, 0 },
        { 20, 8, 0 },
        { 20, 0, 0 }
    };

    private static readonly string[,] Feedback =
    {
        {
            "Strong: identify yourself, state the genuine callback purpose and ask permission to continue at a suitable time.",
            "Privacy risk: the recipient's identity and availability have not been established.",
            "Poor practice: urgency must not be fabricated and customers must be allowed to decline or reschedule."
        },
        {
            "Strong: follow the approved verification process before revealing any personal or account information.",
            "Insufficient: a first name alone is not a substitute for the approved identity checks.",
            "Unsafe: never disclose private account information as a way to verify identity."
        },
        {
            "Strong: separate confirmed facts from unknowns, acknowledge the failed visit and agree a realistic next action.",
            "Risk: do not promise a date or service outcome that is not confirmed in the system.",
            "Poor practice: blame and premature closure do not resolve the customer's service issue."
        },
        {
            "Strong: make optional status, price and terms clear; never imply that an optional plan is compulsory.",
            "Misleading: do not turn an optional product into a false service requirement.",
            "Non-transparent: answer cost and terms questions before requesting any purchase decision."
        },
        {
            "Strong: honour the refusal, stop promotional persuasion and route the preference through the approved contact-control process.",
            "Non-compliant: a clear refusal is not an invitation to make another pitch.",
            "Non-compliant: do not claim to honour a contact preference while retaining a promotional callback."
        }
    };

    private PanelState state = PanelState.Closed;
    private int questionIndex;
    private int score;
    private string feedbackText = string.Empty;
    private bool resultReported;

    public bool IsActive => state != PanelState.Closed;

    public void StartPractice()
    {
        if (state != PanelState.Closed) return;
        questionIndex = 0;
        score = 0;
        feedbackText = string.Empty;
        resultReported = false;
        state = PanelState.Question;
    }

    private void Update()
    {
        if (state == PanelState.Closed) return;
        var keyboard = Keyboard.current;
        if (keyboard == null) return;

        if (state == PanelState.Question)
        {
            if (keyboard.digit1Key.wasPressedThisFrame) Choose(0);
            else if (keyboard.digit2Key.wasPressedThisFrame) Choose(1);
            else if (keyboard.digit3Key.wasPressedThisFrame) Choose(2);
        }
        else if (keyboard.enterKey.wasPressedThisFrame || keyboard.numpadEnterKey.wasPressedThisFrame)
        {
            if (state == PanelState.Feedback) ContinueToNextQuestion();
            else if (state == PanelState.Result) ClosePractice();
        }
        else if (state == PanelState.Result && keyboard.escapeKey.wasPressedThisFrame)
        {
            ClosePractice();
        }
    }

    public void DrawOverlay(float scale)
    {
        if (state == PanelState.Closed) return;

        var compact = Screen.width < 760;
        var panelWidth = compact ? Screen.width - 20f : Mathf.Min(850f * scale, Screen.width - 60f);
        var panelHeight = compact ? Screen.height - 24f : Mathf.Min(650f * scale, Screen.height - 40f);
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);

        var inner = 18f * (compact ? 0.82f : scale);
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var headerHeight = compact ? 32f : 38f * scale;
        GUI.Label(new Rect(x, y, width, headerHeight), "OUTBOUND SERVICE FOLLOW-UP  ·  SIMULATED PRACTICE");
        y += headerHeight + 5f;

        if (state == PanelState.Question)
        {
            GUI.Label(new Rect(x, y, width, 26f * scale), "SCENARIO  ·  SERVICE RECOVERY CALLBACK  ·  TURN " + (questionIndex + 1) + " OF " + Prompts.Length);
            y += 31f * scale;
            var promptHeight = compact ? Mathf.Clamp(panel.height * 0.15f, 70f, 108f) : 94f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), Prompts[questionIndex]);
            y += promptHeight + 8f * scale;
            GUI.Label(new Rect(x, y, width, 24f * scale), "COMPETENCY  ·  " + Competencies[questionIndex].ToUpperInvariant());
            y += 28f * scale;

            var gap = compact ? 7f : 10f * scale;
            var remaining = panel.yMax - y - inner - 24f * scale;
            var buttonHeight = Mathf.Clamp((remaining - gap * 2f) / 3f, compact ? 50f : 66f * scale, compact ? 88f : 96f * scale);
            for (var option = 0; option < 3; option++)
            {
                var button = new Rect(x, y, width, buttonHeight);
                if (GUI.Button(button, (option + 1) + ".  " + Options[questionIndex, option])) Choose(option);
                y += buttonHeight + gap;
            }
            GUI.Label(new Rect(x, panel.yMax - inner - 24f * scale, width, 22f * scale), "Choose 1 / 2 / 3 or tap a response. No live contact is connected.");
        }
        else if (state == PanelState.Feedback)
        {
            GUI.Label(new Rect(x, y, width, 28f * scale), Competencies[questionIndex].ToUpperInvariant());
            y += 36f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 108f : 136f * scale), feedbackText);
            y += compact ? 120f : 148f * scale;
            GUI.Label(new Rect(x, y, width, 32f * scale), "PRACTICE SCORE  ·  " + score + " / " + MaximumScore);
            y += 43f * scale;
            var buttonHeight = compact ? 52f : 60f * scale;
            var buttonLabel = questionIndex == Prompts.Length - 1 ? "COMPLETE PRACTICE" : "CONTINUE TO NEXT TURN";
            if (GUI.Button(new Rect(x, y, width, buttonHeight), buttonLabel)) ContinueToNextQuestion();
            GUI.Label(new Rect(x, panel.yMax - inner - 24f * scale, width, 22f * scale), "Press ENTER to continue.");
        }
        else if (state == PanelState.Result)
        {
            var metThreshold = score >= PracticeThreshold;
            GUI.Label(new Rect(x, y, width, 32f * scale), "PRACTICE REVIEW  ·  " + (metThreshold ? "STRONG PRACTICE OUTCOME" : "MORE PRACTICE RECOMMENDED"));
            y += 42f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 104f : 136f * scale), "YOUR SCORE\n" + score + " / " + MaximumScore + "\n" + (metThreshold ? "Practice threshold met (75+)." : "Practice threshold not met (75 required)."));
            y += compact ? 116f : 148f * scale;
            GUI.Label(new Rect(x, y, width, 88f * scale), "Review the five competencies: permission-based opening, privacy, verified service update, transparent options and respect for refusal. This score is session-only practice feedback. It is not a live call, OJT evidence, QA record or certification.");
            y += 98f * scale;
            var buttonHeight = compact ? 48f : 58f * scale;
            var buttonWidth = (width - 10f * scale) / 2f;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), "REPEAT PRACTICE")) StartPractice();
            if (GUI.Button(new Rect(x + buttonWidth + 10f * scale, y, buttonWidth, buttonHeight), "RETURN TO FLOOR")) ClosePractice();
        }

        if (GUI.Button(new Rect(panel.xMax - 42f * scale, panel.y + 5f * scale, 34f * scale, 30f * scale), "×")) ClosePractice();
    }

    private void Choose(int option)
    {
        if (state != PanelState.Question || option < 0 || option > 2) return;
        score = Mathf.Clamp(score + Points[questionIndex, option], 0, MaximumScore);
        feedbackText = Feedback[questionIndex, option];
        state = PanelState.Feedback;
    }

    private void ContinueToNextQuestion()
    {
        if (state != PanelState.Feedback) return;
        if (questionIndex < Prompts.Length - 1)
        {
            questionIndex++;
            feedbackText = string.Empty;
            state = PanelState.Question;
            return;
        }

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
        feedbackText = string.Empty;
    }
}
