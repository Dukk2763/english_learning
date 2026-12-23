$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$tts=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voices=@($tts.GetInstalledVoices() | Where-Object {$_.VoiceInfo.Culture.Name -eq 'en-US'} | ForEach-Object {$_.VoiceInfo.Name})
$tts.Rate=-1
$jobs=Get-Content -Raw -Encoding utf8 .test-tools/voice-sets.json | ConvertFrom-Json
foreach($job in $jobs.PSObject.Properties){
 $i=0
 foreach($line in $job.Value.Split('|')){
  $single=$job.Name -match '^set-(4|6|8|10|12|14|16|18)-(4[4-9]|5[0-3])$|^set-(5|7|9|11|13|15|17|19)-(1|3)$'
  $speaker=if($single){[int]($job.Name.Split('-')[-1])}else{$i}
  $tts.SelectVoice($voices[$speaker % $voices.Count])
  $tts.Rate=if($speaker%2){0}else{-1}
  $tts.SetOutputToWaveFile("$PWD\.test-tools\$($job.Name)-$i.wav")
  $tts.Speak($line.Trim())
  $tts.SetOutputToNull()
  $i++
 }
}
$tts.Dispose()
