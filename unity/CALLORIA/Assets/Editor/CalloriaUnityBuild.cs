#if UNITY_EDITOR
using System;
using System.IO;
using UnityEditor;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;

public static class CalloriaUnityBuild
{
    private const string ScenePath = "Assets/Scenes/CalloriaBootstrap.unity";
    private const string PlayerFolderName = "CALLORIA";
    private const string ProductVersion = "8.20.26";

    [MenuItem("CALLORIA/Build/Build Web Player for Vercel")]
    public static void BuildWebPlayer()
    {
        RequirePinnedEditor();
        EnsureBootstrapScene();
        var projectRoot = Directory.GetParent(Application.dataPath).FullName;
        var repositoryRoot = Directory.GetParent(Directory.GetParent(projectRoot).FullName).FullName;
        var outputRoot = Path.Combine(repositoryRoot, "public", "unity", "calloria");
        var playerRoot = Path.Combine(outputRoot, PlayerFolderName);
        Directory.CreateDirectory(outputRoot);

        if (!EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.WebGL, BuildTarget.WebGL))
        {
            throw new Exception("Unity could not switch to WebGL. Install Web Build Support for this Editor version and retry.");
        }
        ConfigureProductSettings();
        PlayerSettings.defaultWebScreenWidth = 1440;
        PlayerSettings.defaultWebScreenHeight = 900;
        PlayerSettings.runInBackground = true;
        PlayerSettings.WebGL.compressionFormat = WebGLCompressionFormat.Disabled;
        PlayerSettings.WebGL.dataCaching = true;
        PlayerSettings.WebGL.exceptionSupport = WebGLExceptionSupport.ExplicitlyThrownExceptionsOnly;

        var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
        {
            scenes = new[] { ScenePath },
            locationPathName = playerRoot,
            target = BuildTarget.WebGL,
            options = BuildOptions.None
        });
        if (report.summary.result != BuildResult.Succeeded)
        {
            throw new Exception("CALLORIA Unity Web build failed: " + report.summary.result + ". Check the Unity Console for the first error.");
        }

        var buildRoot = Path.Combine(playerRoot, "Build");
        var expectedFiles = new[]
        {
            PlayerFolderName + ".loader.js",
            PlayerFolderName + ".data",
            PlayerFolderName + ".framework.js",
            PlayerFolderName + ".wasm"
        };
        foreach (var file in expectedFiles)
        {
            if (!File.Exists(Path.Combine(buildRoot, file)))
            {
                throw new Exception("Unity Web build completed but expected player file is missing: " + Path.Combine(buildRoot, file));
            }
        }

        var config = new CalloriaUnityWebConfig
        {
            schemaVersion = 1,
            unityVersion = Application.unityVersion,
            buildTarget = "WebGL",
            loaderUrl = "/unity/calloria/CALLORIA/Build/CALLORIA.loader.js",
            dataUrl = "/unity/calloria/CALLORIA/Build/CALLORIA.data",
            frameworkUrl = "/unity/calloria/CALLORIA/Build/CALLORIA.framework.js",
            codeUrl = "/unity/calloria/CALLORIA/Build/CALLORIA.wasm",
            streamingAssetsUrl = "/unity/calloria/CALLORIA/StreamingAssets",
            companyName = "RuffNeck Entertainment",
            productName = "CALLORIA",
            productVersion = ProductVersion,
            compression = "disabled"
        };
        File.WriteAllText(Path.Combine(outputRoot, "calloria-unity-config.json"), JsonUtility.ToJson(config, true));
        AssetDatabase.Refresh();
        EditorUtility.DisplayDialog(
            "CALLORIA Unity 6 build complete",
            "The Unity Web player and integration manifest were written to:\n\n" + outputRoot + "\n\nCommit the generated public/unity/calloria folder with the CALLORIA web source.",
            "Close");
    }

    [MenuItem("CALLORIA/Build/Build Android APK")]
    public static void BuildAndroidApk()
    {
        RequirePinnedEditor();
        EnsureBootstrapScene();
        var projectRoot = Directory.GetParent(Application.dataPath).FullName;
        var repositoryRoot = Directory.GetParent(Directory.GetParent(projectRoot).FullName).FullName;
        var outputRoot = Path.Combine(repositoryRoot, "releases", "android");
        Directory.CreateDirectory(outputRoot);
        if (!EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android, BuildTarget.Android))
        {
            throw new Exception("Unity could not switch to Android. Install Android Build Support and retry.");
        }
        ConfigureProductSettings();
        PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android, "com.ruffneck.calloria");
        var report = BuildPipeline.BuildPlayer(new BuildPlayerOptions
        {
            scenes = new[] { ScenePath },
            locationPathName = Path.Combine(outputRoot, "CALLORIA-Unity6.apk"),
            target = BuildTarget.Android,
            options = BuildOptions.None
        });
        if (report.summary.result != BuildResult.Succeeded)
        {
            throw new Exception("CALLORIA Android build failed: " + report.summary.result);
        }
        EditorUtility.DisplayDialog("CALLORIA Android build complete", "APK created in releases/android.", "Close");
    }

    private static void RequirePinnedEditor()
    {
        if (Application.unityVersion != "6000.3.30f1")
        {
            throw new Exception("CALLORIA Unity project is pinned to Editor 6000.3.30f1. Open it with that exact Unity 6.3 LTS version before building.");
        }
    }

    private static void ConfigureProductSettings()
    {
        PlayerSettings.companyName = "RuffNeck Entertainment";
        PlayerSettings.productName = PlayerFolderName;
        PlayerSettings.bundleVersion = ProductVersion;
        PlayerSettings.stripEngineCode = true;
        PlayerSettings.runInBackground = true;
    }

    private static void EnsureBootstrapScene()
    {
        Directory.CreateDirectory("Assets/Scenes");
        if (!File.Exists(ScenePath))
        {
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            EditorSceneManager.SaveScene(scene, ScenePath);
        }
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(ScenePath, true) };
        AssetDatabase.SaveAssets();
    }
}

[Serializable]
public sealed class CalloriaUnityWebConfig
{
    public int schemaVersion;
    public string unityVersion;
    public string buildTarget;
    public string loaderUrl;
    public string dataUrl;
    public string frameworkUrl;
    public string codeUrl;
    public string streamingAssetsUrl;
    public string companyName;
    public string productName;
    public string productVersion;
    public string compression;
}
#endif
