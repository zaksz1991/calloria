using UnityEngine;

public sealed class CalloriaNpcIdle : MonoBehaviour
{
    private Vector3 startPosition;
    private Quaternion startRotation;
    private float phase;

    private void Start()
    {
        startPosition = transform.localPosition;
        startRotation = transform.localRotation;
        phase = Random.Range(0f, 6.28f);
    }

    private void Update()
    {
        if (Time.timeScale <= 0f) return;
        var t = Time.time + phase;
        transform.localPosition = startPosition + Vector3.up * (Mathf.Sin(t * 1.3f) * 0.018f);
        transform.localRotation = startRotation * Quaternion.Euler(0f, Mathf.Sin(t * 0.45f) * 2.5f, 0f);
    }
}
