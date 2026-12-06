using UnityEngine;

public static class CalloriaRuntimeBootstrap
{
    [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
    private static void CreateCalloriaWorld()
    {
        var world = Object.FindFirstObjectByType<CalloriaWorldController>();
        if (world == null)
        {
            var worldRoot = new GameObject("CALLORIA Unity 6 World");
            Object.DontDestroyOnLoad(worldRoot);
            world = worldRoot.AddComponent<CalloriaWorldController>();
        }

        var bridgeObject = world.transform.Find("CalloriaBridge");
        if (bridgeObject == null)
        {
            var bridge = new GameObject("CalloriaBridge");
            bridge.transform.SetParent(world.transform, false);
            bridge.AddComponent<CalloriaBridge>();
        }

        Application.targetFrameRate = 60;
        Screen.sleepTimeout = SleepTimeout.SystemSetting;
    }
}
