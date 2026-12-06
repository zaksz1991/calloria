using UnityEngine;
using UnityEngine.InputSystem;

public sealed class CalloriaPlayerController : MonoBehaviour
{
    private CharacterController character;
    private Transform cameraTransform;
    private CalloriaStationMarker nearbyStation;
    private CalloriaOrientationMission orientationMission;
    private CalloriaInboundPractice inboundPractice;
    private CalloriaOutboundPractice outboundPractice;
    private CalloriaDigitalSupportPractice digitalSupportPractice;
    private CalloriaVoiceRoleplay voiceRoleplay;
    private CalloriaQaCalibrationPractice qaCalibrationPractice;
    private CalloriaSupervisorEscalationPractice supervisorEscalationPractice;
    private CalloriaWorkforcePlanningPractice workforcePlanningPractice;
    private CalloriaStationMarker[] stationMarkers = System.Array.Empty<CalloriaStationMarker>();
    private Vector3 velocity;
    private float yaw;
    private float pitch = 8f;
    private Vector2 touchMove;
    private int moveFinger = -1;
    private int lookFinger = -1;
    private int sprintFinger = -1;
    private bool touchSprinting;
    private Vector2 moveOrigin;
    private Vector2 movePosition;
    private bool moveActive;
    private string playerName = "Applicant";
    private string playerRole = "Candidate";
    private bool hired;
    private int level = 1;
    private float nextStationScan;
    private float walkSpeed = 4.1f;
    private float runSpeed = 6.2f;

    public void Initialise(CharacterController controller, Transform cameraTarget)
    {
        character = controller;
        cameraTransform = cameraTarget;
        stationMarkers = FindObjectsByType<CalloriaStationMarker>(FindObjectsSortMode.None);
        orientationMission = GetComponent<CalloriaOrientationMission>();
        if (orientationMission == null) orientationMission = gameObject.AddComponent<CalloriaOrientationMission>();
        inboundPractice = GetComponent<CalloriaInboundPractice>();
        if (inboundPractice == null) inboundPractice = gameObject.AddComponent<CalloriaInboundPractice>();
        outboundPractice = GetComponent<CalloriaOutboundPractice>();
        if (outboundPractice == null) outboundPractice = gameObject.AddComponent<CalloriaOutboundPractice>();
        digitalSupportPractice = GetComponent<CalloriaDigitalSupportPractice>();
        if (digitalSupportPractice == null) digitalSupportPractice = gameObject.AddComponent<CalloriaDigitalSupportPractice>();
        voiceRoleplay = GetComponent<CalloriaVoiceRoleplay>();
        if (voiceRoleplay == null) voiceRoleplay = gameObject.AddComponent<CalloriaVoiceRoleplay>();
        qaCalibrationPractice = GetComponent<CalloriaQaCalibrationPractice>();
        if (qaCalibrationPractice == null) qaCalibrationPractice = gameObject.AddComponent<CalloriaQaCalibrationPractice>();
        supervisorEscalationPractice = GetComponent<CalloriaSupervisorEscalationPractice>();
        if (supervisorEscalationPractice == null) supervisorEscalationPractice = gameObject.AddComponent<CalloriaSupervisorEscalationPractice>();
        workforcePlanningPractice = GetComponent<CalloriaWorkforcePlanningPractice>();
        if (workforcePlanningPractice == null) workforcePlanningPractice = gameObject.AddComponent<CalloriaWorkforcePlanningPractice>();
    }

    public void SetContext(string name, string role, bool isHired, int playerLevel)
    {
        playerName = string.IsNullOrWhiteSpace(name) ? "Applicant" : name;
        playerRole = string.IsNullOrWhiteSpace(role) ? "Candidate" : role;
        hired = isHired;
        level = Mathf.Clamp(playerLevel, 1, 99);
        orientationMission?.SetPlayerContext(hired, transform);
    }

