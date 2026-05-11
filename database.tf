resource "azurerm_mssql_server" "sql_server" {
  name                         = "realestate-sql-server-${formatdate("YYYYMMDDhhmm", timestamp())}"
  resource_group_name          = azurerm_resource_group.rg.name
  location                     = azurerm_resource_group.rg.location
  version                      = "12.0"
  administrator_login          = "sqladmin"
  administrator_login_password = var.sql_admin_password
  
  tags = {
    environment = var.environment
  }
}

resource "azurerm_mssql_database" "db" {
  name         = "realestate-db-${var.environment}"
  server_id    = azurerm_mssql_server.sql_server.id
  sku_name     = "GP_S_Gen5_1"
  max_size_gb  = 2
  
  tags = {
    environment = var.environment
  }
}

resource "azurerm_mssql_firewall_rule" "allow_azure" {
  name             = "AllowAzureServices"
  server_id        = azurerm_mssql_server.sql_server.id
  start_ip_address = "0.0.0.0"
  end_ip_address   = "0.0.0.0"
}