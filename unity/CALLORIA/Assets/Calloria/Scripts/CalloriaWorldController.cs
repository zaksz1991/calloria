using System.Collections.Generic;
using UnityEngine;

public sealed class CalloriaWorldController : MonoBehaviour
{
    private readonly List<Material> ownedMaterials = new List<Material>();
    private CalloriaPlayerController playerController;
    private string playerName = "Applicant";
    private string playerRole = "Candidate";
    private bool playerHired;
    private int playerLevel = 1;

    private Material floorMaterial;
    private Material wallMaterial;
    private Material navyMaterial;
    private Material deskMaterial;
    private Material screenMaterial;
    private Material chairMaterial;
    private Material glassMaterial;
    private Material greenMaterial;
    private Material goldMaterial;
    private Material skinMaterial;
    private Material uniformMaterial;
    private Material accentMaterial;

    private void Start()
    {
        CreateMaterials();
        BuildEnvironment();
        BuildDepartments();
        BuildStaff();
        BuildPlayer();
        BuildLighting();
        CalloriaBridge.EmitWorldReady();
    }

    public void SetPlayerContext(string name, string role, bool hired, int level)
    {
        playerName = string.IsNullOrWhiteSpace(name) ? "Applicant" : name.Trim().Substring(0, Mathf.Min(name.Trim().Length, 60));
        playerRole = string.IsNullOrWhiteSpace(role) ? "Candidate" : role.Trim().Substring(0, Mathf.Min(role.Trim().Length, 40));
        playerHired = hired;
        playerLevel = Mathf.Clamp(level, 1, 99);
        if (playerController != null) playerController.SetContext(playerName, playerRole, playerHired, playerLevel);
    }

    private Material MakeMaterial(string name, Color color, float metallic = 0f, float smoothness = 0.25f)
    {
        var shader = Shader.Find("Universal Render Pipeline/Lit") ?? Shader.Find("Standard") ?? Shader.Find("Diffuse") ?? Shader.Find("Unlit/Color");
        if (shader == null) throw new System.InvalidOperationException("CALLORIA could not locate a supported Unity rendering shader.");
        var material = new Material(shader) { name = name, color = color };
        if (material.HasProperty("_Metallic")) material.SetFloat("_Metallic", metallic);
        if (material.HasProperty("_Smoothness")) material.SetFloat("_Smoothness", smoothness);
        ownedMaterials.Add(material);
        return material;
    }

    private void CreateMaterials()
    {
        floorMaterial = MakeMaterial("CALLORIA · graphite floor", new Color(0.16f, 0.21f, 0.25f));
        wallMaterial = MakeMaterial("CALLORIA · warm wall", new Color(0.74f, 0.77f, 0.77f));
        navyMaterial = MakeMaterial("CALLORIA · navy", new Color(0.035f, 0.10f, 0.16f), 0.2f);
        deskMaterial = MakeMaterial("CALLORIA · desk wood", new Color(0.31f, 0.22f, 0.16f));
        screenMaterial = MakeMaterial("CALLORIA · monitor glass", new Color(0.07f, 0.62f, 0.75f), 0.1f, 0.7f);
        chairMaterial = MakeMaterial("CALLORIA · chair fabric", new Color(0.07f, 0.19f, 0.27f));
        glassMaterial = MakeMaterial("CALLORIA · partition", new Color(0.27f, 0.54f, 0.60f), 0.05f, 0.65f);
        greenMaterial = MakeMaterial("CALLORIA · indoor plants", new Color(0.12f, 0.39f, 0.25f));
        goldMaterial = MakeMaterial("CALLORIA · brass", new Color(0.72f, 0.48f, 0.20f), 0.55f, 0.55f);
        skinMaterial = MakeMaterial("CALLORIA · staff skin", new Color(0.65f, 0.43f, 0.31f));
        uniformMaterial = MakeMaterial("CALLORIA · staff uniform", new Color(0.08f, 0.25f, 0.34f));
        accentMaterial = MakeMaterial("CALLORIA · cyan accents", new Color(0.12f, 0.73f, 0.82f), 0.25f, 0.6f);
    }

    private GameObject Primitive(PrimitiveType type, string name, Vector3 position, Vector3 scale, Material material, Transform parent = null, bool collider = true)
    {
        var item = GameObject.CreatePrimitive(type);
        item.name = name;
        item.transform.SetParent(parent != null ? parent : transform, false);
        item.transform.position = position;
        item.transform.localScale = scale;
        if (material != null) item.GetComponent<Renderer>().sharedMaterial = material;
        if (!collider)
        {
            var ownCollider = item.GetComponent<Collider>();
            if (ownCollider != null) Destroy(ownCollider);
        }
        return item;
    }

