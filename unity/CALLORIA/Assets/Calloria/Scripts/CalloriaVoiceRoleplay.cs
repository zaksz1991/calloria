using System;
using System.Runtime.InteropServices;
using UnityEngine;
using UnityEngine.InputSystem;

/// <summary>
/// Two-way synthetic customer voice roleplay for the CALLORIA Unity Web player.
/// The customer voice is browser speech synthesis; the employee voice is an
/// optional one-utterance browser speech-recognition session. A text-entry
/// fallback remains available. No audio or transcript is persisted.
/// </summary>
public sealed class CalloriaVoiceRoleplay : MonoBehaviour
{
    private const string ScenarioId = "voice-inbound-roleplay-v1";
    private const int MaximumScore = 100;
    private const int PracticeThreshold = 75;

#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")] private static extern int CalloriaVoiceSupported();
    [DllImport("__Internal")] private static extern int CalloriaVoiceStart(string receiver);
    [DllImport("__Internal")] private static extern void CalloriaVoiceStop();
    [DllImport("__Internal")] private static extern int CalloriaVoiceSpeak(string receiver, string text);
    [DllImport("__Internal")] private static extern void CalloriaVoiceCancelSpeech();
#endif

    private enum PanelState { Closed, Consent, Question, Feedback, Result }

    private static readonly string[] CustomerLines =
    {
        "CUSTOMER: I cannot sign in to my training account. I want to make sure nobody else can access it. What do you need from me?",
        "CUSTOMER: I have already explained this twice. I paid for the course and training starts tomorrow. This is frustrating.",
        "CUSTOMER: My bank notification says the payment succeeded, but the course dashboard still says pending. Can you check it?",
        "CUSTOMER: Can you guarantee that this will be fixed today? I cannot afford to miss tomorrow's class."
    };

    private static readonly string[] Competencies =
    {
        "Identity, security and privacy",
        "Empathy and ownership",
        "Evidence-based investigation",
        "Honest resolution and follow-up"
    };

    // Each group represents one relevant concept. The local phrase checklist is
    // deliberately transparent and is not a semantic or human quality assessment.
    private static readonly string[][][] SignalGroups =
    {
        new[]
        {
            new[] { "verify", "verification", "confirm", "identity" },
            new[] { "security", "secure", "privacy", "protect" },
            new[] { "approved", "process", "account" }
        },
        new[]
        {
            new[] { "understand", "sorry", "apolog", "frustrat", "inconven", "impact" },
            new[] { "help", "take ownership", "look into", "resolve", "appreciate" }
        },
        new[]
        {
            new[] { "check", "review", "investigate", "look into" },
            new[] { "payment", "transaction", "receipt", "reference" },
            new[] { "record", "system", "status", "confirm" }
        },
        new[]
        {
            new[] { "update", "next step", "follow up", "escalate", "confirm" },
            new[] { "timeframe", "timeline", "contact", "callback", "when" },
            new[] { "verified", "realistic", "cannot guarantee", "not confirmed", "honest" }
        }
    };

    private static readonly string[][] RiskPhrases =
    {
        new[] { "tell me your password", "share your password", "send me your otp", "read your code", "give me your pin" },
        new[] { "calm down", "not my problem", "you should have" },
        new[] { "i guess", "probably paid", "i assume", "must be a delay" },
        new[] { "i guarantee today", "we guarantee today", "promise it today", "definitely fixed today", "100 percent today" }
    };

    private PanelState state = PanelState.Closed;
    private int questionIndex;
    private int score;
    private string responseText = string.Empty;
    private string feedbackText = string.Empty;
    private string statusText = "Voice input is optional. Text entry is always available.";
    private bool resultReported;
    private bool voiceConsent;
    private bool listening;
    private TouchScreenKeyboard phoneKeyboard;
    private GUIStyle responseStyle;
    private GUIStyle promptStyle;

    public bool IsActive => state != PanelState.Closed;

    public void StartPractice()
    {
        if (state != PanelState.Closed) return;
        questionIndex = 0;
        score = 0;
        responseText = string.Empty;
        feedbackText = string.Empty;
        statusText = "Voice input is optional. Text entry is always available.";
        resultReported = false;
        voiceConsent = false;
        listening = false;
        state = PanelState.Consent;
    }

