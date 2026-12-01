$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding($false)
Add-Type -AssemblyName System.IO.Compression.FileSystem
$path = Join-Path (Get-Location) 'data/raw/dict_idioms_2020_20260929.xlsx'
$book = [IO.Compression.ZipFile]::OpenRead([IO.Path]::GetFullPath($path))
function Read-ZipXml($name) {
    $reader = New-Object IO.StreamReader($book.GetEntry($name).Open())
    try {
        $document = New-Object System.Xml.XmlDocument
        $document.PreserveWhitespace = $true
        $document.LoadXml($reader.ReadToEnd())
        return ,$document
    } finally { $reader.Dispose() }
}
try {
    $strings = Read-ZipXml 'xl/sharedStrings.xml'
    $sheet = Read-ZipXml 'xl/worksheets/sheet1.xml'
    if ($strings.GetElementsByTagName('rPh').Count -ne 0) { throw '資料含注音附註節點，須另行核對解析方式。' }
    # 只解碼 XLSX 的字元跳脫；單次取代不會再次解碼跳脫的底線。
    $lookup = @($strings.sst.si | ForEach-Object {
        $value = $_.InnerText
        [regex]::Replace($value, '_x([0-9A-Fa-f]{4})_', { param($match) [string][char][Convert]::ToInt32($match.Groups[1].Value, 16) })
    })
    $records = foreach ($row in $sheet.worksheet.sheetData.row) {
        if ($row.r -eq '1') { continue }
        $fields = @{}
        foreach ($cell in $row.c) {
            $value = [string]$cell.v
            if ($cell.t -eq 's') { $value = $lookup[[int]$value] }
            $fields[($cell.r -replace '\d', '')] = $value
        }
        [pscustomobject]@{
            sourceNumber = $fields.A
            sourceRow = [int]$row.r
            text = $fields.B
            zhuyin = $fields.C
            definition = $fields.E
            category = $fields.V
        }
    }
    ConvertTo-Json -InputObject @($records) -Depth 5 -Compress
} finally { $book.Dispose() }
