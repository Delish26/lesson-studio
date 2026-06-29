$SourceRoot = $env:OneDriveConsumer

if ([string]::IsNullOrWhiteSpace($SourceRoot)) {
    $SourceRoot = $env:OneDrive
}

if ([string]::IsNullOrWhiteSpace($SourceRoot)) {
    Write-Error "Could not find OneDrive folder."
    exit 1
}

$DestinationRoot = "E:\Deck transfer for Carlo\powerpoint-files"
$InventoryPath = "E:\Deck transfer for Carlo\copy-inventory.csv"

$Extensions = @(".ppt", ".pptx", ".pps", ".ppsx")

New-Item -ItemType Directory -Force -Path $DestinationRoot | Out-Null

$Rows = @()

Get-ChildItem -Path $SourceRoot -Recurse -File -ErrorAction SilentlyContinue |
Where-Object {
    $Extensions -contains $_.Extension.ToLower() -and
    -not $_.Name.StartsWith("~$")
} |
ForEach-Object {
    $SourceFile = $_
    $RelativePath = $SourceFile.FullName.Substring($SourceRoot.Length).TrimStart("\")
    $DestinationFile = Join-Path $DestinationRoot $RelativePath
    $DestinationFolder = Split-Path $DestinationFile -Parent

    New-Item -ItemType Directory -Force -Path $DestinationFolder | Out-Null

    try {
        Copy-Item -Path $SourceFile.FullName -Destination $DestinationFile -Force

        $Rows += [PSCustomObject]@{
            Status = "COPIED"
            Source = $SourceFile.FullName
            Destination = $DestinationFile
            SizeBytes = $SourceFile.Length
            Error = ""
        }
    }
    catch {
        $Rows += [PSCustomObject]@{
            Status = "ERROR"
            Source = $SourceFile.FullName
            Destination = $DestinationFile
            SizeBytes = $SourceFile.Length
            Error = $_.Exception.Message
        }
    }
}

$Rows | Export-Csv -Path $InventoryPath -NoTypeInformation -Encoding UTF8

Write-Host "Done."
Write-Host "Copied files to: $DestinationRoot"
Write-Host "Inventory written to: $InventoryPath"
