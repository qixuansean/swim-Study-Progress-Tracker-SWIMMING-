' Start the SwimCoach Next.js server without showing a console window.
Option Explicit

Dim fso, shell, baseDir, batPath
Set fso = CreateObject("Scripting.FileSystemObject")
Set shell = CreateObject("WScript.Shell")

baseDir = fso.GetParentFolderName(WScript.ScriptFullName)
batPath = fso.BuildPath(baseDir, "start-server.bat")

If Not fso.FileExists(batPath) Then
  MsgBox "start-server.bat not found.", vbCritical, "SwimCoach"
  WScript.Quit 1
End If

' 0 = hidden window, False = do not wait
shell.Run """" & batPath & """ silent", 0, False