    private void BuildEnvironment()
    {
        Primitive(PrimitiveType.Cube, "Office floor", new Vector3(0f, -0.25f, 0f), new Vector3(76f, 0.5f, 58f), floorMaterial);
        Primitive(PrimitiveType.Cube, "North wall", new Vector3(0f, 2.4f, 29f), new Vector3(76f, 5f, 0.45f), wallMaterial);
        Primitive(PrimitiveType.Cube, "South wall", new Vector3(0f, 2.4f, -29f), new Vector3(76f, 5f, 0.45f), wallMaterial);
        Primitive(PrimitiveType.Cube, "East wall", new Vector3(38f, 2.4f, 0f), new Vector3(0.45f, 5f, 58f), wallMaterial);
        Primitive(PrimitiveType.Cube, "West wall", new Vector3(-38f, 2.4f, 0f), new Vector3(0.45f, 5f, 58f), wallMaterial);
        Primitive(PrimitiveType.Cube, "Reception feature wall", new Vector3(0f, 2.0f, -27.8f), new Vector3(23f, 4f, 0.22f), navyMaterial, null, false);
        CreateText("CALLORIA", new Vector3(0f, 3.0f, -27.55f), 2.4f, goldMaterial);
        CreateText("RUFFNECK ENTERTAINMENT · CUSTOMER OPERATIONS", new Vector3(0f, 1.95f, -27.5f), 0.48f, accentMaterial);

        // Glass dividers create readable training, service and leadership zones.
        Primitive(PrimitiveType.Cube, "Training glass divider", new Vector3(-10f, 1.5f, 1f), new Vector3(0.18f, 3f, 18f), glassMaterial, null, false);
        Primitive(PrimitiveType.Cube, "Operations glass divider", new Vector3(10f, 1.5f, 1f), new Vector3(0.18f, 3f, 18f), glassMaterial, null, false);
        Primitive(PrimitiveType.Cube, "North pod divider", new Vector3(0f, 1.5f, 15f), new Vector3(55f, 3f, 0.18f), glassMaterial, null, false);

        for (int i = -3; i <= 3; i++)
        {
            Primitive(PrimitiveType.Cube, "Ceiling light strip", new Vector3(i * 10f, 4.8f, 0f), new Vector3(0.18f, 0.05f, 32f), accentMaterial, null, false);
        }
        CreatePlant(new Vector3(-33f, 0f, -23f));
        CreatePlant(new Vector3(33f, 0f, -23f));
        CreatePlant(new Vector3(-33f, 0f, 24f));
        CreatePlant(new Vector3(33f, 0f, 24f));
        CreatePlant(new Vector3(-8f, 0f, 25f));
        CreatePlant(new Vector3(8f, 0f, 25f));
    }

    private void BuildDepartments()
    {
        BuildStation(1, "Reception & recruitment", new Vector3(0f, 0f, -20f), 3);
        BuildStation(2, "Training & OJT", new Vector3(-25f, 0f, -5f), 4);
        BuildStation(3, "Inbound customer care", new Vector3(-8f, 0f, -5f), 5);
        BuildStation(4, "Outbound campaigns", new Vector3(9f, 0f, -5f), 6);
        BuildStation(5, "Digital support", new Vector3(26f, 0f, -5f), 7);
        BuildStation(6, "Supervisor command", new Vector3(-25f, 0f, 15f), 8);
        BuildStation(7, "Quality assurance", new Vector3(-8f, 0f, 15f), 9);
        BuildStation(8, "Workforce & career", new Vector3(9f, 0f, 15f), 10);
        BuildStation(9, "Knowledge & service guide", new Vector3(26f, 0f, 15f), 11);
        BuildStation(10, "Customer insight lab", new Vector3(-18f, 0f, 24f), 12);
        BuildStation(11, "RuffNeck platform support", new Vector3(18f, 0f, 24f), 13);
        BuildStation(12, "Voice roleplay booth", new Vector3(0f, 0f, 24f), 14);
    }

