# Chấm giọng tiếng Anh bằng bộ nghe có sẵn của Windows (en-US). Dùng bởi tao-giong-tu.mjs.
# Đọc danh sách "file<TAB>từ đúng<TAB>các từ để chọn, cách nhau dấu cách", in "file<TAB>từ nghe được<TAB>độ chắc"
param([string]$ds)
Add-Type -AssemblyName System.Speech
$ci = New-Object System.Globalization.CultureInfo 'en-US'; $may = @{}
foreach ($d in Get-Content $ds -Encoding UTF8) {
  $f, $tu, $ch = $d.Split("`t")
  if (-not $may[$ch]) { $e = New-Object System.Speech.Recognition.SpeechRecognitionEngine $ci; $c = New-Object System.Speech.Recognition.Choices; $c.Add($ch.Split(' ')); $b = New-Object System.Speech.Recognition.GrammarBuilder; $b.Culture = $ci; $b.Append($c); $e.LoadGrammar((New-Object System.Speech.Recognition.Grammar $b)); $may[$ch] = $e }
  $e = $may[$ch]; $e.SetInputToWaveFile($f); $r = $e.Recognize()
  if ($r) { "$f`t$($r.Text)`t$([int]($r.Confidence * 1000))" } else { "$f`t-`t0" }
}
