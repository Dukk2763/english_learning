param([int]$From=0,[switch]$ExamplesOnly)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$tts=New-Object System.Speech.Synthesis.SpeechSynthesizer
$tts.SelectVoice('Microsoft Zira Desktop')
$tts.Rate=-1
$words=Get-Content -Raw -Encoding utf8 picture-data.json | ConvertFrom-Json
foreach($word in $words){
 if($word.id -lt $From){continue}
 foreach($field in 'en','example'){
  if($ExamplesOnly -and $field -eq "en"){continue}
  $tts.SetOutputToWaveFile("$PWD\audio\pic-$($word.id)-$field.wav")
    $line=$word.$field
  if($word.en -eq 'resume'){$line=$line.Replace('resume','résumé')}
  $tts.Speak($line)
  $tts.SetOutputToNull()
 }
}
$tts.Dispose()
