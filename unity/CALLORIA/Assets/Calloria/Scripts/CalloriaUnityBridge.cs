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
        var payload = new StationMessage { stationId = stationId, label = label ?? "CALLORIA workstation" };
        Send(JsonUtility.ToJson(payload));
    }

    public static void EmitWorldReady()
    {
        Send(JsonUtility.ToJson(new WorldReadyMessage { unityVersion = Application.unityVersion }));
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