    private void Update()
    {
        if (character == null || Time.timeScale <= 0f) return;
        if ((inboundPractice != null && inboundPractice.IsActive) || (outboundPractice != null && outboundPractice.IsActive) || (digitalSupportPractice != null && digitalSupportPractice.IsActive) || (voiceRoleplay != null && voiceRoleplay.IsActive) || (qaCalibrationPractice != null && qaCalibrationPractice.IsActive) || (supervisorEscalationPractice != null && supervisorEscalationPractice.IsActive) || (workforcePlanningPractice != null && workforcePlanningPractice.IsActive))
        {
            touchMove = Vector2.zero;
            touchSprinting = false;
            moveActive = false;
            return;
        }
        UpdateInputSystemDevices();
        ScanStations();
        MovePlayer();

        var keyboard = Keyboard.current;
        if (keyboard != null && keyboard.eKey.wasPressedThisFrame && nearbyStation != null) Interact();
        if (keyboard != null && keyboard.escapeKey.wasPressedThisFrame)
        {
            Cursor.lockState = CursorLockMode.None;
            Cursor.visible = true;
        }
    }

    private void UpdateInputSystemDevices()
    {
        touchMove = Vector2.zero;
        touchSprinting = false;
        UpdateTouchInput();
        UpdateKeyboardInput();
        UpdateMouseInput();
    }

    private void UpdateTouchInput()
    {
        var touchscreen = Touchscreen.current;
        if (touchscreen == null) return;

        var touches = touchscreen.touches;
        for (var index = 0; index < touches.Count; index++)
        {
            var touch = touches[index];
            var phase = touch.phase.ReadValue();
            var fingerId = touch.touchId.ReadValue();
            var position = touch.position.ReadValue();

            if (phase == UnityEngine.InputSystem.TouchPhase.Began)
            {
                if (IsInteractTouch(position))
                {
                    if (nearbyStation != null) Interact();
                    continue;
                }
                if (IsSprintTouch(position))
                {
                    sprintFinger = fingerId;
                    touchSprinting = true;
                    continue;
                }

                if (position.x < Screen.width * 0.48f && position.y < Screen.height * 0.68f)
                {
                    moveFinger = fingerId;
                    moveOrigin = position;
                    movePosition = position;
                    moveActive = true;
                }
                else
                {
                    lookFinger = fingerId;
                }
            }

            if (fingerId == moveFinger)
            {
                if (phase == UnityEngine.InputSystem.TouchPhase.Ended || phase == UnityEngine.InputSystem.TouchPhase.Canceled)
                {
                    moveFinger = -1;
                    touchMove = Vector2.zero;
                    moveActive = false;
                }
                else
                {
                    movePosition = position;
                    touchMove = Vector2.ClampMagnitude((position - moveOrigin) / 78f, 1f);
                }
            }

            if (fingerId == sprintFinger)
            {
                if (phase == UnityEngine.InputSystem.TouchPhase.Ended || phase == UnityEngine.InputSystem.TouchPhase.Canceled)
                {
                    sprintFinger = -1;
                    touchSprinting = false;
                }
                else
                {
                    touchSprinting = true;
                }
            }

            if (fingerId == lookFinger)
            {
                if (phase == UnityEngine.InputSystem.TouchPhase.Moved)
                {
                    var delta = touch.delta.ReadValue();
                    ApplyLook(delta.x * 0.12f, -delta.y * 0.10f);
                }
                if (phase == UnityEngine.InputSystem.TouchPhase.Ended || phase == UnityEngine.InputSystem.TouchPhase.Canceled)
                {
                    lookFinger = -1;
                }
            }
        }
    }

    private static bool IsInteractTouch(Vector2 position)
    {
        var actionWidth = Mathf.Clamp(Screen.width * 0.42f, 150f, 230f);
        var useHeight = Mathf.Clamp(Screen.height * 0.12f, 72f, 110f);
        return position.x >= Screen.width - actionWidth && position.y <= useHeight;
    }

    private static bool IsSprintTouch(Vector2 position)
    {
        var actionWidth = Mathf.Clamp(Screen.width * 0.42f, 150f, 230f);
        var runStart = Mathf.Clamp(Screen.height * 0.135f, 112f, 128f);
        var runEnd = Mathf.Clamp(Screen.height * 0.22f, 170f, 205f);
        return position.x >= Screen.width - actionWidth && position.y > runStart && position.y <= runEnd;
    }

    private void UpdateKeyboardInput()
    {
        var keyboard = Keyboard.current;
        if (keyboard == null) return;

        var horizontal = ((keyboard.dKey.isPressed || keyboard.rightArrowKey.isPressed) ? 1f : 0f)
                       - ((keyboard.aKey.isPressed || keyboard.leftArrowKey.isPressed) ? 1f : 0f);
        var vertical = ((keyboard.wKey.isPressed || keyboard.upArrowKey.isPressed) ? 1f : 0f)
                     - ((keyboard.sKey.isPressed || keyboard.downArrowKey.isPressed) ? 1f : 0f);
        var keyboardMove = new Vector2(horizontal, vertical);
        if (keyboardMove.sqrMagnitude > 0f) touchMove = Vector2.ClampMagnitude(keyboardMove, 1f);
    }

