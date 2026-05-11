output "resource_group_name" {
  description = "Name of the created resource group"
  value       = azurerm_resource_group.rg.name
}

output "app_url" {
  description = "URL of the deployed web app"
  value       = "https://${azurerm_linux_web_app.app.name}.azurewebsites.net"
}

output "storage_account_name" {
  description = "Name of the storage account"
  value       = azurerm_storage_account.storage.name
}

output "sql_server_name" {
  description = "Name of the SQL server"
  value       = azurerm_mssql_server.sql_server.name
}

output "sql_database_name" {
  description = "Name of the SQL database"
  value       = azurerm_mssql_database.db.name
}