    private void Update()
    {
        if (state == PanelState.Closed) return;
        if (phoneKeyboard != null)
        {
            responseText = CleanText(phoneKeyboard.text, 600);
            if (phoneKeyboard.status == TouchScreenKeyboard.Status.Done || phoneKeyboard.status == TouchScreenKeyboard.Status.Canceled || phoneKeyboard.status == TouchScreenKeyboard.Status.LostFocus)
            {
                phoneKeyboard = null;
            }
        }
        var keyboard = Keyboard.current;
        if (keyboard == null) return;
        if (keyboard.escapeKey.wasPressedThisFrame)
        {
            ClosePractice();
            return;
        }
        if (state == PanelState.Feedback && (keyboard.enterKey.wasPressedThisFrame || keyboard.numpadEnterKey.wasPressedThisFrame))
        {
            ContinueToNextTurn();
        }
        else if (state == PanelState.Question && (keyboard.enterKey.wasPressedThisFrame || keyboard.numpadEnterKey.wasPressedThisFrame) && !string.IsNullOrWhiteSpace(responseText))
        {
            SubmitResponse();
        }
    }

    public void OnVoiceTranscript(string transcript)
    {
        if (state != PanelState.Question) return;
        responseText = CleanText(transcript, 600);
        listening = false;
        statusText = responseText.Length > 0 ? "Speech received. Review the transcript, edit it if needed, then submit." : "No clear speech was received. Try again or type your response.";
    }

    public void OnVoiceStatus(string status)
    {
        switch (String.IsNullOrWhiteSpace(status) ? "ready" : status.Trim())
        {
            case "listening":
                listening = true;
                statusText = "Microphone active. Speak your response, then wait for the transcript.";
                break;
            case "speaking":
                statusText = "Synthetic customer voice is speaking.";
                break;
            case "permission-denied":
                listening = false;
                statusText = "Microphone permission was denied. Allow microphone access in the browser or use text entry.";
                break;
            case "not-supported":
                listening = false;
                statusText = "Speech recognition is unavailable in this browser. Use text entry instead.";
                break;
            case "no-speech":
                listening = false;
                statusText = "No speech was detected. Check microphone access or use text entry.";
                break;
            case "network":
                listening = false;
                statusText = "The browser speech service is unavailable. Use text entry instead.";
                break;
            case "audio-capture":
                listening = false;
                statusText = "No microphone input device is available. Use text entry instead.";
                break;
            case "speech-unavailable":
                statusText = "Customer voice playback is unavailable. Read the customer message on screen.";
                break;
            case "ready":
                listening = false;
                if (String.IsNullOrWhiteSpace(responseText)) statusText = "Ready. Speak or type your response.";
                break;
            default:
                listening = false;
                statusText = "Voice input could not start. Use text entry or try again.";
                break;
        }
    }