    private void UpdateMouseInput()
    {
        var mouse = Mouse.current;
        if (mouse == null) return;

        // Request pointer lock only from the player's explicit right-click gesture.
        if (mouse.rightButton.wasPressedThisFrame)
        {
            Cursor.lockState = CursorLockMode.Locked;
            Cursor.visible = false;
        }
        if (mouse.rightButton.wasReleasedThisFrame)
        {
            Cursor.lockState = CursorLockMode.None;
            Cursor.visible = true;
        }
        if (!mouse.rightButton.isPressed) return;
        var delta = mouse.delta.ReadValue();
        ApplyLook(delta.x * 0.10f, -delta.y * 0.09f);
    }

    private void ApplyLook(float x, float y)
    {
        yaw += x;
        pitch = Mathf.Clamp(pitch + y, -22f, 35f);
    }

    private void MovePlayer()
    {
        transform.rotation = Quaternion.Euler(0f, yaw, 0f);
        if (cameraTransform != null) cameraTransform.localRotation = Quaternion.Euler(pitch, 0f, 0f);

        var input = Vector2.ClampMagnitude(touchMove, 1f);
        var local = new Vector3(input.x, 0f, input.y);
        var keyboard = Keyboard.current;
        var sprinting = touchSprinting || (keyboard != null && (keyboard.leftShiftKey.isPressed || keyboard.rightShiftKey.isPressed));
        var speed = sprinting ? runSpeed : walkSpeed;
        var horizontal = transform.TransformDirection(local) * speed;
        if (character.isGrounded && velocity.y < 0f) velocity.y = -1.2f;
        velocity.y += Physics.gravity.y * Time.deltaTime;
        character.Move((horizontal + velocity) * Time.deltaTime);
    }

    private void ScanStations()
    {
        if (Time.time < nextStationScan) return;
        nextStationScan = Time.time + 0.20f;
        nearbyStation = null;
        var bestDistanceSquared = float.MaxValue;

        for (var index = 0; index < stationMarkers.Length; index++)
        {
            var station = stationMarkers[index];
            if (station == null) continue;
            var distanceSquared = (transform.position - station.transform.position).sqrMagnitude;
            var radiusSquared = station.interactionRadius * station.interactionRadius;
            if (distanceSquared <= radiusSquared && distanceSquared < bestDistanceSquared)
            {
                nearbyStation = station;
                bestDistanceSquared = distanceSquared;
            }
        }
    }

    private void Interact()
    {
        if (nearbyStation == null) return;
        if (!hired && nearbyStation.stationId > 2)
        {
            // CALLORIA's existing recruitment and employment state remains authoritative.
            CalloriaBridge.EmitStationSelected(1, "Recruitment access required · " + nearbyStation.stationLabel);
            return;
        }
        orientationMission?.RecordStationInteraction(nearbyStation);
        if (nearbyStation.stationId == 3 && inboundPractice != null)
        {
            inboundPractice.StartPractice();
        }
        else if (nearbyStation.stationId == 4 && outboundPractice != null)
        {
            outboundPractice.StartPractice();
        }
        else if (nearbyStation.stationId == 5 && digitalSupportPractice != null)
        {
            digitalSupportPractice.StartPractice();
        }
        else if (nearbyStation.stationId == 12 && voiceRoleplay != null)
        {
            voiceRoleplay.StartPractice();
            return;
        }
        else if (nearbyStation.stationId == 7 && qaCalibrationPractice != null)
        {
            qaCalibrationPractice.StartPractice();
            return;
        }
        else if (nearbyStation.stationId == 6 && supervisorEscalationPractice != null)
        {
            supervisorEscalationPractice.StartPractice();
            return;
        }
        else if (nearbyStation.stationId == 8 && workforcePlanningPractice != null)
        {
            workforcePlanningPractice.StartPractice();
            return;
        }
        nearbyStation.Interact();
    }

    private bool HasTouchInput => Touchscreen.current != null || Application.isMobilePlatform;

