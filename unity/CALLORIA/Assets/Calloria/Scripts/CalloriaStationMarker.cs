using UnityEngine;

public sealed class CalloriaStationMarker : MonoBehaviour
{
    [Min(1)] public int stationId = 1;
    public string stationLabel = "Agent workstation";
    public float interactionRadius = 3.2f;

    public void Interact()
    {
        CalloriaBridge.EmitStationSelected(stationId, stationLabel);
    }
}
