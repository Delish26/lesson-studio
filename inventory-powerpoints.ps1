$SourceRoot = $env:OneDriveConsumer

if ([string]::IsNullOrWhiteSpace($SourceRoot)) {
    $SourceRoot = $env:OneDrive
}

if ([string]::IsNullOrWhiteSpace($SourceRoot)) {
    Write-Error "Could not find OneDrive folder."
    exit 1
}

$DestinationRoot = Join-Path $SourceRoot "Deck transfer for Carlo"
$InventoryPath = Join-Path $DestinationRoot "powerpoint-inventory.csv"

$Extensions = @(".ppt", ".pptx", ".pps", ".ppsx")

New-Item -ItemType Directory -Force -Path $DestinationRoot | Out-Null

$Rows = Get-ChildItem -Path $SourceRoot -Recurse -File -ErrorAction SilentlyContinue |
Where-Object {
    $Extensions -contains $_.Extension.ToLower() -and
    -not $_.Name.StartsWith("~$") -and
    -not $_.FullName.Contains("Deck transfer for Carlo")
} |
ForEach-Object {
    [PSCustomObject]@{
        Name = $_.Name
        FullPath = $_.FullName
        Folder = $_.DirectoryName
        SizeBytes = $_.Length
        LastModified = $_.LastWriteTime
    }
}

$Rows | Export-Csv -Path $InventoryPath -NoTypeInformation -Encoding UTF8

Write-Host "Done."
Write-Host "Inventory written to: $InventoryPath"
