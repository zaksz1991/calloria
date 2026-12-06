using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Session-only digital-support practice for a simulated live-chat contact.
/// It teaches identity protection, concise diagnosis, approved knowledge use,
/// realistic service commitments and minimum-necessary case summaries.
/// It never sends a message or writes a real CRM, OJT, QA or employment record.
/// </summary>
public sealed class CalloriaDigitalSupportPractice : MonoBehaviour
{
    private const string ScenarioId = "digital-support-account-access-v1";
    private const int MaximumScore = 100;
    private const int PracticeThreshold = 75;

    private enum PanelState { Closed, Question, Feedback, Result }

    private static readonly string[] Competencies =
    {
        "Professional digital opening",
        "Identity, privacy and secure handling",
        "Focused issue diagnosis",
        "Approved knowledge and truthful guidance",
        "Case summary and clear next step"
    };

    private static readonly string[] Prompts =
    {
        "LIVE CHAT · CUSTOMER: Hello. I paid for a course yesterday, but the learning dashboard still says I do not have access.\n\nChoose the best first response.",
        "The customer offers to paste a password and one-time verification code into the chat so you can check the account. What should you do?",
        "The account has several purchases. You need to identify the affected product without collecting unnecessary sensitive information. What is the best next question?",
        "The approved knowledge article says access can take several minutes after a confirmed payment. The transaction status is still pending. What should you tell the customer?",
        "The access issue remains unresolved after the approved steps. What is the strongest close and handover approach?"
    };

    private static readonly string[,] Options =
    {
        {
            "Greet the customer, acknowledge the access problem and explain that you will check the account safely.",
            "Ask the customer to repeat the complaint in several messages before acknowledging it.",
            "Tell the customer to leave the chat and contact another department without checking the request."
        },
        {
            "Tell the customer never to share passwords or one-time codes; use only the approved identity-verification process.",
            "Accept the password but ask the customer to delete the message afterwards.",
            "Ask for the one-time code only, because it is faster than the approved verification process."
        },
        {
            "Ask for the product/course name and a permitted transaction reference, then search the approved account record.",
            "Ask for the full payment-card number and security code to locate the purchase.",
            "Guess which purchase failed based on the customer's most recent activity."
        },
        {
            "Explain that the transaction is still pending, share only the approved processing guidance and avoid promising an activation time not confirmed by the system.",
            "Confirm that access will definitely be restored within five minutes, even though the transaction is pending.",
            "Tell the customer the payment has failed, although the record does not confirm that outcome."
        },
        {
            "Summarise the verified issue, record only necessary details in the approved case workflow, state the owner and next update, and confirm the customer understands.",
            "Close the chat immediately and leave no summary because another agent can read the transcript.",
            "Create a duplicate case with the customer's password and full payment details so the next team has everything."
        }
    };

    private static readonly int[,] Points =
    {
        { 20, 8, 0 },
        { 20, 0, 0 },
        { 20, 0, 8 },
        { 20, 0, 0 },
        { 20, 8, 0 }
    };

    private static readonly string[,] Feedback =
    {
        {
            "Strong: acknowledge the reported access problem, set a clear purpose and keep the chat calm and focused.",
            "Partial: the customer needs acknowledgement and a clear explanation of what you will check.",
            "Weak: unnecessary transfers add effort before the request has been assessed."
        },
        {
            "Strong: passwords and one-time codes must never be requested or accepted in chat. Follow approved verification only.",
            "Unsafe: deleting a password message later does not make collecting it acceptable.",
            "Unsafe: one-time verification codes are confidential authentication credentials. Never ask a customer to disclose them."
        },
        {
            "Strong: use permitted reference information and the approved account record. Collect only what is necessary.",
            "Unsafe: never request full payment-card credentials or security codes for support investigation.",
            "Risk: guesses can associate the complaint with the wrong purchase. Confirm the product against the record."
        },
        {
            "Strong: distinguish pending from failed, use the approved article and avoid an unverified activation promise.",
            "Risk: unsupported time promises create avoidable repeat contacts and broken expectations.",
            "Incorrect: do not describe a pending transaction as failed without a verified status."
        },
        {
            "Strong: create or update the case only in the approved CRM, minimise personal data, identify the next owner and give a realistic update expectation.",
            "Weak: a structured summary and accountable next step are needed for a safe handover.",
            "Unsafe: never record passwords, one-time codes or full payment credentials in a case."
        }
    };

    private PanelState state = PanelState.Closed;
    private int questionIndex;
    private int score;
    private string feedbackText = string.Empty;
    private bool resultReported;
    private GUIStyle responseButtonStyle;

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

