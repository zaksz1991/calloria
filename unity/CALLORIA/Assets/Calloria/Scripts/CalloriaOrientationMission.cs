using UnityEngine;

/// <summary>
/// A short, session-only navigation tutorial for the CALLORIA 3D floor.
/// It deliberately does not award OJT evidence, employment status, XP or persisted progress.
/// JavaScript remains the source of truth for all business and career records.
/// </summary>
public sealed class CalloriaOrientationMission : MonoBehaviour
{
    private static readonly int[] ApplicantRoute = { 1, 2 };
    private static readonly int[] EmployeeRoute = { 3, 7, 9 };

    private CalloriaStationMarker[] stations = System.Array.Empty<CalloriaStationMarker>();
    private Transform player;
    private int[] route = ApplicantRoute;
    private bool contextInitialised;
    private bool hired;
    private bool completed;
    private int step;
    private string missionId = "candidate-floor-orientation";
    private string feedback = "Explore the floor and find your next stop.";

    public void SetPlayerContext(bool isHired, Transform playerTransform)
    {
        if (contextInitialised && hired == isHired && player == playerTransform) return;

        contextInitialised = true;
        hired = isHired;
        player = playerTransform;
        route = hired ? EmployeeRoute : ApplicantRoute;
        missionId = hired ? "employee-floor-orientation" : "candidate-floor-orientation";
        step = 0;
        completed = false;
        feedback = hired
            ? "Visit the key service, quality and knowledge areas."
            : "Visit recruitment and training to understand the entry pathway.";
        stations = FindObjectsByType<CalloriaStationMarker>(FindObjectsSortMode.None);

        CalloriaBridge.EmitSimulationEvent("orientation_started", missionId, route[0], 0, route.Length, false);
    }

    public void RecordStationInteraction(CalloriaStationMarker station)
    {
        if (completed || station == null || route == null || step >= route.Length) return;

        var expectedStationId = route[step];
        if (station.stationId != expectedStationId)
        {
            feedback = "Continue to the highlighted orientation stop first.";
            return;
        }

        step++;
        var isComplete = step >= route.Length;
        feedback = isComplete
            ? "Floor orientation complete. Select a workstation operation to continue."
            : "Good. Continue to the next floor area.";

        CalloriaBridge.EmitSimulationEvent(
            "orientation_step_completed", missionId, station.stationId, step, route.Length, isComplete);

        if (isComplete)
        {
            completed = true;
            CalloriaBridge.EmitSimulationEvent(
                "orientation_completed", missionId, station.stationId, step, route.Length, true);
        }
    }

    public void DrawOverlay(float scale)
    {
        var isCompact = Screen.width < 760;
        var panel = isCompact
            ? new Rect(12f, 102f * scale, Screen.width - 24f, 92f * scale)
            : new Rect(Screen.width - 372f * scale, 58f * scale, 354f * scale, 104f * scale);

        GUI.Box(panel, GUIContent.none);
        GUI.Label(
            new Rect(panel.x + 11f * scale, panel.y + 7f * scale, panel.width - 22f * scale, 20f * scale),
            "FLOOR ORIENTATION  ·  " + (completed ? "COMPLETE" : (step + 1) + " / " + route.Length));

        if (completed)
        {
            GUI.Label(
                new Rect(panel.x + 11f * scale, panel.y + 31f * scale, panel.width - 22f * scale, 45f * scale),
                "Explore freely or select a workstation operation.\nThis tour is not OJT sign-off or certification.");
            return;
        }

        var target = FindCurrentTarget();
        var objective = target != null ? target.stationLabel : "Find the next orientation area";
        var directionText = "Locate the next marked workstation.";
        if (target != null && player != null)
        {
            var offset = target.transform.position - player.position;
            var distance = offset.magnitude;
            var horizontal = Vector3.ProjectOnPlane(offset, Vector3.up);
            var angle = Vector3.SignedAngle(player.forward, horizontal.sqrMagnitude > 0.001f ? horizontal.normalized : player.forward, Vector3.up);
            var direction = Mathf.Abs(angle) < 42f ? "AHEAD" : (angle > 0f ? "RIGHT" : "LEFT");
            if (Mathf.Abs(angle) > 145f) direction = "BEHIND";
            directionText = distance <= target.interactionRadius
                ? "Nearby · press E or tap USE."
                : Mathf.RoundToInt(distance) + " m · " + direction + ".";
        }

        GUI.Label(
            new Rect(panel.x + 11f * scale, panel.y + 29f * scale, panel.width - 22f * scale, 24f * scale),
            objective);
        GUI.Label(
            new Rect(panel.x + 11f * scale, panel.y + 54f * scale, panel.width - 22f * scale, 24f * scale),
            directionText);
    }

    private CalloriaStationMarker FindCurrentTarget()
    {
        if (route == null || step >= route.Length) return null;
        var stationId = route[step];
        for (var index = 0; index < stations.Length; index++)
        {
            var station = stations[index];
            if (station != null && station.stationId == stationId) return station;
        }
        return null;
    }
}
