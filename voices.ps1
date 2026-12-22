$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$tts=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices=@('Microsoft Zira Desktop','Microsoft David Desktop')
$jobs=Get-Content jobs.json -Raw -Encoding utf8 | ConvertFrom-Json
New-Item -Type Directory -Force audio | Out-Null
foreach($entry in $jobs.PSObject.Properties){
 $name=$entry.Name
 if(Test-Path "audio/$name.mp3"){continue}
 $i=0
 foreach($line in $entry.Value){
  $tts.SelectVoice($voices[$i%2])
  $tts.Rate=if($name -match '^[23p]'){-2}else{-1}
  $tts.SetOutputToWaveFile("$PWD\audio\$name-$i.wav")
  $tts.Speak($line)
  $tts.SetOutputToNull()
  $i++
 }
}
$tts.Dispose()
