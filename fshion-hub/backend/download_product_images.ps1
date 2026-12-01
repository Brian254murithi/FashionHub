# Download one representative Unsplash photo per seeded FSHION HUB product.
$ErrorActionPreference = 'Stop'
$dest = Join-Path $PSScriptRoot 'media\products'
New-Item -ItemType Directory -Force -Path $dest | Out-Null

$images = @(
  @{ slug='nanyuki-streetwear-snapback'; id='photo-1521369909029-2afed882baee' }
  @{ slug='laikipia-dad-hat';            id='photo-1588850561407-ed78c282e89b' }
  @{ slug='premium-oversized-hoodie';    id='photo-1556821840-3a63f95609a7' }
  @{ slug='cropped-hoodie';              id='photo-1578681994506-b8f463449011' }
  @{ slug='nanyuki-runner-sneakers';     id='photo-1542291026-7eec264c27ff' }
  @{ slug='leather-chelsea-boots';       id='photo-1520639888713-7851133b1ed0' }
  @{ slug='classic-fit-t-shirt';         id='photo-1521572163474-6864f9cf17ab' }
  @{ slug='graphic-street-tee';          id='photo-1503341504253-dff4815485f1' }
  @{ slug='slim-fit-chino-trousers';     id='photo-1473966968600-fa801b869a1a' }
  @{ slug='cargo-joggers';               id='photo-1512436991641-6745cdb1723f' }
)

foreach ($img in $images) {
  $url = "https://images.unsplash.com/$($img.id)?w=900&q=85&fit=crop"
  $file = Join-Path $dest "$($img.slug).jpg"
  Invoke-WebRequest -Uri $url -OutFile $file -UseBasicParsing -TimeoutSec 30
  $size = (Get-Item $file).Length
  Write-Host "$($img.slug): $size bytes"
}
Write-Host "Done. Images saved to $dest"
