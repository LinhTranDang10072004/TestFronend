-- Disable password policy for SA account
ALTER LOGIN sa WITH CHECK_POLICY = OFF;
ALTER LOGIN sa WITH CHECK_EXPIRATION = OFF;

-- Create database if not exists
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'Like68DB')
BEGIN
    CREATE DATABASE Like68DB;
END
GO

USE Like68DB;
GO

