$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$tts=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices=@($tts.GetInstalledVoices() | Where-Object {$_.VoiceInfo.Culture.Name -eq 'en-US'} | ForEach-Object {$_.VoiceInfo.Name})
$tts.Rate=-1
$jobs=Get-Content -Raw -Encoding utf8 .test-tools/voice-sets.json | ConvertFrom-Json
foreach($job in $jobs.PSObject.Properties){
 $i=0
 foreach($line in $job.Value.Split('|')){
  $tts.SelectVoice($voices[$i % $voices.Count])
  $tts.SetOutputToWaveFile("$PWD\.test-tools\$($job.Name)-$i.wav")
  $tts.Speak($line.Trim())
  $tts.SetOutputToNull()
  $i++
 }
}
$tts.Dispose()