    private void BuildStation(int id, string label, Vector3 centre, int seed)
    {
        var sign = Primitive(PrimitiveType.Cube, label + " sign", centre + new Vector3(0f, 2.2f, -3.0f), new Vector3(7.0f, 0.6f, 0.18f), navyMaterial, null, false);
        sign.transform.rotation = Quaternion.identity;
        CreateText(label.ToUpperInvariant(), centre + new Vector3(0f, 2.1f, -2.88f), 0.32f, accentMaterial);
        for (int row = 0; row < 2; row++)
        {
            for (int col = 0; col < 2; col++)
            {
                var x = centre.x + (col == 0 ? -1.8f : 1.8f);
                var z = centre.z + (row == 0 ? -0.1f : 2.7f);
                BuildDesk(new Vector3(x, 0f, z), id * 10 + row * 2 + col);
            }
        }
        var markerObject = new GameObject("Station marker · " + label);
        markerObject.transform.position = centre + new Vector3(0f, 0.7f, -0.6f);
        markerObject.transform.SetParent(transform, true);
        var marker = markerObject.AddComponent<CalloriaStationMarker>();
        marker.stationId = id;
        marker.stationLabel = label;
        marker.interactionRadius = 3.2f;
        var beacon = Primitive(PrimitiveType.Cylinder, "Interaction beacon", centre + new Vector3(0f, 0.08f, -0.6f), new Vector3(0.72f, 0.05f, 0.72f), goldMaterial, null, false);
        beacon.name = "Station interaction point " + id;
    }

    private void BuildDesk(Vector3 position, int number)
    {
        Primitive(PrimitiveType.Cube, "Agent worktop " + number, position + new Vector3(0f, 0.82f, 0f), new Vector3(2.4f, 0.16f, 1.05f), deskMaterial);
        Primitive(PrimitiveType.Cube, "Desk support " + number, position + new Vector3(0f, 0.40f, 0f), new Vector3(0.12f, 0.78f, 0.12f), navyMaterial);
        Primitive(PrimitiveType.Cube, "Monitor " + number, position + new Vector3(0f, 1.42f, 0.32f), new Vector3(0.92f, 0.62f, 0.09f), navyMaterial, null, false);
        Primitive(PrimitiveType.Cube, "Monitor display " + number, position + new Vector3(0f, 1.43f, 0.265f), new Vector3(0.82f, 0.49f, 0.02f), screenMaterial, null, false);
        Primitive(PrimitiveType.Cube, "Keyboard " + number, position + new Vector3(0f, 0.94f, -0.18f), new Vector3(0.76f, 0.045f, 0.26f), chairMaterial, null, false);
        Primitive(PrimitiveType.Cube, "Chair back " + number, position + new Vector3(0f, 0.92f, -1.08f), new Vector3(0.72f, 1.05f, 0.16f), chairMaterial, null, false);
        Primitive(PrimitiveType.Cylinder, "Chair base " + number, position + new Vector3(0f, 0.27f, -1.08f), new Vector3(0.58f, 0.08f, 0.58f), goldMaterial, null, false);
    }

    private void BuildStaff()
    {
        var positions = new[]
        {
            new Vector3(-3.3f, 0f, 8.5f), new Vector3(0.4f, 0f, 8.5f), new Vector3(3.3f, 0f, 8.5f),
            new Vector3(20f, 0f, 9.0f), new Vector3(-21f, 0f, 21f), new Vector3(21f, 0f, 21f),
            new Vector3(-22f, 0f, -3f), new Vector3(0f, 0f, 24f), new Vector3(7f, 0f, -18f)
        };
        for (int i = 0; i < positions.Length; i++) BuildStaffAvatar(positions[i], i);
    }

    private void BuildStaffAvatar(Vector3 position, int index)
    {
        var person = new GameObject("CALLORIA staff avatar " + (index + 1));
        person.transform.SetParent(transform, false);
        person.transform.position = position;
        var body = Primitive(PrimitiveType.Capsule, "Staff torso", position + new Vector3(0f, 0.95f, 0f), new Vector3(0.48f, 0.68f, 0.36f), index % 3 == 0 ? accentMaterial : uniformMaterial, person.transform, false);
        body.transform.localPosition = new Vector3(0f, 0.95f, 0f);
        var head = Primitive(PrimitiveType.Sphere, "Staff head", position + new Vector3(0f, 1.92f, 0f), new Vector3(0.36f, 0.40f, 0.36f), skinMaterial, person.transform, false);
        head.transform.localPosition = new Vector3(0f, 1.92f, 0f);
        var badge = Primitive(PrimitiveType.Cube, "Staff ID badge", position + new Vector3(0.14f, 1.18f, 0.19f), new Vector3(0.12f, 0.16f, 0.025f), goldMaterial, person.transform, false);
        badge.transform.localPosition = new Vector3(0.14f, 1.18f, 0.19f);
        person.AddComponent<CalloriaNpcIdle>();
    }

