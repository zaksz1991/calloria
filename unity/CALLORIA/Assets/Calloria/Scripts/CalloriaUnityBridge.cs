using System;
using System.Runtime.InteropServices;
using UnityEngine;

public sealed class CalloriaBridge : MonoBehaviour
{
#if UNITY_WEBGL && !UNITY_EDITOR
    [DllImport("__Internal")]
    private static extern void CalloriaUnitySendMessage(string message);
#endif

    [Serializable]
    private sealed class PlayerContext
    {
        public string displayName;
        public string role;
        public bool hired;
        public int level;
    }

    [Serializable]
    private sealed class StationMessage
    {
        public string type = "stationSelected";
        public int stationId;
        public string label;
    }

    [Serializable]
    private sealed class WorldReadyMessage
    {
        public string type = "worldReady";
        public string unityVersion;
    }

    [Serializable]
    private sealed class SimulationMessage
    {
        public string type = "simulationEvent";
        public string eventName;
        public string missionId;
        public int stationId;
        public int step;
        public int total;
        public bool completed;
    }

    [Serializable]
    private sealed class PracticeCompletedMessage
    {
        public string type = "practiceCompleted";
        public string scenarioId;
        public int score;
        public int maxScore;
        public bool passed;
    }

    private static readonly string[] AllowedPracticeScenarios =
    {
        "inbound-delayed-delivery-v1",
        "outbound-service-followup-v1",
        "digital-support-account-access-v1",
        "voice-inbound-roleplay-v1",
        "qa-call-calibration-v1",
        "supervisor-escalation-coaching-v1",
        "workforce-planning-shift-control-v1"
    };

    private static readonly string[] AllowedSimulationEvents =
    {
        "orientation_started",
        "orientation_step_completed",
        "orientation_completed"
    };

    private CalloriaWorldController world;

    public void ApplyPlayerContext(string json)
    {
        try
        {
            var context = JsonUtility.FromJson<PlayerContext>(json ?? "{}");
            world = FindFirstObjectByType<CalloriaWorldController>();
            if (world != null && context != null)
            {
                world.SetPlayerContext(context.displayName, context.role, context.hired, context.level);
            }
        }
        catch (Exception exception)
        {
            Debug.LogWarning("CALLORIA player context could not be parsed: " + exception.Message);
        }
    }

    public void OnWebEnter()
    {
        Time.timeScale = 1f;
        AudioListener.pause = false;
        Cursor.visible = !Application.isMobilePlatform;
        Cursor.lockState = CursorLockMode.None;
    }

    public void OnWebExit()
    {
        Time.timeScale = 0f;
        AudioListener.pause = true;
        Cursor.visible = true;
        Cursor.lockState = CursorLockMode.None;
    }

    public static void EmitStationSelected(int stationId, string label)
    {
        var payload = new StationMessage { stationId = Mathf.Clamp(stationId, 1, 20), label = label ?? "CALLORIA workstation" };
        Send(JsonUtility.ToJson(payload));
    }

    public static void EmitWorldReady()
    {
        Send(JsonUtility.ToJson(new WorldReadyMessage { unityVersion = Application.unityVersion }));
    }

    public static void EmitSimulationEvent(string eventName, string missionId, int stationId, int step, int total, bool completed)
    {
        if (Array.IndexOf(AllowedSimulationEvents, eventName) < 0) return;
        if (missionId != "candidate-floor-orientation" && missionId != "employee-floor-orientation") return;
        var safeTotal = Mathf.Clamp(total, 1, 10);
        var safeStep = Mathf.Clamp(step, 0, safeTotal);
        var payload = new SimulationMessage
        {
            eventName = eventName,
            missionId = missionId,
            stationId = Mathf.Clamp(stationId, 1, 20),
            step = safeStep,
            total = safeTotal,
            completed = completed
        };
        Send(JsonUtility.ToJson(payload));
    }

    public static void EmitPracticeCompleted(string scenarioId, int score, int maxScore)
    {
        if (Array.IndexOf(AllowedPracticeScenarios, scenarioId) < 0) return;
        // This is an unpersisted learning exercise, not an authoritative OJT result.
        const int safeMaximum = 100;
        var safeScore = Mathf.Clamp(score, 0, safeMaximum);
        if (maxScore != safeMaximum) return;
        var payload = new PracticeCompletedMessage
        {
            scenarioId = scenarioId,
            score = safeScore,
            maxScore = safeMaximum,
            passed = safeScore >= 75
        };
        Send(JsonUtility.ToJson(payload));
    }

    private static void Send(string json)
    {
#if UNITY_WEBGL && !UNITY_EDITOR
        CalloriaUnitySendMessage(json);
#else
        Debug.Log("CALLORIA browser bridge: " + json);
#endif
    }
}
