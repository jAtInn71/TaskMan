# TaskMan User Management Menu
# Quick access to user management tools

Write-Host "`n╔════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     TaskMan User Management Tools         ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════╝`n" -ForegroundColor Cyan

Write-Host "1. Create New User (Interactive)" -ForegroundColor Green
Write-Host "2. List All Users" -ForegroundColor Yellow
Write-Host "3. Change User Role" -ForegroundColor Magenta
Write-Host "4. Delete User" -ForegroundColor Red
Write-Host "5. Quick Create Admin" -ForegroundColor Cyan
Write-Host "6. Exit`n" -ForegroundColor Gray

$choice = Read-Host "Enter your choice (1-6)"

switch ($choice) {
    "1" {
        Write-Host "`nLaunching interactive user creation...`n" -ForegroundColor Green
        node create-user.js
    }
    "2" {
        Write-Host "`nFetching all users...`n" -ForegroundColor Yellow
        node list-users.js
    }
    "3" {
        Write-Host "`n" -ForegroundColor Magenta
        $email = Read-Host "Enter user email"
        Write-Host "`nSelect role:" -ForegroundColor Magenta
        Write-Host "  1. Developer"
        Write-Host "  2. Manager"
        Write-Host "  3. Admin"
        $roleChoice = Read-Host "`nEnter choice (1-3)"
        
        $role = switch ($roleChoice) {
            "1" { "developer" }
            "2" { "manager" }
            "3" { "admin" }
            default { "developer" }
        }
        
        Write-Host "`nChanging role to $role...`n" -ForegroundColor Magenta
        node change-role.js $email $role
    }
    "4" {
        Write-Host "`n" -ForegroundColor Red
        $email = Read-Host "Enter email of user to delete"
        Write-Host ""
        node delete-user.js $email
    }
    "5" {
        Write-Host "`n=== Quick Admin Creation ===`n" -ForegroundColor Cyan
        $name = Read-Host "Enter full name"
        $email = Read-Host "Enter email"
        $password = Read-Host "Enter password (min 6 chars)" -AsSecureString
        $passwordPlain = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($password))
        
        Write-Host "`nCreating admin user...`n" -ForegroundColor Cyan
        node quick-create-user.js "$name" $email $passwordPlain admin
    }
    "6" {
        Write-Host "`nGoodbye!`n" -ForegroundColor Gray
        exit
    }
    default {
        Write-Host "`n❌ Invalid choice. Please run the script again.`n" -ForegroundColor Red
    }
}

Write-Host ""
