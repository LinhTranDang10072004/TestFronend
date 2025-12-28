# Dockerfile cho .NET API
# Multi-stage build để tối ưu kích thước image

# Stage 1: Build
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files và restore dependencies
COPY ["YourApi.csproj", "./"]
RUN dotnet restore "YourApi.csproj"

# Copy tất cả source code
COPY . .

# Build và publish
WORKDIR "/src"
RUN dotnet build "YourApi.csproj" -c Release -o /app/build
RUN dotnet publish "YourApi.csproj" -c Release -o /app/publish /p:UseAppHost=false

# Stage 2: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Install curl và các tools cần thiết
RUN apt-get update && apt-get install -y curl && rm -rf /var/lib/apt/lists/*

# Copy published files từ build stage
COPY --from=build /app/publish .

# Expose port
EXPOSE 80
EXPOSE 443

# Set environment variables
ENV ASPNETCORE_URLS=http://+:80
ENV ASPNETCORE_ENVIRONMENT=Production

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:80/health || exit 1

# Run the app
ENTRYPOINT ["dotnet", "YourApi.dll"]

