; Builds a per-user installer for either self-contained Windows executable.
; Run from build-windows-installer.ps1 after building both binaries.
#ifdef LocalRSS
  #define AppTitle "CList + LocalRSS"
  #define ExeName "CList-LocalRSS"
#else
  #define AppTitle "CList"
  #define ExeName "CList"
#endif
#ifndef AppVersion
  #define AppVersion "0.2"
#endif

[Setup]
AppId=Downes.{#ExeName}
AppName={#AppTitle}
AppVersion={#AppVersion}
AppPublisher=CList
AppPublisherURL=https://github.com/Downes/CList
DefaultDirName={localappdata}\Programs\{#ExeName}
DefaultGroupName={#AppTitle}
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
OutputDir=..\..\dist
OutputBaseFilename={#ExeName}-Setup
SetupIconFile=..\..\assets\icons\CList.ico
UninstallDisplayIcon={app}\{#ExeName}.exe
CloseApplications=yes
RestartApplications=no
WizardStyle=modern
Compression=lzma2
SolidCompression=yes

[Tasks]
Name: "desktopicon"; Description: "Create a desktop shortcut"

[Files]
Source: "..\..\dist\{#ExeName}.exe"; DestDir: "{app}"; Flags: ignoreversion

[Icons]
Name: "{userprograms}\{#AppTitle}"; Filename: "{app}\{#ExeName}.exe"; WorkingDir: "{app}"
Name: "{userdesktop}\{#AppTitle}"; Filename: "{app}\{#ExeName}.exe"; WorkingDir: "{app}"; Tasks: desktopicon

[Run]
Filename: "{app}\{#ExeName}.exe"; Description: "Launch {#AppTitle}"; Flags: postinstall nowait skipifsilent unchecked