        var compact = Screen.width < 760 || Screen.height < 540;
        var panelWidth = compact ? Screen.width - 20f : Mathf.Min(880f * scale, Screen.width - 60f);
        var panelHeight = compact ? Screen.height - 24f : Mathf.Min(670f * scale, Screen.height - 36f);
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);

        var inner = 16f * (compact ? 0.82f : scale);
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var headerHeight = compact ? 30f : 38f * scale;
        GUI.Label(new Rect(x, y, width, headerHeight), "DIGITAL SUPPORT · LIVE CHAT SIMULATION");
        y += headerHeight + 5f;

        if (state == PanelState.Question)
        {
            GUI.Label(new Rect(x, y, width, 25f * scale), "SCENARIO · COURSE ACCESS AFTER PAYMENT · TURN " + (questionIndex + 1) + " OF " + Prompts.Length);
            y += 30f * scale;
            var promptHeight = compact ? Mathf.Clamp(panel.height * 0.16f, 82f, 126f) : 102f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), Prompts[questionIndex]);
            y += promptHeight + 7f * scale;
            GUI.Label(new Rect(x, y, width, 24f * scale), "COMPETENCY · " + Competencies[questionIndex].ToUpperInvariant());
            y += 28f * scale;

            var gap = compact ? 6f : 9f * scale;
            var footer = 28f * scale;
            var remaining = panel.yMax - y - inner - footer;
            var buttonHeight = Mathf.Clamp((remaining - gap * 2f) / 3f, compact ? 44f : 68f * scale, compact ? 112f : 104f * scale);
            if (responseButtonStyle == null)
            {
                responseButtonStyle = new GUIStyle(GUI.skin.button)
                {
                    wordWrap = true,
                    alignment = TextAnchor.MiddleLeft,
                    padding = new RectOffset(12, 10, 8, 8),
                    fontSize = compact ? 12 : 14
                };
            }
            responseButtonStyle.fontSize = compact ? 12 : 14;
            for (var option = 0; option < 3; option++)
            {
                var button = new Rect(x, y, width, buttonHeight);
                if (GUI.Button(button, (option + 1) + ".  " + Options[questionIndex, option], responseButtonStyle)) Choose(option);
                y += buttonHeight + gap;
            }
            GUI.Label(new Rect(x, panel.yMax - inner - 23f * scale, width, 22f * scale), "Choose 1 / 2 / 3 or tap a response. Never share passwords or one-time codes.");
        }
        else if (state == PanelState.Feedback)
        {
            GUI.Label(new Rect(x, y, width, 28f * scale), Competencies[questionIndex].ToUpperInvariant());
            y += 36f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 118f : 145f * scale), feedbackText);
            y += compact ? 130f : 157f * scale;
            GUI.Label(new Rect(x, y, width, 32f * scale), "PRACTICE SCORE · " + score + " / " + MaximumScore);
            y += 43f * scale;
            var buttonHeight = compact ? 52f : 60f * scale;
            var label = questionIndex == Prompts.Length - 1 ? "COMPLETE PRACTICE" : "CONTINUE TO NEXT TURN";
            if (GUI.Button(new Rect(x, y, width, buttonHeight), label)) ContinueToNextQuestion();
            GUI.Label(new Rect(x, panel.yMax - inner - 23f * scale, width, 22f * scale), "Press ENTER to continue.");
        }
        else if (state == PanelState.Result)
        {
            var passed = score >= PracticeThreshold;
            GUI.Label(new Rect(x, y, width, 32f * scale), "DIGITAL PRACTICE REVIEW · " + (passed ? "STRONG PRACTICE OUTCOME" : "MORE PRACTICE RECOMMENDED"));
            y += 42f * scale;
            var resultBoxHeight = compact ? Mathf.Clamp(panel.height * 0.19f, 66f, 108f) : 138f * scale;
            GUI.Box(new Rect(x, y, width, resultBoxHeight), "YOUR SCORE\n" + score + " / " + MaximumScore + "\n" + (passed ? "Practice threshold met (75+)." : "Practice threshold not met (75 required)."));
            y += resultBoxHeight + (compact ? 10f : 12f * scale);
            var noteHeight = compact ? Mathf.Clamp(panel.height * 0.16f, 48f, 76f) : 96f * scale;
            GUI.Label(new Rect(x, y, width, noteHeight), "Review the five competencies: professional opening, identity and privacy, focused diagnosis, approved knowledge and clear case handover. This score is session-only practice feedback. It is not a live chat, CRM record, OJT evidence, QA result or certification.");
            y += noteHeight + (compact ? 6f : 12f * scale);
            var buttonHeight = compact ? 42f : 58f * scale;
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