    public void DrawOverlay(float scale)
    {
        if (state == PanelState.Closed) return;
        var compact = Screen.width < 760;
        var panelWidth = compact ? Screen.width - 16f : Mathf.Min(900f * scale, Screen.width - 48f);
        var panelHeight = Mathf.Max(280f, Mathf.Min(Screen.height - 16f, compact ? 820f : 720f * scale));
        var panel = new Rect((Screen.width - panelWidth) * 0.5f, (Screen.height - panelHeight) * 0.5f, panelWidth, panelHeight);
        GUI.Box(panel, GUIContent.none);

        var inner = compact ? 12f : 20f * scale;
        var x = panel.x + inner;
        var width = panel.width - inner * 2f;
        var y = panel.y + inner;
        var header = compact ? 30f : 38f * scale;
        GUI.Label(new Rect(x, y, width, header), "CALLORIA VOICE ROLEPLAY  ·  SYNTHETIC CUSTOMER SIMULATION");
        y += header + 4f;

        if (state == PanelState.Consent)
        {
            var bodyHeight = Mathf.Min(panel.height * 0.55f, compact ? 230f : 190f * scale);
            GUI.Box(new Rect(x, y, width, bodyHeight),
                "You will handle a simulated course-access enquiry through a four-turn voice conversation. The customer voice is computer-generated.\n\n" +
                "MICROPHONE PRIVACY: voice input starts only when you press Start Listening. Browser speech recognition may process audio through the browser's selected speech provider. CALLORIA does not record or save audio. The transcript remains in this practice session and is cleared when you exit.\n\n" +
                "Text entry is available if your browser does not support speech recognition or you do not grant microphone permission. This is not a real customer call.");
            y += bodyHeight + 12f;
            if (GUI.Button(new Rect(x, y, width, compact ? 48f : 56f * scale), "BEGIN ROLEPLAY"))
            {
                voiceConsent = true;
                state = PanelState.Question;
                SpeakCustomerLine();
            }
        }
        else if (state == PanelState.Question)
        {
            GUI.Label(new Rect(x, y, width, 26f * scale), "TURN " + (questionIndex + 1) + " OF 4  ·  " + Competencies[questionIndex].ToUpperInvariant());
            y += 30f * scale;
            var promptHeight = compact ? Mathf.Clamp(panel.height * 0.15f, 76f, 112f) : 112f * scale;
            GUI.Box(new Rect(x, y, width, promptHeight), CustomerLines[questionIndex]);
            y += promptHeight + 8f;
            GUI.Label(new Rect(x, y, width, 22f * scale), "YOUR RESPONSE  ·  SPEAK OR TYPE");
            y += 25f * scale;
            var responseHeight = compact ? Mathf.Clamp(panel.height * 0.19f, 76f, 112f) : 110f * scale;
            if (responseStyle == null)
            {
                responseStyle = new GUIStyle(GUI.skin.textArea) { wordWrap = true, alignment = TextAnchor.UpperLeft, fontSize = compact ? 13 : 15 };
            }
            responseStyle.fontSize = compact ? 13 : 15;
            responseText = GUI.TextArea(new Rect(x, y, width, responseHeight), responseText, 600, responseStyle);
            y += responseHeight + 8f;
            GUI.Label(new Rect(x, y, width, 42f * scale), statusText);
            y += 46f * scale;

            var gap = 8f * scale;
            var buttonHeight = compact ? 44f : 52f * scale;
            var buttonWidth = (width - gap) / 2f;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), listening ? "STOP LISTENING" : "START LISTENING"))
            {
                if (listening) StopVoiceCapture(); else StartVoiceCapture();
            }
            if (GUI.Button(new Rect(x + buttonWidth + gap, y, buttonWidth, buttonHeight), "REPLAY CUSTOMER")) SpeakCustomerLine();
            y += buttonHeight + 8f;
            if (Application.isMobilePlatform && TouchScreenKeyboard.isSupported)
            {
                if (GUI.Button(new Rect(x, y, width, compact ? 40f : 46f * scale), "OPEN PHONE KEYBOARD")) OpenPhoneKeyboard();
                y += (compact ? 40f : 46f * scale) + 6f;
            }
            if (GUI.Button(new Rect(x, y, width, compact ? 46f : 54f * scale), "SUBMIT RESPONSE")) SubmitResponse();
            GUI.Label(new Rect(x, panel.yMax - inner - 22f * scale, width, 22f * scale), "No audio is stored. Press ESC or × to leave and clear this practice session.");
        }
        else if (state == PanelState.Feedback)
        {
            GUI.Label(new Rect(x, y, width, 28f * scale), "COACHING FEEDBACK  ·  " + Competencies[questionIndex].ToUpperInvariant());
            y += 34f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 130f : 164f * scale), feedbackText);
            y += compact ? 142f : 176f * scale;
            GUI.Label(new Rect(x, y, width, 32f * scale), "PRACTICE SCORE  ·  " + score + " / " + MaximumScore);
            y += 42f * scale;
            if (GUI.Button(new Rect(x, y, width, compact ? 48f : 56f * scale), questionIndex == CustomerLines.Length - 1 ? "VIEW PRACTICE RESULT" : "CONTINUE CONVERSATION")) ContinueToNextTurn();
        }
        else if (state == PanelState.Result)
        {
            var passed = score >= PracticeThreshold;
            GUI.Label(new Rect(x, y, width, 32f * scale), "VOICE ROLEPLAY REVIEW  ·  " + (passed ? "PRACTICE THRESHOLD MET" : "MORE PRACTICE RECOMMENDED"));
            y += 40f * scale;
            GUI.Box(new Rect(x, y, width, compact ? 104f : 132f * scale), "YOUR SCORE\n" + score + " / " + MaximumScore + "\n" + (passed ? "75+ practice threshold met." : "75 points are required to meet the practice threshold."));
            y += compact ? 116f : 144f * scale;
            GUI.Label(new Rect(x, y, width, compact ? 80f : 96f * scale), "Scoring uses a transparent local phrase checklist, not AI semantic assessment or human QA. This is supplementary practice history only; it is not a live contact, required supervised OJT module, trainer sign-off or certification.");
            y += compact ? 88f : 104f * scale;
            var gap = 8f * scale;
            var buttonWidth = (width - gap) / 2f;
            var buttonHeight = compact ? 46f : 54f * scale;
            if (GUI.Button(new Rect(x, y, buttonWidth, buttonHeight), "REPEAT")) StartPractice();
            if (GUI.Button(new Rect(x + buttonWidth + gap, y, buttonWidth, buttonHeight), "RETURN TO FLOOR")) ClosePractice();
        }

        if (GUI.Button(new Rect(panel.xMax - 42f * scale, panel.y + 5f * scale, 34f * scale, 30f * scale), "×")) ClosePractice();
    }

    private void StartVoiceCapture()
    {
        if (!voiceConsent || state != PanelState.Question) return;
#if UNITY_WEBGL && !UNITY_EDITOR
        if (CalloriaVoiceStart(gameObject.name) == 1)
        {
            listening = true;
            statusText = "Requesting microphone access. Speak after the browser begins listening.";
        }
        else
        {
            listening = false;
            statusText = CalloriaVoiceSupported() == 1
                ? "Voice input could not start. Check microphone permission or use text entry."
                : "Speech recognition is unavailable in this browser. Use text entry instead.";
        }
#else
        statusText = "Voice capture is available in the Unity Web player. Use text entry in the Editor.";
#endif
    }

    private void StopVoiceCapture()
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        CalloriaVoiceStop();
#endif
        listening = false;
        statusText = "Voice input stopped. Review the transcript or continue typing.";
    }

    private void SpeakCustomerLine()
    {
        if (state != PanelState.Question || questionIndex < 0 || questionIndex >= CustomerLines.Length) return;
#if UNITY_WEBGL && !UNITY_EDITOR
        if (CalloriaVoiceSpeak(gameObject.name, CustomerLines[questionIndex]) != 1)
        {
            statusText = "Customer voice playback is unavailable. Read the customer message on screen.";
        }
#endif
    }

    private void OpenPhoneKeyboard()
    {
        if (state != PanelState.Question || !TouchScreenKeyboard.isSupported) return;
        phoneKeyboard = TouchScreenKeyboard.Open(responseText, TouchScreenKeyboardType.Default, false, true, false, false, "Speak or type your response", 600);
    }

    private void SubmitResponse()
    {
        if (state != PanelState.Question) return;
        var clean = CleanText(responseText, 600);
        if (clean.Length < 3)
        {
            statusText = "Provide a spoken or typed response before submitting.";
            return;
        }
        StopVoiceCapture();
        var lower = clean.ToLowerInvariant();
        var matched = 0;
        var groups = SignalGroups[questionIndex];
        foreach (var group in groups)
        {
            var found = false;
            foreach (var phrase in group)
            {
                if (lower.Contains(phrase)) { found = true; break; }
            }
            if (found) matched++;
        }
        var risk = false;
        foreach (var phrase in RiskPhrases[questionIndex])
        {
            if (lower.Contains(phrase)) { risk = true; break; }
        }
        var points = Mathf.RoundToInt((matched / (float)groups.Length) * 25f);
        if (risk) points = Mathf.Max(0, points - 8);
        score = Mathf.Clamp(score + points, 0, MaximumScore);
        feedbackText = "LOCAL PHRASE CHECKLIST: " + matched + " of " + groups.Length + " competency signal groups detected.\n\n" +
            (risk ? "A risky phrase was detected. Review privacy, speculation or unsupported promises before repeating this response.\n\n" : "No flagged risk phrase was detected by the local checklist. This does not establish that the response is correct.\n\n") +
            "Score for this turn: " + points + "/25. A human trainer must review real supervised practice separately. The checklist does not understand context or decide whether the customer was actually helped.";
        responseText = string.Empty;
        state = PanelState.Feedback;
    }

    private void ContinueToNextTurn()
    {
        if (state != PanelState.Feedback) return;
        if (questionIndex < CustomerLines.Length - 1)
        {
            questionIndex++;
            responseText = string.Empty;
            statusText = "Ready. Speak or type your response.";
            state = PanelState.Question;
            SpeakCustomerLine();
            return;
        }
        state = PanelState.Result;
        if (!resultReported)
        {
            resultReported = true;
            CalloriaBridge.EmitPracticeCompleted(ScenarioId, score, MaximumScore);
        }
    }

    private static string CleanText(string value, int maxLength)
    {
        if (String.IsNullOrEmpty(value)) return String.Empty;
        var cleaned = value.Replace("\r", " ").Replace("\n", " ").Replace("\t", " ").Trim();
        while (cleaned.Contains("  ")) cleaned = cleaned.Replace("  ", " ");
        return cleaned.Length > maxLength ? cleaned.Substring(0, maxLength) : cleaned;
    }

    private void ClosePractice()
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        CalloriaVoiceStop();
        CalloriaVoiceCancelSpeech();
#endif
        listening = false;
        if (phoneKeyboard != null) { phoneKeyboard.active = false; phoneKeyboard = null; }
        responseText = String.Empty;
        feedbackText = String.Empty;
        statusText = "Voice practice closed.";
        state = PanelState.Closed;
    }

    private void OnDisable() { ClosePractice(); }
}