    private void BuildPlayer()
    {
        var player = new GameObject("CALLORIA player avatar");
        player.transform.SetParent(transform, false);
        player.transform.position = new Vector3(0f, 0.1f, -25f);
        var controller = player.AddComponent<CharacterController>();
        controller.height = 1.8f;
        controller.radius = 0.34f;
        controller.center = new Vector3(0f, 0.9f, 0f);
        var body = Primitive(PrimitiveType.Capsule, "Player uniform", player.transform.position + new Vector3(0f, 0.95f, 0f), new Vector3(0.48f, 0.68f, 0.36f), accentMaterial, player.transform, false);
        body.transform.localPosition = new Vector3(0f, 0.95f, 0f);
        var head = Primitive(PrimitiveType.Sphere, "Player head", player.transform.position + new Vector3(0f, 1.91f, 0f), new Vector3(0.36f, 0.40f, 0.36f), skinMaterial, player.transform, false);
        head.transform.localPosition = new Vector3(0f, 1.91f, 0f);
        var cameraObject = new GameObject("CALLORIA third-person camera");
        cameraObject.tag = "MainCamera";
        cameraObject.transform.SetParent(player.transform, false);
        cameraObject.transform.localPosition = new Vector3(0f, 1.55f, -4.6f);
        cameraObject.transform.localRotation = Quaternion.Euler(8f, 0f, 0f);
        var camera = cameraObject.AddComponent<Camera>();
        camera.fieldOfView = 66f;
        camera.nearClipPlane = 0.1f;
        camera.farClipPlane = 140f;
        camera.backgroundColor = new Color(0.035f, 0.07f, 0.10f);
        cameraObject.AddComponent<AudioListener>();
        playerController = player.AddComponent<CalloriaPlayerController>();
        playerController.Initialise(controller, cameraObject.transform);
        playerController.SetContext(playerName, playerRole, playerHired, playerLevel);
    }

    private void BuildLighting()
    {
        RenderSettings.ambientMode = UnityEngine.Rendering.AmbientMode.Trilight;
        RenderSettings.ambientSkyColor = new Color(0.48f, 0.58f, 0.66f);
        RenderSettings.ambientEquatorColor = new Color(0.30f, 0.36f, 0.39f);
        RenderSettings.ambientGroundColor = new Color(0.12f, 0.16f, 0.18f);
        var sunObject = new GameObject("CALLORIA overhead lighting");
        sunObject.transform.SetParent(transform, false);
        var sun = sunObject.AddComponent<Light>();
        sun.type = LightType.Directional;
        sun.intensity = 1.1f;
        sun.color = new Color(1f, 0.94f, 0.82f);
        sun.transform.rotation = Quaternion.Euler(45f, -28f, 0f);
        sun.shadows = LightShadows.Soft;
        var fillObject = new GameObject("CALLORIA cyan fill");
        fillObject.transform.SetParent(transform, false);
        var fill = fillObject.AddComponent<Light>();
        fill.type = LightType.Point;
        fill.range = 24f;
        fill.intensity = 1.25f;
        fill.color = new Color(0.15f, 0.58f, 0.75f);
        fill.transform.position = new Vector3(0f, 4.4f, 8f);
    }

    private void CreatePlant(Vector3 position)
    {
        Primitive(PrimitiveType.Cylinder, "Planter pot", position + new Vector3(0f, 0.35f, 0f), new Vector3(0.72f, 0.35f, 0.72f), deskMaterial, null, false);
        for (int i = 0; i < 5; i++)
        {
            var angle = i * 72f * Mathf.Deg2Rad;
            var offset = new Vector3(Mathf.Cos(angle) * 0.30f, 1.05f + (i % 2) * 0.16f, Mathf.Sin(angle) * 0.30f);
            var leaf = Primitive(PrimitiveType.Sphere, "Planter foliage", position + offset, new Vector3(0.45f, 0.85f, 0.38f), greenMaterial, null, false);
            leaf.transform.rotation = Quaternion.Euler(0f, i * 34f, 18f);
        }
    }

    private void CreateText(string value, Vector3 position, float size, Material material)
    {
        var label = new GameObject("CALLORIA signage · " + value);
        label.transform.SetParent(transform, false);
        label.transform.position = position;
        var text = label.AddComponent<TextMesh>();
        text.text = value;
        text.fontSize = 64;
        text.characterSize = size / 64f;
        text.anchor = TextAnchor.MiddleCenter;
        text.alignment = TextAlignment.Center;
        text.color = material != null ? material.color : Color.white;
        label.transform.rotation = Quaternion.identity;
    }

    private void OnDestroy()
    {
        foreach (var material in ownedMaterials)
        {
            if (material != null) Destroy(material);
        }
    }
}
