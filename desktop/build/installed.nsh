!macro customInstall
  FileOpen $0 "$INSTDIR\postformat-installed.marker" w
  FileWrite $0 "PostFormat NSIS"
  FileClose $0
!macroend

!macro customUnInstall
  Delete "$INSTDIR\postformat-installed.marker"
!macroend