    private void OnGUI()
    {
        if (Time.timeScale <= 0f) return;
        var scale = Mathf.Clamp(Screen.width / 1440f, 0.72f, 1.18f);
        if (inboundPractice != null && inboundPractice.IsActive)
        {
            inboundPractice.DrawOverlay(scale);
            return;
        }
        if (outboundPractice != null && outboundPractice.IsActive)
        {
            outboundPractice.DrawOverlay(scale);
            return;
        }
        if (digitalSupportPractice != null && digitalSupportPractice.IsActive)
        {
            digitalSupportPractice.DrawOverlay(scale);
            return;
        }
        if (voiceRoleplay != null && voiceRoleplay.IsActive)
        {
            voiceRoleplay.DrawOverlay(scale);
            return;
        }
        if (qaCalibrationPractice != null && qaCalibrationPractice.IsActive)
        {
            qaCalibrationPractice.DrawOverlay(scale);
            return;
        }
        if (supervisorEscalationPractice != null && supervisorEscalationPractice.IsActive)
        {
            supervisorEscalationPractice.DrawOverlay(scale);
            return;
        }
        if (workforcePlanningPractice != null && workforcePlanningPractice.IsActive)
        {
            workforcePlanningPractice.DrawOverlay(scale);
            return;
        }
        var panel = new Rect(18f * scale, 18f * scale, 310f * scale, 76f * scale);
        GUI.Box(panel, "CALLORIA  ·  " + playerRole.ToUpperInvariant() + "  ·  LEVEL " + level);
        GUI.Label(new Rect(panel.x + 12f * scale, panel.y + 31f * scale, panel.width - 24f * scale, 32f * scale), playerName);

        if (HasTouchInput)
        {
            if (moveActive)
            {
                var origin = new Vector2(moveOrigin.x, Screen.height - moveOrigin.y);
                var current = new Vector2(movePosition.x, Screen.height - movePosition.y);
                GUI.Box(new Rect(origin.x - 56f * scale, origin.y - 56f * scale, 112f * scale, 112f * scale), "");
                GUI.Box(new Rect(current.x - 23f * scale, current.y - 23f * scale, 46f * scale, 46f * scale), "●");
            }
            else
            {
                GUI.Box(new Rect(22f * scale, Screen.height - 154f * scale, 126f * scale, 126f * scale), "DRAG TO MOVE");
            }

            GUI.Box(new Rect(Screen.width - 220f * scale, Screen.height - 180f * scale, 200f * scale, 60f * scale), "HOLD TO RUN");
            if (nearbyStation != null)
            {
                var hint = new Rect(Screen.width * 0.5f - 160f * scale, Screen.height - 112f * scale, 320f * scale, 64f * scale);
                GUI.Box(hint, "NEARBY WORKSTATION\n" + nearbyStation.stationLabel);
                GUI.Box(new Rect(Screen.width - 220f * scale, Screen.height - 98f * scale, 200f * scale, 68f * scale), "TAP HERE TO\nUSE WORKSTATION");
            }
            else
            {
                GUI.Label(new Rect(Screen.width * 0.5f - 190f * scale, Screen.height - 62f * scale, 380f * scale, 42f * scale), "LEFT SIDE: MOVE  ·  RIGHT SIDE: LOOK");
            }
        }
        else if (nearbyStation != null)
        {
            var hintWidth = 320f * scale;
            var hint = new Rect(Screen.width * 0.5f - hintWidth * 0.5f, Screen.height - 112f * scale, hintWidth, 74f * scale);
            GUI.Box(hint, "NEARBY WORKSTATION\n" + nearbyStation.stationLabel);
            GUI.Box(new Rect(Screen.width * 0.5f - 115f * scale, Screen.height - 70f * scale, 230f * scale, 52f * scale), "PRESS E · USE WORKSTATION");
        }
        else
        {
            GUI.Label(new Rect(Screen.width * 0.5f - 220f * scale, Screen.height - 62f * scale, 440f * scale, 42f * scale), "WASD / ARROWS: MOVE  ·  RIGHT MOUSE: LOOK  ·  SHIFT: RUN");
        }

        GUI.Label(new Rect(Screen.width - 300f * scale, 20f * scale, 280f * scale, 30f * scale), "SIMULATED OPERATIONS · NO LIVE CALLS");
        orientationMission?.DrawOverlay(scale);
    }
}
