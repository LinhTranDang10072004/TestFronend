#!/bin/sh
SQLCMD="/opt/mssql-tools18/bin/sqlcmd"

# Wait for SQL Server to be ready
echo "Waiting for SQL Server to be ready..."
for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30; do
    $SQLCMD -S sqlserver -U sa -P "123@Strong" -C -Q "SELECT 1" > /dev/null 2>&1
    if [ $? -eq 0 ]; then
        echo "SQL Server is ready!"
        break
    fi
    echo "Waiting for SQL Server... ($i/30)"
    sleep 2
done

# Disable password policy and change password to 123
echo "Disabling password policy and setting password to 123..."
$SQLCMD -S sqlserver -U sa -P "123@Strong" -C -Q "ALTER LOGIN sa WITH CHECK_POLICY = OFF, CHECK_EXPIRATION = OFF; ALTER LOGIN sa WITH PASSWORD = '123';" || true

# Create database if not exists
echo "Creating database Like68DB..."
$SQLCMD -S sqlserver -U sa -P "123" -C -Q "IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'Like68DB') CREATE DATABASE Like68DB;" || true

echo "Database initialization complete!"

