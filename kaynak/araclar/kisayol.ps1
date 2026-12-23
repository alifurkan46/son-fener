# Masaüstü simgeleri. powershell -ExecutionPolicy Bypass -File araclar\kisayol.ps1
$kok = (Resolve-Path "$PSScriptRoot\..\..").Path
$html = Join-Path $kok 'OYNA.html'
if (-not (Test-Path $html)) { Write-Output 'OYNA.html yok, once derle'; exit 1 }
$t = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe", "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $t) { Write-Output 'Chrome/Edge bulunamadi'; exit 1 }
$adres = 'file:///' + ($html -replace '\\', '/' -replace ' ', '%20')
$ws = New-Object -ComObject WScript.Shell
function New-Simge($yer, $ad, $oyun, $ico) {
  $k = $ws.CreateShortcut((Join-Path $yer "$ad.lnk")); $k.TargetPath = $t
  $ek = if ($oyun) { "#oyun=$oyun" } else { '' }
  $k.Arguments = "--force_high_performance_gpu --disable-gpu-compositing --no-first-run --no-default-browser-check --start-maximized --user-data-dir=`"$env:LOCALAPPDATA\SonFenerOyunlari`" --app=`"$adres$ek`""
  $k.IconLocation = (Join-Path $kok "simgeler\$ico.ico"); $k.WorkingDirectory = $kok; $k.Save(); Write-Output "tamam: $ad"
}
New-Simge ([Environment]::GetFolderPath('Desktop')) 'Son Fener Oyunlari' $null 'fener'
New-Simge $kok '1 Son Fener' 'fener' 'fener'
New-Simge $kok '2 Kayip Miras' 'miras' 'miras'
New-Simge $kok '3 Kara Zindan' 'zindan' 'zindan'
New-Simge $kok '4 Kizil Istasyon' 'istasyon' 'istasyon'
New-Simge $kok '5 Bogaz Gecesi' 'bogaz' 'bogaz'
# Neredeyiz: siteyi acar, boylece arkadasla hep ayni surum olur. Kullanicinin kendi Chrome profili (WhatsApp Web acik olsun diye).
$k = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Neredeyiz.lnk')); $k.TargetPath = $t; $k.Arguments = '--app=https://alifurkan46.github.io/son-fener/neredeyiz/'; $k.IconLocation = (Join-Path $kok 'simgeler\neredeyiz.ico'); $k.WorkingDirectory = $kok; $k.Save(); Write-Output 'tamam: Neredeyiz'
