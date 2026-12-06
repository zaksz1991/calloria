using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// A repeatable, session-only inbound customer-care practice scenario.
/// The exercise scores response choices in memory and reports bounded practice
/// telemetry to the browser. It never creates a live contact, CRM case, OJT
/// evidence, trainer approval, employment change, XP or persisted score.
/// </summary>
public sealed class CalloriaInboundPractice : MonoBehaviour
{
    private const string ScenarioId = "inbound-delayed-delivery-v1";
    private const int MaximumScore = 100;
    private const int PracticeThreshold = 75;

    private enum PanelState { Closed, Question, Feedback, Result }

    private static readonly string[] Competencies =
    {
        "Privacy and identity verification",
        "Empathy and ownership",
        "Evidence-based investigation",
        "Clear resolution and next steps"
    };

    private static readonly string[] Prompts =
    {
        "CUSTOMER: My delivery was due yesterday. Can you tell me where it is?\n\nChoose the safest opening response.",
        "CUSTOMER: I have rearranged my day twice. This is really frustrating.\n\nChoose the response that acknowledges the impact.",
        "You need to identify what caused the delay. What should you do next?",
        "The order has a delay flag, but there is no confirmed delivery slot. What do you tell the customer?"
    };

    private static readonly string[,] Options =
    {
        {
            "Confirm identity through the approved checks before discussing order details.",
            "Read out the order details immediately so the customer knows you found it.",
            "Transfer the customer to the courier without checking the account."
        },
        {
            "Acknowledge the disruption, apologise specifically and take ownership of checking it.",
            "Tell the customer that delays happen and they need to be patient.",
            "Say sorry, then move straight to another question without recognising the impact."
        },
        {
            "Review the verified order record, delivery notes and approved status before explaining.",
            "Guess that the courier is busy and give that as the reason.",
            "Ask the customer to repeat all order details instead of checking the existing record."
        },
        {
            "Explain only the verified status, state that no slot is confirmed and agree a realistic update.",
            "Promise delivery today to end the complaint, even though the slot is unconfirmed.",
            "End the call without confirming what happens next."
        }
    };

    private static readonly int[,] Points =
    {
        { 25, 0, 8 },
        { 25, 0, 10 },
        { 25, 0, 10 },
        { 25, 0, 8 }
    };

    private static readonly string[,] Feedback =
    {
        {
            "Strong: complete approved identity checks before disclosing customer or order information.",
            "Privacy risk: never disclose order details before completing the approved verification.",
            "Weak: transferring without checking ownership creates avoidable effort and does not resolve the request."
        },
        {
            "Strong: recognise the customer's specific inconvenience, apologise and take ownership.",
            "Poor: dismissive language is likely to increase frustration and damage trust.",
            "Partial: an apology helps, but the response does not acknowledge the actual impact."
        },
        {
            "Strong: use verified CRM/order records and approved delivery information; do not speculate.",
            "Risk: guessing creates misinformation and can lead to false commitments.",
            "Partial: use information already held in the record before asking the customer to repeat it."
        },
        {
            "Strong: share only verified facts, explain the uncertainty and agree a realistic next update.",
            "Risk: an unsupported promise creates a commitment the operation may not be able to meet.",
            "Weak: close only after confirming the customer's understanding and the next step."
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
        var panelWidth = compact ? Screen.width - 20f : Mathf.Min(820f * scale, Screen.width - 60f);
        var panelHeight = compact ? Screen.height - 24f : Mathf.Min(610f * scale, Screen.height - 60f);
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);

        var inner = 18f * (compact ? 0.85f : scale);
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var headerHeight = compact ? 28f : 36f * scale;
        GUI.Label(new Rect(x, y, width, headerHeight), "INBOUND CUSTOMER CARE  ·  SIMULATED PRACTICE");
        y += headerHeight + 4f;

        if (state == PanelState.Question)
        {
            GUI.Label(new Rect(x, y, width, 24f * scale), "SCENARIO 1  ·  DELAYED DELIVERY  ·  TURN " + (questionIndex + 1) + " OF " + Prompts.Length);
            y += 29f * scale;
            var promptHeight = compact ? Mathf.Clamp(panel.height * 0.17f, 66f, 92f) : 90f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), Prompts[questionIndex]);
            y += promptHeight + 8f * scale;
            GUI.Label(new Rect(x, y, width, 24f * scale), "COMPETENCY  ·  " + Competencies[questionIndex].ToUpperInvariant());
            y += 28f * scale;

            var gap = compact ? 7f : 10f * scale;
            var remaining = panel.yMax - y - inner - 18f * scale;
            var buttonHeight = Mathf.Clamp((remaining - gap * 2f) / 3f, compact ? 52f : 66f * scale, compact ? 88f : 92f * scale);
            for (var option = 0; option < 3; option++)
            {
                var button = new Rect(x, y, width, buttonHeight);
                if (GUI.Button(button, (option + 1) + ".  " + Options[questionIndex, option])) Choose(option);
                y += buttonHeight + gap;
            }
            GUI.Label(new Rect(x, panel.yMax - inner - 22f * scale, width, 22f * scale), "Choose 1 / 2 / 3 or tap a response. No live customer is connected.");
        }
        else if (state == PanelState.Feedback)
        {
            GUI.Label(new Rect(x, y, width, 28f * scale), Competencies[questionIndex].ToUpperInvariant());
            y += 34f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 104f : 128f * scale), feedbackText);
            y += (compact ? 114f : 138f * scale);
            GUI.Label(new Rect(x, y, width, 32f * scale), "PRACTICE SCORE  ·  " + score + " / " + MaximumScore);
            y += 42f * scale;
            var buttonHeight = compact ? 52f : 58f * scale;
            if (GUI.Button(new Rect(x, y, width, buttonHeight), questionIndex == Prompts.Length - 1 ? "COMPLETE PRACTICE" : "CONTINUE TO NEXT TURN")) ContinueToNextQuestion();
            GUI.Label(new Rect(x, panel.yMax - inner - 22f * scale, width, 22f * scale), "Press ENTER to continue.");
        }
        else if (state == PanelState.Result)
        {
            var metThreshold = score >= PracticeThreshold;
            GUI.Label(new Rect(x, y, width, 30f * scale), "PRACTICE REVIEW  ·  " + (metThreshold ? "STRONG PRACTICE OUTCOME" : "MORE PRACTICE RECOMMENDED"));
            y += 40f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 100f : 130f * scale), "YOUR SCORE\n" + score + " / " + MaximumScore + "\n" + (metThreshold ? "Practice threshold met (75+)." : "Practice threshold not met (75 required)."));
            y += (compact ? 112f : 142f * scale);
            GUI.Label(new Rect(x, y, width, 76f * scale), "Review the four competencies: privacy, empathy, investigation and resolution. This score is session-only practice feedback. It is not a live call, OJT evidence, trainer approval or certification.");
            y += 88f * scale;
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
