$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$tts=New-Object System.Speech.Synthesis.SpeechSynthesizer
$tts.SelectVoice('Microsoft Zira Desktop')
$tts.Rate=-2
$items=Get-Content -Raw -Encoding utf8 zero.json | ConvertFrom-Json
for($i=0;$i -lt $items.Count;$i++){
 $tts.SetOutputToWaveFile("$PWD\audio\basic-$i.wav")
 if($i -ge 144 -and $i -lt 170){
  $tts.SpeakSsml("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><say-as interpret-as='characters'>$($items[$i])</say-as></speak>")
 }else{$tts.Speak($items[$i])}
 $tts.SetOutputToNull()
}
$tts.Dispose()
