$baseUrl = "http://localhost:3000/api"
$errores = 0

Write-Host "`nPRUEBAS DE VIGIARIO" -ForegroundColor Cyan

try {
    $health = Invoke-RestMethod "$baseUrl/health"
    Write-Host "[OK] API y salud" -ForegroundColor Green
}
catch {
    Write-Host "[ERROR] API no responde" -ForegroundColor Red
    $errores++
}

try {
    Invoke-RestMethod "$baseUrl/alertas?activa=true" -ErrorAction Stop | Out-Null
    Write-Host "[ERROR] Alertas permitio acceso sin token" -ForegroundColor Red
    $errores++
}
catch {
    $status = $null
    if ($_.Exception.Response -and $_.Exception.Response.StatusCode) {
        $status = [int]$_.Exception.Response.StatusCode
    }

    if ($status -eq 401) {
        Write-Host "[OK] Alertas bloquea acceso sin autenticacion" -ForegroundColor Green
    }
    else {
        Write-Host "[ERROR] Respuesta inesperada al consultar alertas sin token: $status" -ForegroundColor Red
        $errores++
    }
}
$cred = Get-Credential -UserName "admin@vigiar.io" -Message "Contraseña del administrador"
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($cred.Password)

try {
    $pass = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    $login = Invoke-RestMethod "$baseUrl/auth/login" -Method Post -ContentType "application/json" -Body (@{
        email = "admin@vigiar.io"
        password = $pass
    } | ConvertTo-Json)

    $token = $login.datos.token
    if (-not $token) { throw "No se recibió token" }

    Write-Host "[OK] Inicio de sesión" -ForegroundColor Green
    $headers = @{ Authorization = "Bearer $token" }

    foreach ($ruta in @("sectores","lecturas","alertas?activa=true","reportes?page=1&limit=50","estadisticas","usuarios")) {
        try {
            Invoke-RestMethod "$baseUrl/$ruta" -Headers $headers | Out-Null
            Write-Host "[OK] GET $ruta" -ForegroundColor Green
        }
        catch {
            Write-Host "[ERROR] GET $ruta" -ForegroundColor Red
            $errores++
        }
    }
}
catch {
    Write-Host "[ERROR] Login: $($_.Exception.Message)" -ForegroundColor Red
    $errores++
}

[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
$pass = $null

if ($errores -eq 0) {
    "RESULTADO: TODAS LAS PRUEBAS PASARON" | Set-Content (Join-Path $PSScriptRoot "..\evidencias\resultado-pruebas.txt")
    Write-Host "`nTODAS LAS PRUEBAS PASARON" -ForegroundColor Green
} else {
    "RESULTADO: $errores PRUEBAS FALLARON" | Set-Content (Join-Path $PSScriptRoot "..\evidencias\resultado-pruebas.txt")
    Write-Host "`nHay $errores pruebas fallidas." -ForegroundColor Red
}



